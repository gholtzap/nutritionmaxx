import type { PlanEntry } from '../types';

export function canReplacePlan(
  savedPlan: readonly PlanEntry[],
  nextPlan: readonly PlanEntry[],
  question: string,
  ask: (question: string) => boolean = (text) => window.confirm(text)
): boolean {
  return savedPlan.length === 0 || JSON.stringify(savedPlan) === JSON.stringify(nextPlan) || ask(question);
}
