import { useMemo, useState } from 'react';
import { useStore } from '../../store';
import type { ItemCategory } from '../../types';
import { FRUIT_CATEGORIES, VEGETABLE_CATEGORIES, SPICE_CATEGORIES, NUT_SEED_CATEGORIES, LEGUME_CATEGORIES, GRAIN_CATEGORIES, FISH_SEAFOOD_CATEGORIES, POULTRY_CATEGORIES, BEEF_CATEGORIES, PORK_CATEGORIES, FAT_OIL_CATEGORIES, DAIRY_CATEGORIES, EGG_CATEGORIES, LAMB_CATEGORIES, ALL_CATEGORIES, CATEGORY_COLORS } from '../../utils/nutrition-meta';
import styles from './DataTable.module.css';

const COLLAPSED_LIMIT = 6;

export default function CategoryFilter() {
  const selectedType = useStore((s) => s.selectedType);
  const selectedCategories = useStore((s) => s.selectedCategories);
  const toggleCategory = useStore((s) => s.toggleCategory);
  const [expandedType, setExpandedType] = useState<string | undefined>(undefined);

  const categories = useMemo(() => {
    if (selectedType === 'fruit') return FRUIT_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'vegetable') return VEGETABLE_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'spice') return SPICE_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'nut_seed') return NUT_SEED_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'legume') return LEGUME_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'grain') return GRAIN_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'fish_seafood') return FISH_SEAFOOD_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'poultry') return POULTRY_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'beef') return BEEF_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'pork') return PORK_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'fat_oil') return FAT_OIL_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'dairy') return DAIRY_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'egg') return EGG_CATEGORIES as readonly ItemCategory[];
    if (selectedType === 'lamb') return LAMB_CATEGORIES as readonly ItemCategory[];
    return ALL_CATEGORIES;
  }, [selectedType]);

  const typeKey = selectedType ?? 'all';
  const expanded = expandedType === typeKey;
  const canCollapse = categories.length > COLLAPSED_LIMIT;
  const visible = canCollapse && !expanded
    ? categories.slice(0, COLLAPSED_LIMIT)
    : categories;
  const hiddenCount = categories.length - COLLAPSED_LIMIT;

  return (
    <div className={styles.categoryFilter}>
      {visible.map((cat) => {
        const active = selectedCategories.has(cat);
        const color = CATEGORY_COLORS[cat];
        return (
          <button
            key={cat}
            type="button"
            className={`${styles.categoryPill} ${active ? styles.categoryPillActive : ''}`}
            onClick={() => toggleCategory(cat)}
            style={active ? { borderColor: color, color } : undefined}
          >
            <span
              className={styles.categoryDot}
              style={{ background: color }}
            />
            {cat}
          </button>
        );
      })}
      {canCollapse && (
        <button
          type="button"
          className={styles.categoryExpandToggle}
          onClick={() => setExpandedType(expanded ? undefined : typeKey)}
        >
          {expanded ? 'Show less' : `+${hiddenCount} more`}
        </button>
      )}
    </div>
  );
}
