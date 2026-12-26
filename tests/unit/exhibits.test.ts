import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../../src/data/characters';
import { CHATS } from '../../src/data/chats';
import { EXHIBITS } from '../../src/data/exhibits';
import { TOUR } from '../../src/data/tour';
import { exhibitInView, hangExhibits } from '../../src/exhibits/hanging';

describe('exhibits', () => {
  it('each has its own wall space', () => {
    const hung = hangExhibits();
    expect(hung).toHaveLength(EXHIBITS.length);
    expect(new Set(hung.map((h) => `${h.slot.x},${h.slot.z},${h.slot.wall}`)).size).toBe(
      hung.length,
    );
    expect(new Set(EXHIBITS.map((e) => e.id)).size).toBe(EXHIBITS.length);
  });

  it('is offered only when the visitor faces it', () => {
    const hung = hangExhibits();
    expect(exhibitInView(hung, { x: -23, z: -12 }, 0)?.id).toBe('auditx');
    expect(exhibitInView(hung, { x: -23, z: -12 }, Math.PI)).toBeUndefined();
  });

  it('has the file for every scan', () => {
    const scans = EXHIBITS.flatMap((e) => (e.images ?? []).map((i) => i.file));
    expect(scans).toHaveLength(13);
    for (const file of scans) expect(existsSync(`public/${file}`)).toBe(true);
  });

  it('never publishes a phone number', () => {
    const everything = JSON.stringify([EXHIBITS, CHARACTERS, CHATS, TOUR]);
    expect(everything).not.toMatch(/(\+92|\b0?3\d{2})[\s-]?\d{7}/);
  });
});
