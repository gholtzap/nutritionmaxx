import { describe, expect, it } from 'vitest';
import { parsePlanParam, parseSharedNames } from '../shared-links';

const names = ['Apple', 'Yogurt (Whole, Flavored)', 'Mutton (Leg, Fatty)', 'Mutton (Leg, Lean)', 'Egg (Whole, Raw)', 'Egg (Whole)'];

describe('shared links', () => {
  it('keeps foods whose names contain commas', () => {
    expect(parseSharedNames('Yogurt (Whole, Flavored),Apple,Egg (Whole, Raw)', names)).toEqual(['Yogurt (Whole, Flavored)', 'Apple', 'Egg (Whole, Raw)']);
  });

  it('ignores unknown foods, case, spaces and repeats', () => {
    expect(parseSharedNames(' apple , Nothing,mutton (leg, lean),Apple', names)).toEqual(['Apple', 'Mutton (Leg, Lean)']);
  });

  it('reads plan servings for foods whose names contain commas', () => {
    expect(parsePlanParam('Mutton (Leg, Fatty):2,Apple:3.5,Nothing:1,Egg (Whole):x', names)).toEqual([
      { name: 'Mutton (Leg, Fatty)', servingsPerWeek: 2 },
      { name: 'Apple', servingsPerWeek: 3.5 },
    ]);
  });
});
