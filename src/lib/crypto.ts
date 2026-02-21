export interface EncryptedBlob {
  iv: string;
  data: string;
}

function base64ToBuffer(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer as ArrayBuffer;
}

function bufferToBase64(buffer: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)));
}

export function randomBase64(bytes: number): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return bufferToBase64(arr.buffer as ArrayBuffer);
}

export async function deriveKey(
  masterPassword: string,
  saltB64: string,
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(masterPassword).buffer as ArrayBuffer;
  const saltBuffer = base64ToBuffer(saltB64);

  const baseKey = await crypto.subtle.importKey(
    "raw",
    passwordBuffer,
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: saltBuffer,
      iterations: 310_000,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encrypt(
  key: CryptoKey,
  plaintext: unknown,
): Promise<EncryptedBlob> {
  const encoder = new TextEncoder();
  const data = encoder.encode(JSON.stringify(plaintext)).buffer as ArrayBuffer;
  const iv = new Uint8Array(12);
  crypto.getRandomValues(iv);
  const ivBuffer = iv.buffer as ArrayBuffer;

  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: ivBuffer },
    key,
    data,
  );

  return {
    iv: bufferToBase64(ivBuffer),
    data: bufferToBase64(ciphertext),
  };
}

export async function decrypt<T>(
  key: CryptoKey,
  blob: EncryptedBlob,
): Promise<T> {
  const iv = base64ToBuffer(blob.iv);
  const ciphertext = base64ToBuffer(blob.data);

  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertext,
  );

  const decoder = new TextDecoder();
  return JSON.parse(decoder.decode(plaintext)) as T;
}

export function scorePassword(password: string): VaultEntry["strength"] {
  if (!password) return "weak";
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const allClasses = hasUpper && hasLower && hasDigit && hasSymbol;

  if (password.length >= 12 && allClasses) return "strong";
  if (password.length >= 8) return "medium";
  return "weak";
}
