import { describe, expect, it } from 'vitest';

describe('unhandled API mocks', () => {
  it('fails when a Vitest request hits an undefined /api/ path', async () => {
    await expect(
      fetch('http://localhost/api/v1/undefined-mock-path'),
    ).rejects.toThrow();
  });
});
