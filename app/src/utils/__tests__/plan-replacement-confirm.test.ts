import { describe, expect, it, vi } from 'vitest';
import { canReplacePlan } from '../confirm-plan-replacement';

const bacon = { name: 'Bacon', servingsPerWeek: 7 };
const banana = { name: 'Banana', servingsPerWeek: 7 };
const nori = { name: 'Nori Seaweed', servingsPerWeek: 5 };

describe('replacing the saved weekly plan', () => {
  it('asks before a saved plan is lost and respects the answer', () => {
    const ask = vi.fn(() => false);
    expect(canReplacePlan([banana, bacon], [banana, nori], 'Replace?', ask)).toBe(false);
    expect(ask).toHaveBeenCalledWith('Replace?');
    expect(canReplacePlan([banana, bacon], [banana, nori], 'Replace?', () => true)).toBe(true);
  });

  it('asks when only the servings differ', () => {
    const ask = vi.fn(() => false);
    expect(canReplacePlan([{ ...banana, servingsPerWeek: 2 }], [banana], 'Replace?', ask)).toBe(false);
    expect(ask).toHaveBeenCalledOnce();
  });

  it('does not ask when nothing would be lost', () => {
    const ask = vi.fn(() => false);
    expect(canReplacePlan([], [banana], 'Replace?', ask)).toBe(true);
    expect(canReplacePlan([banana], [banana], 'Replace?', ask)).toBe(true);
    expect(ask).not.toHaveBeenCalled();
  });
});
