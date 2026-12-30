import {
  randomBytes,
  scrypt,
  timingSafeEqual,
  type ScryptOptions,
} from "node:crypto";

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

const ENTERO_POSITIVO = /^\d+$/;
const HEX_VALIDO = /^[0-9a-f]+$/i;

function deriveScrypt(
  password: string,
  salt: Buffer,
  keylen: number,
  options: ScryptOptions,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keylen, options, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(derivedKey);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const derivedKey = await deriveScrypt(password, salt, KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  });

  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString("hex")}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const partes = storedHash.split("$");
  if (partes.length !== 6) return false;

  const [algoritmo, nStr, rStr, pStr, saltHex, hashHex] = partes;
  if (algoritmo !== "scrypt") return false;
  if (
    !ENTERO_POSITIVO.test(nStr) ||
    !ENTERO_POSITIVO.test(rStr) ||
    !ENTERO_POSITIVO.test(pStr)
  ) {
    return false;
  }
  if (
    !HEX_VALIDO.test(saltHex) ||
    !HEX_VALIDO.test(hashHex) ||
    saltHex.length % 2 !== 0 ||
    hashHex.length % 2 !== 0
  ) {
    return false;
  }

  const N = Number(nStr);
  const r = Number(rStr);
  const p = Number(pStr);
  if (
    !Number.isSafeInteger(N) ||
    N <= 0 ||
    !Number.isSafeInteger(r) ||
    r <= 0 ||
    !Number.isSafeInteger(p) ||
    p <= 0
  ) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const expectedKey = Buffer.from(hashHex, "hex");
  if (salt.length === 0 || expectedKey.length === 0) return false;

  const derivedKey = await deriveScrypt(password, salt, expectedKey.length, {
    N,
    r,
    p,
  });
  if (derivedKey.length !== expectedKey.length) return false;

  return timingSafeEqual(derivedKey, expectedKey);
}
