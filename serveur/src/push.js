// Web Push : chiffrement du message (RFC 8291) et signature de l'expéditeur (RFC 8292)
const S = crypto.subtle, T = new TextEncoder();
export const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const de64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')), c => c.charCodeAt(0));
const colle = (...l) => { const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { r.set(x, i); i += x.length; } return r; };
const hkdf = async (sel, ikm, info, n) => new Uint8Array(await S.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sel, info }, await S.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));

export async function nouvelleCle() {
  const k = await S.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { pub: b64(await S.exportKey('raw', k.publicKey)), jwk: await S.exportKey('jwk', k.privateKey) };
}
export async function jeton(aud, c, sub) {
  const k = await S.importKey('jwk', c.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const t = b64(T.encode('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(T.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub })));
  return `vapid t=${t}.${b64(await S.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, T.encode(t)))}, k=${c.pub}`;
}
export async function chiffre(texte, p256dh, auth) {
  const lui = de64(p256dh), moi = await S.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), pub = new Uint8Array(await S.exportKey('raw', moi.publicKey));
  const commun = new Uint8Array(await S.deriveBits({ name: 'ECDH', public: await S.importKey('raw', lui, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, moi.privateKey, 256));
  const ikm = await hkdf(de64(auth), commun, colle(T.encode('WebPush: info\0'), lui, pub), 32), sel = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(sel, ikm, T.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(sel, ikm, T.encode('Content-Encoding: nonce\0'), 12);
  const corps = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv: nonce }, await S.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), colle(T.encode(texte), new Uint8Array([2]))));
  return colle(sel, new Uint8Array([0, 0, 16, 0, pub.length]), pub, corps);
}
