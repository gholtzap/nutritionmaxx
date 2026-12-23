import { describe, expect, it } from 'vitest';
import type { NutrientFruit } from '../../types';
import { findSuggestedFoods } from '../nutrient-interactions';

function food(name: string, vitaminC: number | null, servingSize: number | null): NutrientFruit {
  return { name, vitamin_c_mg: vitaminC, serving_size_g: servingSize } as NutrientFruit;
}

const foods = [food('Bell pepper', 128, 120), food('Guava', 228, 55), food('Horseradish', 136, 15), food('Unknown serving', 130, null), food('None', 0, 100), food('Missing', null, 100)];

function top(perServing: boolean, count = 5) {
  return findSuggestedFoods('vitamin_c_mg', foods, new Set(), perServing, count).map((item) => item.name);
}

describe('top food sources', () => {
  it('ranks by the 100g values when servings are off', () => {
    expect(top(false)).toEqual(['Guava', 'Horseradish', 'Unknown serving', 'Bell pepper']);
  });

  it('ranks by each serving when servings are on', () => {
    expect(top(true)).toEqual(['Bell pepper', 'Unknown serving', 'Guava', 'Horseradish']);
  });

  it('picks the shown foods after ranking', () => {
    expect(top(false, 1)).toEqual(['Guava']);
    expect(top(true, 1)).toEqual(['Bell pepper']);
  });
});
