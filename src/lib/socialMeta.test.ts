import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');

describe('EXILE CRAFT page metadata', () => {
  it('describes the crafting app in Russian', () => {
    expect(html).toContain('<html lang="ru"');
    expect(html).toMatch(/<title>EXILE CRAFT/);
    expect(html).toMatch(/Path of Exile 2/);
    expect(html).toMatch(/планирования крафта/i);
  });

  it('does not advertise the former public project identity or canonical host', () => {
    expect(html).not.toMatch(/poe2htc\.com/i);
    expect(html).not.toMatch(/POE2HTC/);
  });

  it('does not declare stale social-card URLs for the private workspace', () => {
    expect(html).not.toMatch(/property="og:image"/);
    expect(html).not.toMatch(/property="og:url"/);
    expect(html).not.toMatch(/rel="canonical"/);
  });
});
