import { randomInt, createHmac } from 'node:crypto';

const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function generateVerificationCode() {
  let code = '';

  for (let i = 0; i < 8; i++) {
    code += CHARACTERS[randomInt(CHARACTERS.length)];
  }

  const secret = process.env.VERIFICATION_CODE_SECRET;

  if (!secret) {
    throw new Error('VERIFICATION_CODE_SECRET is not configured.');
  }

  const codeHash = createHmac('sha256', secret)
    .update(code)
    .digest('hex');

  return { code, codeHash };
}