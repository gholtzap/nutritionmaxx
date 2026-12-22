import { describe, expect, it } from 'vitest';
import type { NutrientFruit } from '../../types';
import { computeCategoryAverages } from '../aggregations';

function food(name: string, calories: number | null, servingSize: number | null): NutrientFruit {
  return {
    name,
    category: 'Seed',
    type: 'nut_seed',
    calories_kcal: calories,
    serving_size_g: servingSize,
  } as NutrientFruit;
}

const foods = [food('A', 500, 30), food('B', 300, 10), food('C', 200, null), food('D', null, 50)];

function calories(perServing: boolean, items = foods) {
  return computeCategoryAverages(items, ['calories_kcal'], perServing, ['Seed'])[0].averages.calories_kcal;
}

describe('category averages', () => {
  it('converts each food to its own serving before averaging', () => {
    expect(calories(true)).toBeCloseTo((150 + 30 + 200) / 3);
  });

  it('averages the per 100g values when servings are off', () => {
    expect(calories(false)).toBeCloseTo((500 + 300 + 200) / 3);
  });

  it('has no average when no food has a value', () => {
    expect(calories(true, [food('D', null, 50)])).toBeNull();
  });
});
