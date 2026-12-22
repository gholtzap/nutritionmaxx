import type { PlanEntry } from '../types.js';

export function parseSharedNames(value: string, knownNames: readonly string[]): string[] {
  const byLowerCase = new Map(knownNames.map((name) => [name.toLowerCase(), name]));
  const parts = value.split(',');
  const matched: string[] = [];
  let start = 0;
  while (start < parts.length) {
    let next = start + 1;
    for (let end = parts.length; end > start; end--) {
      const name = byLowerCase.get(parts.slice(start, end).join(',').trim().toLowerCase());
      if (name === undefined) continue;
      if (!matched.includes(name)) matched.push(name);
      next = end;
      break;
    }
    start = next;
  }
  return matched;
}

export function parsePlanParam(value: string, knownNames: readonly string[]): PlanEntry[] {
  const byLowerCase = new Map(knownNames.map((name) => [name.toLowerCase(), name]));
  const entries: PlanEntry[] = [];
  for (const [, rawName, rawServings] of value.matchAll(/([^:]+):([^,:]*)(?:,|$)/g)) {
    const name = byLowerCase.get(rawName.trim().toLowerCase());
    const servingsPerWeek = Number(rawServings);
    if (!name || !Number.isFinite(servingsPerWeek) || servingsPerWeek < 0.5 || servingsPerWeek > 1000) continue;
    entries.push({ name, servingsPerWeek });
  }
  return entries;
}
