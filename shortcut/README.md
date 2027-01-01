# My numbers to Enjoyce

This is an **unsigned build for device testing**. Run `python -B shortcut/make.py` from the project root. It writes `shortcut/My numbers to Enjoyce.shortcut` as an XML property list. The generator uses only the Python standard library. It never reads personal data.

## What a run is designed to do

1. Capture the phone's local date and time once. For today so far and each of the seven preceding calendar days, find steps, sleep, resting heart rate and active energy. Each day has its own query bounds. There are eight rows, newest first.
2. Sum steps and active energy by sample start date. Take the last resting heart rate reading that day. For sleep, use the date of the morning. Count the duration of samples that start from 6 pm the previous evening to before noon, through the current time for today. Match asleep, core, deep and REM. Ignore in-bed and awake. The health export reader uses a similar night label.
3. Find the latest weight, height and body fat samples separately, even if they predate this week. Keep their measurement dates. **Biological sex and date of birth are omitted.** I could not confirm a Shortcuts action for those characteristics. Neither is guessed from other data.
4. Put the summary on the clipboard, then open the fixed HTTPS app address from the specification. No readings are placed in the URL. The web page reads the clipboard only when you tap **Bring today's numbers**. iOS may also ask permission. The clipboard can be available to other apps or via Universal Clipboard. Replace its contents after pasting if you want to clear them.

### Version 1 example with invented readings

```json
{"version":1,"at":"2027-01-01","time":"08:30:00","days":[{"date":"2027-01-01","steps":1150,"asleep":421,"resting":62,"active":80.2},{"date":"2026-12-31","steps":7501,"asleep":null,"resting":null,"active":355}],"kg":["2026-12-30",70.1],"cm":["2025-03-01",173],"fat":["2026-12-30",19.2]}
```

The example omits six days to show that partial updates work. A missing value or `null` leaves the old value alone. Zero is a reading. The importer accepts one ASCII JSON object up to 4,096 bytes, dated today, with `HH:mm:ss` local time. It rejects unknown or repeated keys, escaped strings, duplicate days, invalid dates, empty reports, numeric strings and exponents. The time is for replay detection, not proof of origin.

| Field | Unit and accepted interval |
| --- | --- |
| steps | Whole count from 0 to 100,000 |
| asleep | Minutes from 0 to 1,000, rounded when saved |
| resting | Beats per minute from 15 to 300 |
| active | Kilocalories from 0 to 20,000 |
| kg | Measurement date and 1 to 499.9 kilograms |
| cm | Measurement date and 30 to 275 centimetres |
| fat | Measurement date and 0 to 100 percent |

These are input limits. They are not clinical thresholds. The Shortcut checks for recognised metric unit labels and uses a dot for the decimal point. Unexpected units or unrecognised number formats produce a missing field. Use kg, cm, %, bpm and kcal on the test phone. Check whether your phone returns percent as points and whether it uses different stage or unit names.

## Action and parameter confidence

**High** means I recognise the action identifier and the listed parameter names. **Device check** identifies a value or behaviour that still needs confirmation with an actual Apple export or run. The table covers every emitted identifier and direct parameter. None has been run in Shortcuts on this computer.

| Full identifier | Parameter names | Confidence and remaining check |
| --- | --- | --- |
| `is.workflow.actions.comment` | `WFCommentActionText` | High |
| `is.workflow.actions.date` | `WFDateActionMode`, `UUID` | High, Current Date |
| `is.workflow.actions.adjustdate` | `WFAdjustOperation`, `WFDate`, `WFDuration`, `UUID` | High. Device check for day and hour quantity units and changes of clock |
| `is.workflow.actions.format.date` | `WFDateFormatStyle`, `WFDateFormat`, `WFDate`, `UUID` | High. Check that custom dates and times use Gregorian dates and ASCII digits |
| `is.workflow.actions.filter.health.quantity` | `WFContentItemFilter`, `WFContentItemSortProperty`, `WFContentItemSortOrder`, `WFContentItemLimitEnabled`, `WFContentItemLimitNumber`, `UUID` | High for the identifier and generic Find keys. Device check essential for Health type values, date comparisons, sort direction and property projections |
| `is.workflow.actions.conditional` | `WFInput`, `WFCondition`, `WFControlFlowMode`, `GroupingIdentifier`, `UUID` | High. Check Has Any Value on missing readings and zero |
| `is.workflow.actions.repeat.each` | `WFInput`, `WFControlFlowMode`, `GroupingIdentifier`, `UUID` | High. Check Repeat Item and empty Repeat Results |
| `is.workflow.actions.gettimebetweendates` | `WFTimeUntilFromDate`, `WFTimeUntilToDate`, `WFTimeUntilUnit`, `UUID` | High. Check minute precision for short sleep stages |
| `is.workflow.actions.statistics` | `WFStatisticsOperation`, `WFInput`, `UUID` | High. Check Sum of the projected numeric list |
| `is.workflow.actions.text.match` | `WFMatchTextPattern`, `WFInput`, `UUID` | High. Check the phone’s sleep and unit labels |
| `is.workflow.actions.text.replace` | `WFReplaceTextFind`, `WFReplaceTextReplace`, `WFReplaceTextRegularExpression`, `WFInput`, `UUID` | High. Check local decimal and grouping separators |
| `is.workflow.actions.gettext` | `WFTextActionText`, `UUID` | High. Check magic variables in the final JSON |
| `is.workflow.actions.nothing` | None | High |
| `is.workflow.actions.setclipboard` | `WFInput` | High |
| `is.workflow.actions.url` | `WFURLActionURL`, `UUID` | High |
| `is.workflow.actions.openurl` | `WFInput` | High. App access and iOS handoff are untested |

### Nested property-list fields

| Use | Names | Confidence |
| --- | --- | --- |
| Workflow | `WFWorkflowName`, `WFWorkflowActions`, `WFWorkflowIcon`, `WFWorkflowIconGlyphNumber`, `WFWorkflowIconStartColor`, `WFWorkflowTypes`, `WFWorkflowInputContentItemClasses`, `WFWorkflowActionIdentifier`, `WFWorkflowActionParameters` | High. The filename also supplies the name |
| Magic variables | `WFSerializationType`, `Value`, `Type`, `Variable`, `VariableName`, `OutputName`, `OutputUUID`, `Aggrandizements`, `PropertyName`, `string`, `attachmentsByRange` | High for the keys and UTF-16 ranges. Check Health sample Value, Unit, Start Date and End Date |
| Duration | `Unit`, `Magnitude` in `WFQuantityFieldValue` | High for the keys |
| Find predicates | `WFActionParameterFilterPrefix`, `WFActionParameterFilterTemplates`, `Property`, `Operator`, `Removable`, `Values`, `Enumeration`, `VariableOverrides`, `Date` in `WFContentPredicateTableTemplate` | Recognised filter structure. Confidence in the Health-specific encoding is lower. Verify the seven type enums and dynamic date bounds in the editor |

The filter values use the HealthKit identifiers in `TYPES` in `make.py`. The generator uses predicate comparisons 0 for before, 1 for at or before, 3 for at or after and 4 for equality. These mappings and HealthKit enum values are assumptions about Apple's Shortcuts format. An XML syntax check cannot establish that iOS honours them. No undocumented unit-setting, group-by or characteristic-reading action was added.

## Before sharing

On a Mac, use the signing workflow or run the following from the project root. Keep both copies.

```sh
plutil -lint "shortcut/My numbers to Enjoyce.shortcut"
mkdir -p signed
shortcuts sign --mode anyone --input "shortcut/My numbers to Enjoyce.shortcut" --output "signed/My numbers to Enjoyce.shortcut"
```

If signing needs an Apple Account, use a trusted Mac already signed in. A hosted runner may lack that account. Do not put credentials in CI.

1. Import the signed copy on a test iPhone. Inspect **Find Health Samples** for all seven types, each date bound and latest-first limit. If any are empty, swapped or red, stop and compare a sample shortcut exported from that iOS version before sharing.
2. Allow only the reads you want. Compare a day with no readings, zero steps, a midnight crossing, an awake period, a day with multiple step records and an old height measurement against Health.
3. Check whether repeated sources inflate totals. The Shortcut sums matching samples and does not reproduce Health's device priority or merge overlapping sleep intervals. Its time bounds select starts, without clipping the end of a stage. The native reader merges and clips sleep intervals.
4. Verify that the result is valid JSON and the exact artifact opens. Paste twice and confirm the second tap leaves totals unchanged. Run again after walking and confirm replacement. Check a missing permission, a non-English device, a change of clock and a second device before production use.
5. After checking installation and access, put the actual HTTPS Shortcut sharing URL into `SHORTCUT_URL` in `paste.js`, rebuild with `python -B assemble.py`, and integrate `watch-with-paste.js` in place of the original watch script. Use a link that opens the installation screen on the phone.
