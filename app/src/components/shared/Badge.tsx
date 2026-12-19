import type { ItemCategory } from '../../types';
import { CATEGORY_COLORS } from '../../utils/nutrition-meta';
import styles from './Badge.module.css';

interface BadgeProps {
  category: ItemCategory;
}

export default function Badge({ category }: BadgeProps) {
  const color = CATEGORY_COLORS[category] || 'var(--text-tertiary)';

  return (
    <span className={styles.badge}>
      <span className={styles.dot} style={{ background: color }} />
      {category}
    </span>
  );
}
