import type { NutrientFruit, HistamineSensitivity, HistamineLevel, HistamineType } from '../types.js';

export type DietaryPreference =
  | 'vegetarian'
  | 'vegan'
  | 'pescatarian'
  | 'halal'
  | 'kosher'
  | 'nut_free'
  | 'peanut_free'
  | 'shellfish_free'
  | 'soy_free'
  | 'gluten_free'
  | 'fish_free'
  | 'dairy_free'
  | 'egg_free';

export type DietaryPreferences = Record<DietaryPreference, boolean>;

export const DEFAULT_PREFERENCES: DietaryPreferences = {
  vegetarian: false,
  vegan: false,
  pescatarian: false,
  halal: false,
  kosher: false,
  nut_free: false,
  peanut_free: false,
  shellfish_free: false,
  soy_free: false,
  gluten_free: false,
  fish_free: false,
  dairy_free: false,
  egg_free: false,
};

type Ingredient = 'gluten' | 'soy' | 'egg' | 'dairy' | 'fish' | 'honey' | 'tree_nut' | 'lard';

const LAND_MEAT_TYPES = new Set(['beef', 'pork', 'poultry', 'lamb']);

const FOOD_INGREDIENTS: Record<string, readonly Ingredient[]> = {
  'Barley': ['gluten'],
  'Barley Flour': ['gluten'],
  'Rye': ['gluten'],
  'Rye Flour': ['gluten'],
  'Rye Flour (Type 70)': ['gluten'],
  'Rye Flour (Type 85)': ['gluten'],
  'Oats': ['gluten'],
  'Oat Bran': ['gluten'],
  'Oat Flour': ['gluten'],
  'Oat Cereal': ['gluten'],
  'Oat Milk': ['gluten'],
  'Cooked Oatmeal': ['gluten'],
  'Corn Flakes': ['gluten'],
  'Granola': ['gluten', 'honey', 'tree_nut'],
  'Chicken Nuggets': ['gluten'],
  'Soy Sauce': ['soy', 'gluten'],
  'Soybean Oil': ['soy'],
  'Soybean Sprouts': ['soy'],
  'Margarine': ['soy', 'dairy'],
  'Shortening': ['soy'],
  'Mayonnaise': ['egg', 'soy'],
  'Ranch Dressing': ['egg', 'dairy', 'soy'],
  'Caesar Dressing': ['egg', 'dairy', 'fish', 'soy'],
  'Pancakes': ['egg', 'dairy'],
  'Waffles': ['egg', 'dairy'],
  'Mashed Potatoes': ['dairy'],
  'Butter (Salted)': ['dairy'],
  'Butter (Unsalted)': ['dairy'],
  'Honey': ['honey'],
  'Coconut': ['tree_nut'],
  'Coconut Oil': ['tree_nut'],
  'Coconut Cream': ['tree_nut'],
  'Walnut Oil': ['tree_nut'],
  'Lard': ['lard'],
};

function contains(item: NutrientFruit, ingredient: Ingredient): boolean {
  return FOOD_INGREDIENTS[item.name]?.includes(ingredient) ?? false;
}

function containsMeat(item: NutrientFruit): boolean {
  return LAND_MEAT_TYPES.has(item.type) || contains(item, 'lard');
}

function containsDairy(item: NutrientFruit): boolean {
  return item.type === 'dairy' || contains(item, 'dairy');
}

function containsEgg(item: NutrientFruit): boolean {
  return item.type === 'egg' || contains(item, 'egg');
}

function isVegetarianExcluded(item: NutrientFruit): boolean {
  return containsMeat(item) || item.type === 'fish_seafood' || contains(item, 'fish');
}

export const EXCLUSION_RULES: Record<DietaryPreference, (item: NutrientFruit) => boolean> = {
  vegetarian: isVegetarianExcluded,
  vegan: (item) =>
    isVegetarianExcluded(item) || containsDairy(item) || containsEgg(item) || contains(item, 'honey'),
  pescatarian: containsMeat,
  halal: (item) => item.type === 'pork' || contains(item, 'lard'),
  kosher: (item) =>
    item.type === 'pork' ||
    item.category === 'Crustacean' ||
    item.category === 'Mollusk' ||
    contains(item, 'lard'),
  nut_free: (item) => item.category === 'Tree Nut' || contains(item, 'tree_nut'),
  peanut_free: (item) => item.category === 'Legume Nut' || item.name === 'Peanut Oil',
  shellfish_free: (item) => item.category === 'Crustacean' || item.category === 'Mollusk',
  soy_free: (item) => item.category === 'Soy' || contains(item, 'soy'),
  gluten_free: (item) => item.category === 'Wheat' || contains(item, 'gluten'),
  fish_free: (item) => item.category === 'Fish' || contains(item, 'fish'),
  dairy_free: containsDairy,
  egg_free: containsEgg,
};

export function isItemExcluded(item: NutrientFruit, preferences: DietaryPreferences): boolean {
  for (const key of Object.keys(preferences) as DietaryPreference[]) {
    if (preferences[key] && EXCLUSION_RULES[key](item)) return true;
  }
  return false;
}

export function countExcluded(fruits: NutrientFruit[], preferences: DietaryPreferences): number {
  let count = 0;
  for (const fruit of fruits) {
    if (isItemExcluded(fruit, preferences)) count++;
  }
  return count;
}

export function countExcludedByRule(
  fruits: NutrientFruit[],
  key: DietaryPreference
): number {
  let count = 0;
  const rule = EXCLUSION_RULES[key];
  for (const fruit of fruits) {
    if (rule(fruit)) count++;
  }
  return count;
}

interface DietaryOption {
  key: DietaryPreference;
  label: string;
  group: 'diet' | 'allergy';
  description: string;
}

export const DIETARY_OPTIONS: DietaryOption[] = [
  { key: 'vegetarian', label: 'Vegetarian', group: 'diet', description: 'Excludes meat and fish' },
  { key: 'vegan', label: 'Vegan', group: 'diet', description: 'Excludes all animal products' },
  { key: 'pescatarian', label: 'Pescatarian', group: 'diet', description: 'Excludes land meats' },
  { key: 'halal', label: 'Halal', group: 'diet', description: 'Excludes pork products' },
  { key: 'kosher', label: 'Kosher', group: 'diet', description: 'Excludes pork and shellfish' },
  { key: 'nut_free', label: 'Tree nut free', group: 'allergy', description: 'Excludes tree nuts and coconut' },
  { key: 'peanut_free', label: 'Peanut free', group: 'allergy', description: 'Excludes peanuts and peanut oil' },
  { key: 'shellfish_free', label: 'Shellfish free', group: 'allergy', description: 'Excludes crustaceans and mollusks' },
  { key: 'soy_free', label: 'Soy free', group: 'allergy', description: 'Excludes soy foods, soy sauce, and foods usually made with soybean oil' },
  { key: 'gluten_free', label: 'Gluten free', group: 'allergy', description: 'Excludes wheat, barley, rye, oats, and foods usually made with them' },
  { key: 'fish_free', label: 'Fish free', group: 'allergy', description: 'Excludes fish and foods usually made with it' },
  { key: 'dairy_free', label: 'Dairy free', group: 'allergy', description: 'Excludes milk, cheese, yogurt, butter, and foods usually made with them' },
  { key: 'egg_free', label: 'Egg free', group: 'allergy', description: 'Excludes eggs and foods usually made with them' },
];

export interface HistamineWarning {
  level: HistamineLevel;
  type: HistamineType;
  severity: 'moderate' | 'high';
}

const SENSITIVITY_THRESHOLD: Record<Exclude<HistamineSensitivity, 'off'>, number> = {
  mild: 2,
  moderate: 1,
  strict: 1,
};

export function getHistamineWarning(
  item: NutrientFruit,
  sensitivity: HistamineSensitivity
): HistamineWarning | null {
  if (sensitivity === 'off') return null;
  const level = item.histamine_level;
  if (level === null || level === 0) return null;
  const threshold = SENSITIVITY_THRESHOLD[sensitivity];
  if (level < threshold) return null;
  return {
    level,
    type: item.histamine_type || '',
    severity: level >= 2 ? 'high' : 'moderate',
  };
}
