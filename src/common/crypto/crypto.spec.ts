import { afterEach, describe, expect, it, vi } from 'vitest';
import { compareVerificationCode, generateVerificationCode } from './code.util.js';
import { createJwt, verifyJwt } from './jwt.util.js';
import { comparePassword, hashPassword } from './password.util.js';
import { GlobalRole } from '../enums/roles.enum.js';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('password utilities', () => {
  it('hashes a password and matches it', async () => {
    const hash = await hashPassword('my-password');

    expect(hash).toMatch(/^scrypt:[a-f\d]+:[a-f\d]{128}$/);
    await expect(comparePassword('my-password', hash)).resolves.toBe(true);
    await expect(comparePassword('wrong-password', hash)).resolves.toBe(false);
  });

  it('creates a different hash for the same password each time', async () => {
    const firstHash = await hashPassword('my-password');
    const secondHash = await hashPassword('my-password');

    expect(firstHash).not.toBe(secondHash);
  });

  it('rejects an empty password and malformed hashes', async () => {
    await expect(hashPassword('')).rejects.toThrow('Password must not be empty.');
    await expect(comparePassword('my-password', 'bad-hash')).resolves.toBe(false);
  });
});

describe('verification code utilities', () => {
  it('generates an eight character code and verifies its hash', () => {
    vi.stubEnv('VERIFICATION_CODE_SECRET', 'test-code-secret');
    const generated = generateVerificationCode();

    expect(generated.code).toMatch(/^[A-Z0-9]{8}$/);
    expect(compareVerificationCode(generated.code, generated.codeHash)).toBe(true);
    expect(compareVerificationCode('WRONG123', generated.codeHash)).toBe(false);
  });

  it('throws while generating a code if the secret is missing', () => {
    vi.stubEnv('VERIFICATION_CODE_SECRET', '');

    expect(() => generateVerificationCode()).toThrow(
      'VERIFICATION_CODE_SECRET is not configured.',
    );
  });

  it('returns false for malformed hashes or a missing secret', () => {
    vi.stubEnv('VERIFICATION_CODE_SECRET', 'test-code-secret');
    expect(compareVerificationCode('ABCD1234', 'not-a-hash')).toBe(false);

    vi.stubEnv('VERIFICATION_CODE_SECRET', '');
    expect(compareVerificationCode('ABCD1234', 'a'.repeat(64))).toBe(false);
  });
});

describe('JWT utilities', () => {
  const payload = { user_id: 'user-1', role: GlobalRole.USER };

  it('creates and verifies a JWT', () => {
    vi.stubEnv('JWT_SALT', 'test-jwt-secret');
    const token = createJwt(payload);

    expect(verifyJwt(token)).toMatchObject(payload);
  });

  it('rejects a token signed with a different secret', () => {
    vi.stubEnv('JWT_SALT', 'first-secret');
    const token = createJwt(payload);
    vi.stubEnv('JWT_SALT', 'another-secret');

    expect(() => verifyJwt(token)).toThrow();
  });

  it('rejects invalid expiration settings and missing secret', () => {
    vi.stubEnv('JWT_SALT', 'test-jwt-secret');
    expect(() => createJwt(payload, 0)).toThrow(
      'JWT expiration must be a positive number of hours.',
    );

    vi.stubEnv('JWT_SALT', '');
    expect(() => createJwt(payload)).toThrow('JWT_SALT must be set in the environment.');
  });
});
