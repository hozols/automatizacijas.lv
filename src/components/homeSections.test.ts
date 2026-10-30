import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');

describe('HomeLeadForm', () => {
  const src = read('src/components/HomeLeadForm.tsx');
  it('is the target of the hero and example links', () => {
    expect(src).toContain('id="konsultacija"');
    expect(src).toContain('buildLeadFormData');
    expect(src).not.toMatch(/INTERESTS|lead-interest|lead-company/);
  });
});
