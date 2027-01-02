/* Zero login 1.0 (2 January 2027): start without an account, with a face or fingerprint, or with a Solana or Ethereum wallet.
   A wallet signs one sentence. This file can not send a payment and never asks for the secret words of a wallet.

   <script src="zero-login.js"></script>
   ZeroLogin.ways()                      -> [{id, ready, wallets}]  what this phone can do; "guest" is always there and first
   await ZeroLogin.signIn('guest')       -> {way, id, checked, proof}
   await ZeroLogin.signIn('passkey')        also 'solana', 'ethereum' (add {wallet: name} when there are several)
   ZeroLogin.current()  ZeroLogin.forget()
   ZeroLogin.offer()                     one thin line at the bottom edge, called after the first useful result. It covers no menu,
                                         a tap on x closes it for 30 days, and somebody who is signed in never sees it.

   checked: true = the signature was checked on this device; null = this device can not check it, the server has to.
   For accounts on a server: give setup({nonce: async () => one-time number from your server}) and send `proof` there.
   The server checks the signature, the domain, the time and that the number is used only once. A check in the browser
   protects nothing on a server. Supabase: auth.signInWithWeb3({chain, message, signature}) does these checks. */
(function (root) {
  'use strict';
  const KEY = 'zero-login.v1', enc = new TextEncoder(), dec = new TextDecoder();
  const opt = { store: root.localStorage, app: document.title || location.host, sentence: 'Sign me in. This is only a sign-in: nothing is paid and nothing is moved.', nonce: null };
  const rnd = n => crypto.getRandomValues(new Uint8Array(n));
  const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  const unhex = s => Uint8Array.from((s.replace(/^0x/, '').match(/../g) || []), x => parseInt(x, 16));
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const nonce = async () => opt.nonce ? String(await opt.nonce()) : hex(rnd(12));
  const fail = (code, text) => Object.assign(new Error(text), { code });
  const read = () => { try { return JSON.parse(opt.store.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const write = o => { try { opt.store.setItem(KEY, JSON.stringify(o)); } catch (e) { /* storage is off: the sign-in lasts for this visit */ } };

  // wallets introduce themselves: Wallet Standard (Solana) and EIP-6963 (Ethereum)
  const sol = [], eth = [], told = () => root.dispatchEvent(new Event('zero-login:ways'));
  const api = Object.freeze({ register(...w) { for (const x of w) if (x && x.features && !sol.includes(x)) sol.push(x); told(); return () => w.forEach(x => sol.splice(sol.indexOf(x) >>> 0, 1)); } });
  const canSol = w => (w.chains || []).some(c => c.startsWith('solana:')) && (w.features['solana:signIn'] || (w.features['standard:connect'] && w.features['solana:signMessage']));
  root.addEventListener('wallet-standard:register-wallet', e => { if (typeof e.detail === 'function') e.detail(api); });
  root.dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: api }));
  root.addEventListener('eip6963:announceProvider', e => { const d = e.detail; if (d && d.provider && !eth.some(x => x.info.uuid === d.info.uuid)) { eth.push(d); told(); } });
  root.dispatchEvent(new Event('eip6963:requestProvider'));

  // the sentence, in the form wallets know and can check against the address of the page (EIP-4361)
  const sentence = (chain, address, n, chainId, at) => `${location.host} wants you to sign in with your ${chain} account:\n${address}\n\n${opt.sentence}\n\nURI: ${location.origin}\nVersion: 1\nChain ID: ${chainId}\nNonce: ${n}\nIssued At: ${at}`;

  const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  function base58(b) { let n = BigInt('0x' + (hex(b) || '0')), s = ''; while (n) { s = B58[Number(n % 58n)] + s; n /= 58n; } for (const x of b) { if (x) break; s = '1' + s; } return s; }

  async function checkSolana(key, message, signature) {
    try { return await crypto.subtle.verify('Ed25519', await crypto.subtle.importKey('raw', key, 'Ed25519', false, ['verify']), signature, message); }
    catch (e) { return null; }                       // this browser does not know Ed25519 yet
  }

  // Ethereum: Keccak-256 and the address behind a signature (secp256k1). Only public numbers are used here.
  const M64 = (1n << 64n) - 1n, rol = (x, n) => n ? ((x << BigInt(n)) | (x >> BigInt(64 - n))) & M64 : x;
  function keccak(msg) {
    const s = Array(25).fill(0n), rate = 136, p = new Uint8Array((Math.floor(msg.length / rate) + 1) * rate);
    p.set(msg); p[msg.length] ^= 1; p[p.length - 1] ^= 0x80;
    for (let o = 0; o < p.length; o += rate) {
      for (let i = 0; i < rate; i++) s[i >> 3] ^= BigInt(p[o + i]) << BigInt(8 * (i & 7));
      for (let r = 0, l = 1; r < 24; r++) {
        const c = [0, 1, 2, 3, 4].map(x => s[x] ^ s[x + 5] ^ s[x + 10] ^ s[x + 15] ^ s[x + 20]);
        for (let i = 0; i < 25; i++) s[i] ^= c[(i + 4) % 5] ^ rol(c[(i + 1) % 5], 1);
        let x = 1, y = 0, cur = s[1];
        for (let t = 0; t < 24; t++) { const Y = (2 * x + 3 * y) % 5; x = y; y = Y; const k = x + 5 * y, was = s[k]; s[k] = rol(cur, ((t + 1) * (t + 2) / 2) % 64); cur = was; }
        for (let j = 0; j < 25; j += 5) { const q = s.slice(j, j + 5); for (let i = 0; i < 5; i++) s[j + i] = q[i] ^ (~q[(i + 1) % 5] & M64 & q[(i + 2) % 5]); }
        for (let j = 0; j < 7; j++) { if (l & 1) s[0] ^= 1n << BigInt((1 << j) - 1); l = l & 0x80 ? (l << 1) ^ 0x171 : l << 1; }
      }
    }
    return Uint8Array.from({ length: 32 }, (_, i) => Number((s[i >> 3] >> BigInt(8 * (i & 7))) & 255n));
  }
  const P = 2n ** 256n - 2n ** 32n - 977n, N = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n;
  const G = [0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798n, 0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8n];
  const mod = (a, m) => ((a % m) + m) % m;
  const pow = (b, e, m) => { let r = 1n; for (b = mod(b, m); e; e >>= 1n, b = b * b % m) if (e & 1n) r = r * b % m; return r; };
  function add(a, b) {
    if (!a) return b; if (!b) return a;
    if (a[0] === b[0] && mod(a[1] + b[1], P) === 0n) return null;
    const l = a[0] === b[0] ? 3n * a[0] * a[0] * pow(2n * a[1], P - 2n, P) : (b[1] - a[1]) * pow(b[0] - a[0], P - 2n, P), x = mod(l * l - a[0] - b[0], P);
    return [x, mod(l * (a[0] - x) - a[1], P)];
  }
  const mul = (p, k) => { let r = null; for (; k; k >>= 1n, p = add(p, p)) if (k & 1n) r = add(r, p); return r; };
  const num = b => BigInt('0x' + hex(b)), b32 = n => unhex(n.toString(16).padStart(64, '0'));
  const checksum = a => { a = a.toLowerCase().replace(/^0x/, ''); const h = hex(keccak(enc.encode(a))); return '0x' + [...a].map((c, i) => parseInt(h[i], 16) > 7 ? c.toUpperCase() : c).join(''); };
  function signer(message, signature) {               // who signed this text?
    const m = enc.encode(message), e = num(keccak(new Uint8Array([...enc.encode('\x19Ethereum Signed Message:\n' + m.length), ...m])));
    const r = num(signature.slice(0, 32)), s = num(signature.slice(32, 64)), v = signature[64] % 27;
    if (signature.length !== 65 || !r || !s || r >= N || s > N / 2n || v > 1) return null;
    let y = pow(r ** 3n + 7n, (P + 1n) / 4n, P); if (y * y % P !== mod(r ** 3n + 7n, P)) return null;
    if (Number(y & 1n) !== v) y = P - y;
    const inv = pow(r, N - 2n, N), q = add(mul([r, y], mod(s * inv, N)), mul(G, mod(-e * inv, N)));
    return q && checksum(hex(keccak(new Uint8Array([...b32(q[0]), ...b32(q[1])])).slice(12)));
  }

  function rawEC(der) {                               // passkeys write the signature in another form than the browser reads
    const out = new Uint8Array(64); let p = der[1] & 128 ? 3 : 2;
    for (let i = 0; i < 2; i++) { const n = der[p + 1]; let v = der.slice(p + 2, p + 2 + n); while (v.length > 32) v = v.slice(1); out.set(v, 32 * (i + 1) - v.length); p += 2 + n; }
    return out;
  }
  const isNo = e => e && (e.name === 'NotAllowedError' || e.name === 'AbortError' || e.code === 4001 || /reject|cancel|denied/i.test(e.message || ''));

  const how = {
    async guest() { const d = read(), id = (d.guest = d.guest || 'guest-' + hex(rnd(8))); write(d); return { id, checked: true, proof: null }; },

    async passkey({ fresh } = {}) {
      const d = read(), ch = enc.encode(await nonce()), known = d.keys || (d.keys = {}), has = Object.keys(known).length && !fresh;
      if (!has) {
        const c = await navigator.credentials.create({ publicKey: {
          challenge: ch, rp: { name: opt.app, id: location.hostname }, user: { id: rnd(16), name: opt.app, displayName: opt.app },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          authenticatorSelection: { residentKey: 'required', userVerification: 'required' }, attestation: 'none' } });
        const r = c.response, k = r.getPublicKey && r.getPublicKey();
        if (k && r.getPublicKeyAlgorithm() === -7) known[c.id] = b64(k);
        else known[c.id] = '';
        write(d);
        return { id: c.id, checked: JSON.parse(dec.decode(r.clientDataJSON)).challenge === b64(ch) ? true : false, made: true,
          proof: { kind: 'made', id: c.id, clientDataJSON: b64(r.clientDataJSON), attestationObject: b64(r.attestationObject) } };
      }
      const c = await navigator.credentials.get({ publicKey: { challenge: ch, rpId: location.hostname, userVerification: 'required', allowCredentials: [] } });
      const r = c.response, a = new Uint8Array(r.authenticatorData), info = JSON.parse(dec.decode(r.clientDataJSON)); let checked = null;
      if (known[c.id]) {
        const k = await crypto.subtle.importKey('spki', unb64(known[c.id]), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
        const h = new Uint8Array(await crypto.subtle.digest('SHA-256', r.clientDataJSON));
        checked = info.challenge === b64(ch) && info.origin === location.origin && (a[32] & 5) === 5 &&
          await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, rawEC(new Uint8Array(r.signature)), new Uint8Array([...a, ...h]));
      }
      return { id: c.id, checked, proof: { kind: 'used', id: c.id, clientDataJSON: b64(r.clientDataJSON), authenticatorData: b64(a), signature: b64(r.signature) } };
    },

    async solana({ wallet } = {}) {
      const w = sol.filter(canSol).find(x => !wallet || x.name === wallet); if (!w) throw fail('no-wallet', 'No Solana wallet found here.');
      const n = await nonce(), at = new Date().toISOString(); let acc, msg, sig;
      if (w.features['solana:signIn']) {
        const [o] = await w.features['solana:signIn'].signIn({ domain: location.host, statement: opt.sentence, uri: location.origin, version: '1', chainId: 'mainnet', nonce: n, issuedAt: at });
        acc = o.account; msg = o.signedMessage; sig = o.signature;
      } else {
        acc = (await w.features['standard:connect'].connect()).accounts[0]; if (!acc) throw fail('no-account', 'The wallet gave no account.');
        const [o] = await w.features['solana:signMessage'].signMessage({ account: acc, message: enc.encode(sentence('Solana', acc.address, n, 'mainnet', at)) });
        msg = o.signedMessage; sig = o.signature;
      }
      const text = dec.decode(msg), key = new Uint8Array(acc.publicKey);
      // the wallet may write the sentence itself, so read what was really signed: this page, this account, this number
      const right = text.startsWith(`${location.host} wants you to sign in with your Solana account:\n${acc.address}`) && text.split('\n').includes('Nonce: ' + n) && base58(key) === acc.address;
      return { id: acc.address, wallet: w.name, checked: right ? await checkSolana(key, msg, sig) : false, proof: { chain: 'solana', message: text, signature: b64(sig) } };
    },

    async ethereum({ wallet } = {}) {
      const w = eth.find(x => !wallet || x.info.name === wallet); if (!w) throw fail('no-wallet', 'No Ethereum wallet found here.');
      const [a] = await w.provider.request({ method: 'eth_requestAccounts' }); if (!/^0x[0-9a-f]{40}$/i.test(a || '')) throw fail('no-account', 'The wallet gave no account.');
      const address = checksum(a), text = sentence('Ethereum', address, await nonce(), 1, new Date().toISOString());
      const sig = await w.provider.request({ method: 'personal_sign', params: ['0x' + hex(enc.encode(text)), a] }), b = unhex(sig);
      // a wallet run by a program (smart account) signs in another way: only a server with a network connection can check that
      return { id: address, wallet: w.info.name, checked: b.length === 65 ? signer(text, b) === address : null, proof: { chain: 'ethereum', message: text, signature: sig } };
    }
  };

  root.ZeroLogin = {
    setup(o) { Object.assign(opt, o); return this; },
    ways() {
      const names = a => a.map(x => ({ name: String(x.name), icon: /^data:image\//.test(x.icon || '') ? x.icon : '' }));
      return [{ id: 'guest', ready: true },
        { id: 'passkey', ready: !!(root.isSecureContext && root.PublicKeyCredential && navigator.credentials) },
        { id: 'solana', ready: sol.some(canSol), wallets: names(sol.filter(canSol)) },
        { id: 'ethereum', ready: eth.length > 0, wallets: names(eth.map(x => x.info)) }];
    },
    async signIn(way, o) {
      if (!Object.hasOwn(how, way)) throw fail('unknown', 'Unknown way to sign in.');
      let r; try { r = await how[way](o); } catch (e) { throw isNo(e) ? fail('stopped', 'Stopped. Nothing was signed in.') : e; }
      if (r.checked === false) throw fail('wrong', 'The signature does not fit this page or this account.');
      r.way = way; const d = read(); d.now = { way, id: r.id, wallet: r.wallet }; write(d); return r;
    },
    current() { return read().now || null; },
    forget() { const d = read(); delete d.now; delete d.guest; write(d); },
    offer(o = {}) {
      const d = read(), t = Object.assign({ text: 'Keep this for next time?', yes: 'One tap', close: 'Close', way: 'passkey', days: 30 }, o);
      if ((d.now && d.now.way !== 'guest') || Date.now() < (d.quiet || 0) || document.getElementById('zl-offer') || !this.ways().find(x => x.id === t.way && x.ready)) return null;
      const box = document.createElement('div'), say = document.createElement('span'), yes = document.createElement('button'), no = document.createElement('button');
      box.id = 'zl-offer'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', t.text);
      box.style.cssText = 'position:sticky;bottom:calc(10px + env(safe-area-inset-bottom));z-index:5;display:flex;align-items:center;gap:8px;max-width:440px;margin:12px auto;padding:4px 4px 4px 16px;border-radius:999px;background:#fff;color:#3d2a4f;border:2px solid #f0d9ee;box-shadow:0 4px 14px #0002;font:600 15px/1.3 inherit;font-family:inherit';
      const B = 'min-width:44px;min-height:44px;width:auto;margin:0;padding:0 14px;border:0;border-radius:999px;font:inherit;cursor:pointer;box-shadow:none;display:block;text-align:center;';
      say.textContent = t.text; say.style.flex = '1'; yes.type = no.type = 'button'; yes.textContent = t.yes; yes.style.cssText = B + 'background:#ffd1e6;color:#3d2a4f'; no.textContent = '\u00d7'; no.setAttribute('aria-label', t.close); no.style.cssText = B + 'background:none;color:#6b5580;font-size:22px';
      yes.onclick = async () => { try { const r = await this.signIn(t.way); box.remove(); if (t.done) t.done(r); } catch (e) { if (t.fail) t.fail(e); } };
      no.onclick = () => { const q = read(); q.quiet = Date.now() + t.days * 864e5; write(q); box.remove(); };
      box.append(say, yes, no); (t.into || document.body).append(box); return box;
    },
    walletPage: url => 'https://phantom.com/ul/browse/' + encodeURIComponent(url || location.href) + '?ref=' + encodeURIComponent(location.origin)
  };
})(window);
