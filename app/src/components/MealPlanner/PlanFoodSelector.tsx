import { useState, useRef, useEffect } from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { useStore } from '../../store';
import { matchesFoodName } from '../../utils/food-search';
import { useDietaryFruits } from '../../utils/use-dietary-fruits';
import type { NutrientFruit } from '../../types';
import styles from './MealPlanner.module.css';

export default function PlanFoodSelector() {
  const fruits = useDietaryFruits();
  const planEntries = useStore((s) => s.planEntries);
  const addPlanEntry = useStore((s) => s.addPlanEntry);
  const budgetTolerance = useStore((s) => s.budgetTolerance);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const planNames = new Set(planEntries.map((e) => e.name));

  const suggestions =
    query.trim().length > 0
      ? fruits
          .filter((f) => !planNames.has(f.name))
          .filter((f) => f.cost_index === null || (f.cost_index as number) <= budgetTolerance)
          .filter((f) => matchesFoodName(f.name, query))
          .slice(0, 8)
      : [];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSelect(fruit: NutrientFruit) {
    addPlanEntry(fruit.name);
    setQuery('');
    setOpen(false);
  }

  return (
    <div className={styles.searchContainer} ref={containerRef}>
      <div className={styles.selectorSearch}>
        <MagnifyingGlass size={14} className={styles.selectorSearchIcon} />
        <input
          type="text"
          className={styles.selectorInput}
          aria-label="Add a food to your plan"
          placeholder="Add a food to your plan..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && open && suggestions.length > 0) handleSelect(suggestions[0]);
          }}
        />
      </div>
      {open && query.trim().length > 0 && suggestions.length === 0 && <p className={styles.noMatches} role="status">No matching foods.</p>}
      {open && suggestions.length > 0 && (
        <ul className={styles.suggestions}>
          {suggestions.map((fruit) => (
            <li key={fruit.name}>
              <button
                type="button"
                className={styles.suggestionItem}
                onClick={() => handleSelect(fruit)}
              >
                <span>{fruit.name}</span>
                <span className={styles.suggestionCategory}>{fruit.category}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
