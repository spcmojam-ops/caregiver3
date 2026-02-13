/**
 * CRYPTO SERVICE
 * High-security utilities using the browser-native Web Crypto API.
 */

const ITERATIONS = 100000;
const HASH_ALGO = 'SHA-256';

export const cryptoService = {
  generateSalt: () => {
    const array = new Uint8Array(16);
    window.crypto.getRandomValues(array);
    return btoa(String.fromCharCode(...array));
  },

  hashSecret: async (secret: string, salt: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(secret);
    const saltBuffer = encoder.encode(salt);

    const baseKey = await window.crypto.subtle.importKey('raw', data, 'PBKDF2', false, ['deriveBits', 'deriveKey']);

    const derivedBits = await window.crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: saltBuffer, iterations: ITERATIONS, hash: HASH_ALGO },
      baseKey,
      256
    );

    return btoa(String.fromCharCode(...new Uint8Array(derivedBits)));
  },

  encryptData: async (data: string, password: string): Promise<string> => {
    const encoder = new TextEncoder();
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const passwordKey = await window.crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);

    const aesKey = await window.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: salt, iterations: ITERATIONS, hash: HASH_ALGO },
      passwordKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );

    const encryptedContent = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, aesKey, encoder.encode(data));

    const result = new Uint8Array(salt.length + iv.length + encryptedContent.byteLength);
    result.set(salt, 0);
    result.set(iv, salt.length);
    result.set(new Uint8Array(encryptedContent), salt.length + iv.length);

    return btoa(String.fromCharCode(...result));
  },

  decryptData: async (encryptedBase64: string, password: string): Promise<string> => {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    
    const combined = new Uint8Array(atob(encryptedBase64).split('').map(c => c.charCodeAt(0)));
    
    const salt = combined.slice(0, 16);
    const iv = combined.slice(16, 28);
    const data = combined.slice(28);

    const passwordKey = await window.crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);

    const aesKey = await window.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: salt, iterations: ITERATIONS, hash: HASH_ALGO },
      passwordKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );

    const decryptedContent = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, aesKey, data);

    return decoder.decode(decryptedContent);
  }
};