/**
 * utils/cryptoClient.js
 * Client-side crypto helpers using Web Crypto API.
 *
 * Usage:
 *  const salt = await generateSalt(); // store salt per user in server on signup
 *  const key = await deriveKey(password, salt);
 *  const {ciphertext, iv} = await encryptString(key, plaintext);
 *  const plaintext = await decryptString(key, ciphertext, iv);
 *
 * Note: This is a simple PBKDF2 + AES-GCM flow for the assignment.
 */

async function generateSalt() {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return bufferToBase64(salt);
}

async function getKeyFromPassword(password, saltBase64) {
  const enc = new TextEncoder();
  const salt = base64ToArrayBuffer(saltBase64);
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), {name: 'PBKDF2'}, false, ['deriveKey']
  );
  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 250000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256},
    false,
    ['encrypt','decrypt']
  );
  return key;
}

function bufferToBase64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}
function base64ToArrayBuffer(b64) {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i);
  return arr.buffer;
}

async function encryptString(key, plainStr) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const enc = new TextEncoder();
  const ct = await crypto.subtle.encrypt(
    { name:'AES-GCM', iv },
    key,
    enc.encode(plainStr)
  );
  return { ciphertext: bufferToBase64(ct), iv: bufferToBase64(iv) };
}

async function decryptString(key, ciphertextBase64, ivBase64) {
  const ct = base64ToArrayBuffer(ciphertextBase64);
  const iv = base64ToArrayBuffer(ivBase64);
  const dec = await crypto.subtle.decrypt(
    { name:'AES-GCM', iv: new Uint8Array(iv) },
    key,
    ct
  );
  const decStr = new TextDecoder().decode(dec);
  return decStr;
}

export { generateSalt, getKeyFromPassword, encryptString, decryptString };
