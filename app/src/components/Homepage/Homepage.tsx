import { ArrowRight } from '@phosphor-icons/react';
import { useStore } from '../../store';
import styles from './Homepage.module.css';

export default function Homepage() {
  const setActiveView = useStore((state) => state.setActiveView);
  const auditEntries = useStore((state) => state.currentDietAuditEntries);
  const savedAudits = useStore((state) => state.savedDietAudits);
  const planEntries = useStore((state) => state.planEntries);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Review your usual week</h1>
        <p>Check estimated nutrient gaps in the foods you eat.</p>
        <button type="button" className={styles.primaryButton} onClick={() => setActiveView('audit')}>
          {auditEntries.length > 0 ? 'Continue review' : 'Start review'}
          <ArrowRight size={16} weight="regular" />
        </button>
      </header>

      {(auditEntries.length > 0 || savedAudits.length > 0 || planEntries.length > 0) && (
        <section className={styles.currentWork} aria-label="Your work">
          <h2>Your work</h2>
          {auditEntries.length > 0 && <p>{auditEntries.length} {auditEntries.length === 1 ? 'food' : 'foods'} in your current review</p>}
          {savedAudits.length > 0 && <p>{savedAudits.length} saved {savedAudits.length === 1 ? 'review' : 'reviews'}</p>}
          {planEntries.length > 0 && (
            <button type="button" onClick={() => setActiveView('planner')}>
              Continue plan with {planEntries.length} {planEntries.length === 1 ? 'food' : 'foods'}
              <ArrowRight size={14} weight="regular" />
            </button>
          )}
        </section>
      )}
    </div>
  );
}
