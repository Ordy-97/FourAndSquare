import type { RandomPort } from '../types.js';
import { ARENA_CODE_ALPHABET, ARENA_CODE_LENGTH } from './config.js';

const VALID_CODE_REGEX = new RegExp(`^[${ARENA_CODE_ALPHABET}]{${ARENA_CODE_LENGTH}}$`);

export function generateRoomCode(random: RandomPort): string {
  let code = '';
  const alphabetLen = ARENA_CODE_ALPHABET.length;
  for (let i = 0; i < ARENA_CODE_LENGTH; i += 1) {
    const raw = Math.floor(random.next() * alphabetLen);
    const index = ((raw % alphabetLen) + alphabetLen) % alphabetLen;
    code += ARENA_CODE_ALPHABET.charAt(index);
  }
  return code;
}

export function normalizeRoomCode(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, ARENA_CODE_LENGTH);
}

export function isValidRoomCode(code: string): boolean {
  return VALID_CODE_REGEX.test(code);
}
