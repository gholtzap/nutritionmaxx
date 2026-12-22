import type { NutrientFruit, NutrientKey, ItemCategory } from '../types';
import { ALL_CATEGORIES } from './nutrition-meta';
import { getItemDisplayValue } from './format';

export interface CategoryAverage {
  category: ItemCategory;
  count: number;
  averages: Record<NutrientKey, number | null>;
}

function avg(values: (number | null)[]): number | null {
  const valid = values.filter((v): v is number => v !== null);
  if (valid.length === 0) return null;
  return valid.reduce((sum, v) => sum + v, 0) / valid.length;
}

export function computeCategoryAverages(
  fruits: NutrientFruit[],
  nutrientKeys: NutrientKey[],
  perServing: boolean,
  categories?: ItemCategory[]
): CategoryAverage[] {
  const cats = categories ?? ALL_CATEGORIES;
  const grouped = new Map<ItemCategory, NutrientFruit[]>();

  for (const cat of cats) {
    grouped.set(cat, []);
  }

  for (const fruit of fruits) {
    const group = grouped.get(fruit.category);
    if (group) group.push(fruit);
  }

  const result: CategoryAverage[] = [];

  for (const [category, catFruits] of grouped) {
    const averages: Record<string, number | null> = {};

    for (const key of nutrientKeys) {
      const values = catFruits.map((f) => getItemDisplayValue(f, key, perServing));
      averages[key] = avg(values);
    }

    result.push({
      category,
      count: catFruits.length,
      averages: averages as Record<NutrientKey, number | null>,
    });
  }

  return result;
}
