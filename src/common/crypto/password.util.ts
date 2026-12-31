import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const PASSWORD_KEY_LENGTH = 64;

export async function hashPassword(password: string): Promise<string> {
  if (!password) throw new Error('Password must not be empty.');

  const salt = randomBytes(16);
  const key = (await scrypt(password, salt, PASSWORD_KEY_LENGTH)) as Buffer;
  return `scrypt:${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function comparePassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  const [algorithm, saltHex, keyHex, extra] = passwordHash.split(':');
  if (algorithm !== 'scrypt' || !saltHex || !keyHex || extra !== undefined) {
    return false;
  }

  const salt = Buffer.from(saltHex, 'hex');
  const expectedKey = Buffer.from(keyHex, 'hex');
  if (!salt.length || expectedKey.length !== PASSWORD_KEY_LENGTH) return false;

  const actualKey = (await scrypt(password, salt, expectedKey.length)) as Buffer;
  return timingSafeEqual(actualKey, expectedKey);
}
