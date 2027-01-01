"""Generate the unsigned My numbers to Enjoyce iOS Shortcut. No network or dependencies."""
from pathlib import Path
import plistlib
import uuid

NAME = "My numbers to Enjoyce"
OUT = Path(__file__).with_name(NAME + ".shortcut")
LINK = "https://claude.ai/artifact/R474zLeLj1i77h6PBc52y3"
TYPES = {
    "steps": "HKQuantityTypeIdentifierStepCount",
    "asleep": "HKCategoryTypeIdentifierSleepAnalysis",
    "resting": "HKQuantityTypeIdentifierRestingHeartRate",
    "active": "HKQuantityTypeIdentifierActiveEnergyBurned",
    "kg": "HKQuantityTypeIdentifierBodyMass",
    "cm": "HKQuantityTypeIdentifierHeight",
    "fat": "HKQuantityTypeIdentifierBodyFatPercentage",
}
# Use the reported unit. Do not tag pounds as kilograms, metres as centimetres, etc.
UNITS = {
    "kg": r"kg|kilograms?", "cm": r"cm|centimeters?|centimetres?",
    "fat": r"%|percent", "active": r"kcal|kilocalories?",
    "resting": r"bpm|count/min|beats/min|beats per minute",
}
ASLEEP = (r"(?i)^\s*(?:asleep(?:[ :()_-]*(?:core|deep|rem|unspecified)\)?)?"
          r"|(?:core|deep|rem)(?: sleep)?|1|3|4|5)\s*$")
# Foundation predicate operators: <, <=, >=, ==.
LT, LE, GE, EQ = 0, 1, 3, 4


def identifier(name):
    return str(uuid.uuid5(uuid.NAMESPACE_URL, NAME + "/" + name)).upper()


def attachment(token):
    return {"WFSerializationType": "WFTextTokenAttachment", "Value": token}


def prop(token, key):
    return dict(token, Aggrandizements=[
        {"Type": "WFPropertyVariableAggrandizement", "PropertyName": key}
    ])


def compose(*parts):
    """Make Shortcuts magic-variable text. Ranges are UTF-16 code units."""
    text, refs = "", {}
    for part in parts:
        if isinstance(part, str):
            text += part
        else:
            pos = len(text.encode("utf-16-le")) // 2
            refs["{%d, 1}" % pos] = part
            text += "\ufffc"
    if not refs:
        return text
    return {"WFSerializationType": "WFTextTokenString",
            "Value": {"string": text, "attachmentsByRange": refs}}


def bound(op, value):
    return {"Property": "Start Date", "Operator": op, "Removable": True,
            "Values": {"VariableOverrides": {"Date": attachment(value)}}}


class Workflow:
    def __init__(self):
        self.actions = []

    def action(self, kind, output=None, **params):
        if output:
            uid = params["UUID"] = identifier(str(len(self.actions)) + "/" + kind)
        self.actions.append({"WFWorkflowActionIdentifier": "is.workflow.actions." + kind,
                             "WFWorkflowActionParameters": params})
        if output:
            return {"Type": "ActionOutput", "OutputUUID": uid, "OutputName": output}

    def text(self, *parts):
        return self.action("gettext", "Text", WFTextActionText=compose(*parts))

    def adjust(self, value, amount=0, unit="day"):
        args = {"WFDate": attachment(value), "WFAdjustOperation": "Get Start of Day"}
        if amount:
            args.update(WFAdjustOperation="Add" if amount > 0 else "Subtract",
                        WFDuration={"WFSerializationType": "WFQuantityFieldValue",
                                    "Value": {"Unit": unit, "Magnitude": str(abs(amount))}})
        return self.action("adjustdate", "Adjusted Date", **args)

    def format(self, value, pattern="yyyy-MM-dd"):
        return self.action("format.date", "Formatted Date", WFDate=attachment(value),
                           WFDateFormatStyle="Custom", WFDateFormat=pattern)

    def find(self, key, end, start=None, latest=False, through=None):
        # Restrict each query before aggregation. Do not use a rolling 24 h as a day.
        filters = [{"Property": "Type", "Operator": EQ, "Removable": False,
                    "Values": {"Enumeration": TYPES[key]}}]
        if start is not None:
            filters.extend([bound(GE, start), bound(LT, end)])
        else:
            filters.append(bound(LE, end))
        if through is not None:
            filters.append(bound(LE, through))
        args = {"WFContentItemFilter": {
            "WFSerializationType": "WFContentPredicateTableTemplate",
            "Value": {"WFActionParameterFilterPrefix": 1,
                      "WFActionParameterFilterTemplates": filters}}}
        if latest:
            args.update(WFContentItemSortProperty="Start Date",
                        WFContentItemSortOrder="Latest First",
                        WFContentItemLimitEnabled=True, WFContentItemLimitNumber=1)
        return self.action("filter.health.quantity", "Health Samples", **args)

    def when(self, token, yes, otherwise="null"):
        """Has Any Value. A missing reading is never turned into a zero."""
        flow = {"GroupingIdentifier": identifier("if/" + str(len(self.actions)))}
        self.action("conditional", WFControlFlowMode=0, WFCondition=100,
                    WFInput={"Type": "Variable", "Variable": attachment(token)}, **flow)
        yes()  # Shortcuts takes the final action output of the selected branch.
        self.action("conditional", WFControlFlowMode=1, **flow)
        if otherwise is None:
            self.action("nothing")
        else:
            self.text(otherwise)
        return self.action("conditional", "If Result", WFControlFlowMode=2, **flow)

    def match(self, value, pattern):
        return self.action("text.match", "Matches", WFInput=attachment(value),
                           WFMatchTextPattern=pattern)

    def total(self, values):
        return self.action("statistics", "Sum", WFStatisticsOperation="Sum",
                           WFInput=attachment(values))

    def numeric(self, value, integer=False, date=None):
        # Only pass a whole, unitless JSON number. Translate an unambiguous decimal
        # comma, but never silently turn a three-digit group into a decimal.
        if integer:
            find, replace = r"^([1-9]\d{0,2})[., \u00a0\u202f](\d{3})$", "$1$2"
        else:
            find, replace = r"^([0-9]+),([0-9]{1,2})$", "$1.$2"
        plain = self.action("text.replace", "Updated Text", WFInput=attachment(value),
                            WFReplaceTextRegularExpression=True,
                            WFReplaceTextFind=find, WFReplaceTextReplace=replace)
        pattern = r"^(?:0|[1-9][0-9]*)" + ("" if integer else r"(?:\.[0-9]{1,15})?") + "$"
        valid = self.match(plain, pattern)
        if date is None:
            return self.when(valid, lambda: self.text(valid))
        return self.when(valid, lambda: self.text('["', self.format(date), '",', valid, ']'))

    def quantity(self, key, end, start=None):
        latest = key in ("resting", "kg", "cm", "fat")
        samples = self.find(key, end, start, latest)

        def read():
            values = prop(samples, "Value")
            if key == "steps":
                return self.numeric(self.total(values), integer=True)
            # No unit option is guessed on Find Health Samples. An unfamiliar
            # unit (or mixed energy units) must not silently change the meaning.
            unit = "(?:" + UNITS[key] + ")"
            valid = self.match(prop(samples, "Unit"), r"(?i)^\s*" + unit + r"(?:\s+" + unit + r")*\s*$")

            def convert():
                value = values if latest else self.total(values)
                date = prop(samples, "Start Date") if start is None else None
                return self.numeric(value, date=date)

            return self.when(valid, convert)

        return self.when(samples, read)

    def sleep(self, morning, following, now):
        # Work back from local midnights to avoid crossing the common early-morning
        # change of clock while constructing either 18:00 or noon.
        start = self.adjust(morning, -6, "hr")
        end = self.adjust(following, -12, "hr")
        samples = self.find("asleep", end, start, through=now)
        return self.when(samples, lambda: self.asleep_minutes(samples))

    def asleep_minutes(self, samples):
        flow = {"GroupingIdentifier": identifier("night/" + str(len(self.actions)))}
        self.action("repeat.each", WFControlFlowMode=0, WFInput=attachment(samples), **flow)
        item = {"Type": "Variable", "VariableName": "Repeat Item"}
        stage = self.match(prop(item, "Value"), ASLEEP)
        self.when(stage, lambda: self.action(
            "gettimebetweendates", "Time Between Dates", WFTimeUntilUnit="Minutes",
            WFTimeUntilFromDate=attachment(prop(item, "Start Date")),
            WFTimeUntilToDate=attachment(prop(item, "End Date"))), otherwise=None)
        minutes = self.action("repeat.each", "Repeat Results", WFControlFlowMode=2, **flow)
        return self.when(minutes, lambda: self.numeric(self.total(minutes)))

    def build(self):
        self.action("comment", WFCommentActionText=(
            "My numbers to Enjoyce. Read only. Check the Health filters, units and sleep "
            "stages on this iPhone before use. Copies a summary to the clipboard. "
            "The link contains no readings."))
        now = self.action("date", "Date", WFDateActionMode="Current Date")
        today = self.adjust(now)
        tomorrow = self.adjust(today, 1)
        dates = [today] + [self.adjust(today, -n) for n in range(1, 8)]
        payload = ['{"version":1,"at":"', self.format(now), '","time":"',
                   self.format(now, "HH:mm:ss"), '","days":[']
        for i in range(8):
            start, following = dates[i], (dates[i - 1] if i else tomorrow)
            end = following if i else now
            if i:
                payload.append(",")
            payload.extend(['{"date":"', self.format(start), '","steps":',
                            self.quantity("steps", end, start), ',"asleep":',
                            self.sleep(start, following, None if i else now),
                            ',"resting":', self.quantity("resting", end, start),
                            ',"active":', self.quantity("active", end, start), '}'])
        payload.append("]")
        for key in ("kg", "cm", "fat"):
            payload.extend([',"' + key + '":', self.quantity(key, now)])
        body = self.text(*payload, "}")
        self.action("setclipboard", WFInput=attachment(body))
        url = self.action("url", "URL", WFURLActionURL=LINK)
        self.action("openurl", WFInput=attachment(url))
        return {
            "WFWorkflowName": NAME,
            "WFWorkflowIcon": {"WFWorkflowIconGlyphNumber": 59648,
                               "WFWorkflowIconStartColor": 4292093695},
            "WFWorkflowTypes": [],
            "WFWorkflowInputContentItemClasses": [],
            "WFWorkflowActions": self.actions,
        }


def generate():
    return plistlib.dumps(Workflow().build(), fmt=plistlib.FMT_XML, sort_keys=False)


if __name__ == "__main__":
    data = generate()
    workflow = plistlib.loads(data)
    OUT.write_bytes(data)
    print(f"{OUT.name} (unsigned, {len(workflow['WFWorkflowActions'])} actions, {len(data)} bytes)")
