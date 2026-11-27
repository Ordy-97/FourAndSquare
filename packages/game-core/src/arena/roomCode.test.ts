import { describe, expect, it } from 'vitest';
import {
  ARENA_CODE_ALPHABET,
  ARENA_CODE_LENGTH,
  generateRoomCode,
  isValidRoomCode,
  normalizeRoomCode,
} from './index.js';

describe('arena roomCode', () => {
  it('generates a 4-character code strictly from the unambiguous alphabet', () => {
    let tick = 0;
    const random = {
      next: () => {
        tick += 0.17;
        return tick % 1;
      },
    };
    for (let i = 0; i < 30; i += 1) {
      const code = generateRoomCode(random);
      expect(code).toHaveLength(ARENA_CODE_LENGTH);
      expect(isValidRoomCode(code)).toBe(true);
      for (const ch of code) {
        expect(ARENA_CODE_ALPHABET).toContain(ch);
      }
    }
  });

  it('normalizes lowercase, spaces, and punctuation', () => {
    expect(normalizeRoomCode('  a2b-9z  ')).toBe('A2B9');
    expect(normalizeRoomCode('k7m3')).toBe('K7M3');
    expect(normalizeRoomCode('ab')).toBe('AB');
  });

  it('rejects ambiguous characters and wrong lengths', () => {
    expect(isValidRoomCode('AB0C')).toBe(false);
    expect(isValidRoomCode('ABOC')).toBe(false);
    expect(isValidRoomCode('AB1C')).toBe(false);
    expect(isValidRoomCode('ABIL')).toBe(false);
    expect(isValidRoomCode('ABC')).toBe(false);
    expect(isValidRoomCode('ABCDE')).toBe(false);
    expect(isValidRoomCode('A2B9')).toBe(true);
  });
});
