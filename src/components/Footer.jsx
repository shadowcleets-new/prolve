'use client';
import styles from './Footer.module.css';

export default function Footer() {
  const openSupportWidget = () => {
    // Programmatically click the support FAB if it exists
    const fab = document.querySelector('#support-widget-root button');
    if (fab) fab.click();
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.logoText}>Prolve</span>
          <p className={styles.tagline}>Validating apparel problems to drive better manufacturing.</p>
        </div>
        
        <div className={styles.support}>
          <h4 className={styles.supportTitle}>Have a suggestion or issue?</h4>
          <p className={styles.supportText}>
            We're listening. Whether it's feedback about the platform, a bug report, or a feature request, we want to hear from you.
          </p>
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${styles.supportBtn}`}
            onClick={openSupportWidget}
          >
            Contact Support
          </button>
        </div>
      </div>
    </footer>
  );
}
