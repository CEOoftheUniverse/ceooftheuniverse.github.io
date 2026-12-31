"""First-minute test on an iPhone simulator, the same rules as on Android: walk on like a hurried person, count what is asked.
Reads the screen with `maestro hierarchy`, presses with a one-line Maestro flow. Never agrees to a contract, never signs in.
Usage: python3 first_minute_ios.py <name> <bundle id> <udid> <outdir>"""
import hashlib, json, re, subprocess as sp, sys, time

name, app, udid, out = sys.argv[1:5]
GO = [r'^(skip|not now|maybe later|later|no thanks|dismiss|close|got it|ok|okay)\b', r'^(continue without|use without|as guest)',
      r'^(allow|allow once|allow while using app)$', r'^(get started|start|begin|let.?s go|next|continue|done|save|finish|confirm|calculate)\b']
AGREE = r'^(i agree|agree|accept|i accept)\b'


def words():
    t = sp.run(['maestro', '--device', udid, 'hierarchy'], capture_output=True, timeout=180).stdout.decode('utf-8', 'replace')
    try:
        root = json.loads(t[t.index('{'):])
    except ValueError:
        return [], 0
    L, fields = [], 0

    def walk(n):
        nonlocal fields
        a = n.get('attributes', {})
        w = (a.get('text') or a.get('accessibilityText') or a.get('title') or a.get('value') or '').replace('\n', ' ').strip()
        if w:
            L.append(w)
        if a.get('hintText') or a.get('placeholderValue'):
            fields += 1
        for c in n.get('children', []):
            walk(c)
    walk(root)
    return list(dict.fromkeys(L)), fields


r = dict(app=name, package=app, system=open('out/iphone/device.txt').read().strip(), date=time.strftime('%Y-%m-%d %H:%MZ', time.gmtime()), steps=[])
t0, seen = time.time(), {}
for k in range(26):
    sp.run(['xcrun', 'simctl', 'io', udid, 'screenshot', f'{out}/{name}_{k + 1:02d}.png'], capture_output=True)
    W, fields = words()
    allw = ' | '.join(W)
    sig = hashlib.md5(allw.encode()).hexdigest()
    seen[sig] = seen.get(sig, 0) + 1
    step = dict(no=k + 1, words=allw[:700], fields=fields, signin=bool(re.search(r'sign.?in|log.?in|sign.?up|continue with (google|apple)', allw, re.I)),
                pay=bool(re.search(r'free trial|subscribe|per (month|year)|/month|/year|premium|unlock', allw, re.I)))
    r['steps'].append(step)
    if seen[sig] > 2:
        r['stopped'] = 'the same screen three times'
        break
    hit = next((w for rx in GO for w in W if len(w) < 40 and re.search(rx, w, re.I)), None)
    if not hit:
        agree = any(re.search(AGREE, w, re.I) for w in W)
        r['stopped'] = 'goes on only after "I agree"; the test does not agree to contracts' if agree else 'no "go on" button left: the main screen, or a choice only a person can make'
        break
    step['pressed'] = hit
    if seen[sig] == 2:  # "go on" did nothing: take the first answer offered (made-up person)
        own = [w for w in W if 1 < len(w) < 26 and not re.search(r'back|\?|:|%|wi-?fi|signal|charging|battery', w, re.I) and not any(re.search(rx, w, re.I) for rx in GO)]
        if own:
            step['answered'] = own[0] if len(own) == 1 else own[1] if re.search(r' ', own[0]) else own[0]
            with open('tap.yaml', 'w') as f:
                f.write(f'appId: {app}\n---\n- tapOn:\n    text: {json.dumps(re.escape(step["answered"]))}\n')
            sp.run(['maestro', '--device', udid, 'test', 'tap.yaml'], capture_output=True, timeout=180)
            time.sleep(1)
    with open('tap.yaml', 'w') as f:
        f.write(f'appId: {app}\n---\n- tapOn:\n    text: {json.dumps(re.escape(hit))}\n')
    sp.run(['maestro', '--device', udid, 'test', 'tap.yaml'], capture_output=True, timeout=180)
    time.sleep(2)
S = r['steps']
r['seconds'] = round(time.time() - t0)
r['sum'] = dict(screens=len(S), taps=sum('pressed' in s for s in S), signin_at=next((s['no'] for s in S if s['signin']), None), pay_at=next((s['no'] for s in S if s['pay']), None))
with open(f'{out}/{name}.json', 'w') as f:
    json.dump(r, f, ensure_ascii=False, indent=1)
print(name, r['sum'], r['stopped'] if 'stopped' in r else 'reached the limit of 22 screens')
