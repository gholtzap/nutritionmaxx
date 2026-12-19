import styles from './NutrientGuide.module.css';

interface StatBarProps {
  value: number;
  max?: number;
}

export default function StatBar({ value, max = 5 }: StatBarProps) {
  return (
    <div className={styles.statBar}>
      {Array.from({ length: max }, (_, i) => (
        <div
          key={i}
          className={i < value ? `${styles.statSegment} ${styles.statSegmentFilled}` : styles.statSegment}
        />
      ))}
    </div>
  );
}
