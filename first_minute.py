"""First-minute test on an Android emulator: what does a new person meet before the app is useful?
Installs one app, opens it, and walks on like a hurried person: it presses the plainest "go on" button on every screen.
It counts screens, taps, fields that must be typed and permission questions, and says where sign-in or payment comes.
It never agrees to a contract: a screen that only goes on with "I agree" is written down and the test stops there.
Usage: python3 first_minute.py <name> <package> <apk> <outdir>"""
import hashlib, json, os, re, subprocess as sp, sys, time

name, pkg, apk, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)


def adb(*a, t=60):
    try:
        return sp.run(['adb', *a], capture_output=True, timeout=t).stdout.decode('utf-8', 'replace')
    except sp.TimeoutExpired:
        return ''


def tree():
    for _ in range(4):
        f = f'/sdcard/u{time.time_ns()}.xml'  # a new name each time: an old file once made one app look like the app before it
        adb('shell', 'uiautomator', 'dump', f, t=40)
        x = adb('shell', 'cat', f)
        if '<node' in x:
            return x
        time.sleep(2)
    return ''


def nodes(x):
    L = []
    for m in re.finditer(r'<node ([^>]*)>', x):
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', m[1]))
        b = list(map(int, re.findall(r'\d+', a.get('bounds', '')))) or [0, 0, 0, 0]
        t = (a.get('text') or a.get('content-desc') or '').replace('&#10;', ' ').replace('&amp;', '&').strip()
        L.append(dict(t=t, c=a.get('clickable') == 'true', e='EditText' in a.get('class', ''), p=a.get('package', ''), b=b,
                      on=a.get('enabled') == 'true', chk=a.get('checkable') == 'true'))
    return L


GO = [r'^(skip|not now|maybe later|later|no thanks|no, thanks|dismiss|close|got it|ok|okay)\b',
      r'^(continue without|use without|as guest|guest)',
      r'^(allow|while using the app|only this time)',
      r'^(get started|start|begin|let.?s go|next|continue|done|save|finish|confirm|calculate)\b']
AGREE = r'^(i agree|agree|accept|i accept)\b'


def mid(b):
    return (b[0] + b[2]) // 2, (b[1] + b[3]) // 2


def push(ns):
    for rx in GO:
        for n in ns:
            if n['t'] and len(n['t']) < 40 and n['on'] and re.search(rx, n['t'], re.I):
                box = n
                if not n['c']:
                    for q in reversed(ns):
                        if q['c'] and q['b'][0] <= n['b'][0] and q['b'][1] <= n['b'][1] and q['b'][2] >= n['b'][2] and q['b'][3] >= n['b'][3]:
                            box = q
                            break
                return n['t'], mid(box['b'])
    return None


r = dict(app=name, package=pkg, system='Android ' + adb('shell', 'getprop', 'ro.build.version.release').strip(),
         date=time.strftime('%Y-%m-%d %H:%MZ', time.gmtime()), steps=[])
before = set(adb('shell', 'pm', 'list', 'packages').split())
i = sp.run(['adb', 'install', '-r', apk], capture_output=True, timeout=400)
new = [x.split(':')[1] for x in set(adb('shell', 'pm', 'list', 'packages').split()) - before if ':' in x]
if len(new) == 1 and new[0] != pkg:  # the file from the maker can carry another name than the one in a store
    r['package'] = pkg = new[0]
r['installed'] = b'Success' in i.stdout
r['install_note'] = (i.stdout + i.stderr).decode('utf-8', 'replace')[-200:]
if r['installed']:
    adb('logcat', '-c')
    t0 = time.time()
    adb('shell', 'monkey', '-p', pkg, '-c', 'android.intent.category.LAUNCHER', '1')
    time.sleep(9)
    seen = {}
    for k in range(20):
        ns = nodes(tree())
        png = sp.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True, timeout=60).stdout
        with open(f'{out}/{name}_{k + 1:02d}.png', 'wb') as f:
            f.write(png)
        allw = ' | '.join(n['t'] for n in ns if n['t'])
        sig = hashlib.md5(allw.encode()).hexdigest()
        seen[sig] = seen.get(sig, 0) + 1
        inside = {n['p'] for n in ns}
        step = dict(no=k + 1, words=allw[:700], fields=sum(n['e'] for n in ns), choices=sum(n['chk'] for n in ns),
                    signin=bool(re.search(r'sign.?in|log.?in|sign.?up|create (an )?account|continue with (google|apple)', allw, re.I)),
                    pay=bool(re.search(r'free trial|subscribe|per (month|year)|/month|/year|premium|unlock', allw, re.I)),
                    permission=any('permissioncontroller' in p for p in inside))
        if ns and pkg not in inside and not step['permission']:
            step['left_app'] = ns[0]['p']
        r['steps'].append(step)
        if k == 0 and 'left_app' in step and 'launcher' in step['left_app']:
            r['stopped'] = 'the app did not start'
            break
        if seen[sig] > 2:
            r['stopped'] = 'the same screen three times'
            break
        g = push(ns)
        if seen[sig] == 2:  # "go on" did nothing: the screen wants an answer, so the first one offered is taken (made-up person)
            low = max([n['b'][3] for n in ns if n['b'][3]] or [0])
            box = [n for n in ns if n['c'] and n['on'] and low * .15 < n['b'][1] and n['b'][3] < low * .86 and not n['e']]
            if box:
                adb('shell', 'input', 'tap', *map(str, mid(box[0]['b'])))
                step['answered'] = next((n['t'] for n in ns if n['t'] and n['b'][0] >= box[0]['b'][0] and n['b'][1] >= box[0]['b'][1] and n['b'][2] <= box[0]['b'][2] and n['b'][3] <= box[0]['b'][3]), 'first answer')
                time.sleep(1)
                g = push(nodes(tree())) or g
        empty = [n for n in ns if n['e'] and not re.search(r'\d', n['t'])]
        if empty:
            for v, n in zip(['30', '170', '70', '65', '1'], empty):
                adb('shell', 'input', 'tap', *map(str, mid(n['b'])))
                time.sleep(.6)
                adb('shell', 'input', 'text', v)
            adb('shell', 'input', 'keyevent', '111')
            time.sleep(1)
            step['typed'] = min(5, len(empty))
            g = push(nodes(tree())) or g
        if not g:
            if any(re.search(AGREE, n['t'], re.I) for n in ns):
                r['stopped'] = 'goes on only after "I agree"; the test does not agree to contracts'
            else:
                r['stopped'] = 'no "go on" button left: the main screen, or a choice only a person can make'
            break
        step['pressed'] = g[0]
        adb('shell', 'input', 'tap', *map(str, g[1]))
        time.sleep(3.5)
    r['seconds'] = round(time.time() - t0)
    crash = adb('logcat', '-d', '-b', 'crash')
    r['crashed'] = pkg in crash
    r['crash'] = crash[-600:] if r['crashed'] else ''
    S = r['steps']
    r['sum'] = dict(screens=len(S), taps=sum('pressed' in s for s in S), typed=sum(s.get('typed', 0) for s in S), answers=sum('answered' in s for s in S),
                    permissions=sum(s['permission'] for s in S), signin_at=next((s['no'] for s in S if s['signin']), None),
                    pay_at=next((s['no'] for s in S if s['pay']), None))
    adb('uninstall', pkg)
with open(f'{out}/{name}.json', 'w') as f:
    json.dump(r, f, ensure_ascii=False, indent=1)
print(name, r.get('sum'), r.get('stopped'), 'installed' if r['installed'] else 'NOT INSTALLED ' + r['install_note'][:160])
