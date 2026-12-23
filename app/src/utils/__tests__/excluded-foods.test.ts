import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { getEffectiveDailyValues } from '../daily-values';
import { analyzeDietAudit } from '../diet-audit';
import { DEFAULT_PREFERENCES, isItemExcluded } from '../dietary';
import { matchesFoodName } from '../food-search';
import { loadFruits } from '../parse-csv';
import { findFoodReplacements, generateAddOne, generateAutoFillPlan } from '../plan-calculator';

vi.stubGlobal('fetch', async () => new Response(readFileSync('public/nutrition.csv', 'utf8')));
const catalog = await loadFruits();
afterAll(() => vi.unstubAllGlobals());
const allowed = catalog.filter((food) => !isItemExcluded(food, { ...DEFAULT_PREFERENCES, egg_free: true }));
const egg = 'Egg (Whole, Raw)';
const entries = [{ name: egg, servingsPerWeek: 7 }, { name: 'Banana', servingsPerWeek: 7 }];
const targets = getEffectiveDailyValues(null, {});

describe('a planned food that the diet settings exclude', () => {
  it('uses real food data', () => {
    expect(catalog.some((food) => food.name === egg)).toBe(true);
    expect(allowed.some((food) => food.name === egg)).toBe(false);
  });

  it('still counts in the weekly review and can be swapped', () => {
    const before = analyzeDietAudit(entries, catalog, targets, 10, 'off');
    const after = analyzeDietAudit(entries, allowed, targets, 10, 'off', catalog);
    expect(after.rows).toEqual(before.rows);
    for (const fix of after.fixes) {
      const added = fix.entries.filter((entry) => !entries.some((item) => item.name === entry.name));
      for (const entry of added) expect(allowed.some((food) => food.name === entry.name)).toBe(true);
    }
  });

  it('gets swaps that fit the diet', () => {
    const target = catalog.find((food) => food.name === egg)!;
    const swaps = findFoodReplacements(target, allowed, entries);
    expect(swaps.length).toBeGreaterThan(0);
    expect(swaps.every((swap) => allowed.includes(swap.food))).toBe(true);
  });

  it('counts when foods are suggested, but is never suggested', () => {
    const vegan = catalog.filter((food) => !isItemExcluded(food, { ...DEFAULT_PREFERENCES, vegan: true }));
    const planned = ['Oyster', 'Scallop', 'Mussel'].map((name) => ({ name, servingsPerWeek: 7 }));
    const suggested = generateAddOne(vegan, planned, targets, 10, undefined, 'off', catalog);
    expect(suggested).not.toEqual(generateAddOne(vegan, [], targets, 10, undefined, 'off', catalog));
    expect(vegan.some((food) => food.name === suggested?.name)).toBe(true);
    const plan = generateAutoFillPlan(allowed, [], 10, targets, 10, undefined, 'off', catalog);
    expect(plan.every((entry) => allowed.some((food) => food.name === entry.name))).toBe(true);
  });
});

describe('food search', () => {
  it('ignores case and spaces around the text', () => {
    for (const query of ['banana', 'Banana ', '  BANANA']) expect(matchesFoodName('Banana', query)).toBe(true);
    expect(matchesFoodName('Egg (Whole, Raw)', 'whole, raw ')).toBe(true);
    expect(matchesFoodName('Apple', 'banana ')).toBe(false);
  });
});
