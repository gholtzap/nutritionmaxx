import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { EXCLUSION_RULES } from '../dietary';
import type { DietaryPreference } from '../dietary';
import { loadFruits } from '../parse-csv';

vi.stubGlobal('fetch', async () => new Response(readFileSync('public/nutrition.csv', 'utf8')));
const foods = await loadFruits();
afterAll(() => vi.unstubAllGlobals());

function allowed(preference: DietaryPreference): string[] {
  return foods.filter((food) => !EXCLUSION_RULES[preference](food)).map((food) => food.name);
}

describe('diet and allergy filters on the published food list', () => {
  it('gluten free hides every wheat, barley, rye and oat food', () => {
    const names = allowed('gluten_free');
    const suspicious = names.filter((name) => /\b(oat|oats|oatmeal|rye|barley|wheat|spelt|bulgur|bread|pasta)\b/i.test(name) && name !== 'Buckwheat');
    expect(suspicious).toEqual([]);
    for (const name of ['Soy Sauce', 'Granola', 'Corn Flakes', 'Chicken Nuggets']) expect(names).not.toContain(name);
    for (const name of ['Buckwheat', 'Quinoa', 'Brown Rice', 'Corn Tortilla', 'Cassava Flour']) expect(names).toContain(name);
  });

  it('soy free hides soy foods outside the soy category', () => {
    const names = allowed('soy_free');
    expect(names.filter((name) => /soy|tofu|tempeh|edamame/i.test(name))).toEqual([]);
    for (const name of ['Mayonnaise', 'Margarine']) expect(names).not.toContain(name);
    expect(names).toContain('Black Bean');
  });

  it('vegan hides honey and foods made with eggs, milk or fish', () => {
    const names = allowed('vegan');
    for (const name of ['Honey', 'Mayonnaise', 'Ranch Dressing', 'Caesar Dressing', 'Pancakes', 'Waffles']) expect(names).not.toContain(name);
    for (const name of ['Maple Syrup', 'Tofu (Firm)', 'Almond Milk', 'Oat Milk']) expect(names).toContain(name);
  });

  it('egg, dairy and fish filters hide foods that contain them', () => {
    for (const name of ['Mayonnaise', 'Pancakes', 'Waffles', 'Caesar Dressing']) expect(allowed('egg_free')).not.toContain(name);
    for (const name of ['Ranch Dressing', 'Pancakes', 'Mashed Potatoes']) expect(allowed('dairy_free')).not.toContain(name);
    expect(allowed('fish_free')).not.toContain('Caesar Dressing');
    expect(allowed('vegetarian')).not.toContain('Caesar Dressing');
    expect(allowed('vegetarian')).toContain('Mayonnaise');
  });
});
