'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/Header';
import { CATEGORY_LIST } from '@/lib/categories';
import styles from './page.module.css';

function AnimatedCounter({ target, duration = 2000, suffix = '' }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  if (target >= 1000) return <>{(count / 1000).toFixed(1)}K{suffix}</>;
  return <>{count}{suffix}</>;
}

export default function HomePage() {
  const topCategories = CATEGORY_LIST.slice(0, 3);

  return (
    <>
      <Header />
      <main>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={`container ${styles.heroInner}`}>
            <div className={styles.heroContent}>
              <div className={`animate-fade-in ${styles.heroBadge}`}>
                <span style={{ color: 'var(--color-accent)' }}>●</span> INTELLIGENCE WOVEN TOGETHER
              </div>
              <h1 className={`animate-fade-in delay-1 ${styles.heroTitle}`}>
                Your clothes have a problem.{' '}
                <span className={styles.gradient}>We&apos;re listening.</span>
              </h1>
              <p className={`animate-fade-in delay-2 ${styles.heroSubtitle}`}>
                Tell us what frustrates you about Indian fashion. Anonymous. Multilingual.
                Your voice drives better manufacturing.
              </p>
              <div className={`animate-fade-in delay-3 ${styles.heroCtas}`}>
                <Link href="/submit" className="btn btn-primary btn-lg">
                  Share a Problem
                </Link>
                <Link href="/feed" className="btn btn-ghost btn-lg">
                  Browse Insights
                </Link>
              </div>
            </div>

            {/* Floating Stats */}
            <div className={`animate-fade-in delay-4 ${styles.statsBar}`}>
              <div className={styles.stat}>
                <span className={styles.statNumber}><AnimatedCounter target={1866} /></span>
                <span className={styles.statLabel}>problems shared</span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <span className={styles.statNumber}><AnimatedCounter target={12400} /></span>
                <span className={styles.statLabel}>validations</span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <span className={styles.statNumber}><AnimatedCounter target={6} /></span>
                <span className={styles.statLabel}>data clusters</span>
              </div>
            </div>
          </div>
        </section>

        {/* Category Preview */}
        <section className={`section ${styles.categories}`}>
          <div className="container">
            <h2 className={`animate-fade-in ${styles.sectionTitle}`}>
              Top Problem Clusters
            </h2>
            <p className={`animate-fade-in delay-1 ${styles.sectionSubtitle}`}>
              See what Indian women are reporting the most
            </p>
            <div className={styles.categoryGrid}>
              {topCategories.map((cat, i) => (
                <Link
                  key={cat.id}
                  href={`/feed?category=${cat.id}`}
                  className={`surface-card animate-fade-in delay-${i + 2} ${styles.categoryCard}`}
                >
                  <span className={styles.categoryName}>{cat.label}</span>
                  <p className={styles.categoryDesc}>
                    {Object.values(cat.issues).slice(0, 3).join(' · ')}
                  </p>
                  <span className={styles.categoryArrow}>→</span>
                </Link>
              ))}
            </div>
            <div className={`animate-fade-in delay-4 ${styles.viewAll}`}>
              <Link href="/feed" className="btn btn-ghost">
                Explore All Clusters →
              </Link>
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section className={`section ${styles.howItWorks}`}>
          <div className="container">
            <h2 className={`animate-fade-in ${styles.sectionTitle}`}>
              How It Works
            </h2>
            <div className={styles.steps}>
              {[
                { title: 'The Input', desc: 'Type or speak your problem in any language. Hinglish? Hindi? English? All welcome.' },
                { title: 'The Convergence', desc: 'Our AI translates, categorizes, and confirms unstructured inputs into clean data.' },
                { title: 'The Validation', desc: 'Others with the same problem upvote. The loudest problems rise to the top.' },
                { title: 'The Output', desc: 'Data-driven insights go directly to B2B manufacturers who want to fix things.' },
              ].map((step, i) => (
                <div key={i} className={`surface-card animate-fade-in delay-${i + 1} ${styles.step}`}>
                  <h4 className={styles.stepTitle}>{step.title}</h4>
                  <p className={styles.stepDesc}>{step.desc}</p>
                  <span className={styles.stepNumber}>{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Trust Signals */}
        <section className={styles.trust}>
          <div className="container">
            <div className={styles.trustGrid}>
              {[
                { text: '100% Anonymous' },
                { text: '60 Second Flow' },
                { text: 'Multilingual AI' },
                { text: 'Voice Supported' },
                { text: 'Zero Login Required' },
                { text: 'Data Privacy First' },
              ].map((t, i) => (
                <div key={i} className={styles.trustItem}>
                  <span style={{ color: 'var(--color-accent)' }}>+</span>
                  <span>{t.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Footer */}
        <section className={`section ${styles.ctaSection}`}>
          <div className="container" style={{ textAlign: 'center' }}>
            <h2 className={styles.ctaTitle}>
              Ready to make your voice heard?
            </h2>
            <p className={styles.ctaSubtitle}>
              Every signal you share brings Indian fashion one step closer to perfection.
            </p>
            <Link href="/submit" className="btn btn-primary btn-lg" style={{ marginTop: '2rem' }}>
              Share Your Problem Now
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className={styles.footer}>
          <div className="container">
            <div className={styles.footerInner}>
              <span className={styles.footerLogo}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="24" height="24" rx="6" fill="var(--text-primary)" />
                  <path d="M8 7h4.5c2 0 3.5 1.5 3.5 3.5S14.5 14 12.5 14H8V7z" stroke="var(--bg-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M8 14v4" stroke="var(--bg-primary)" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Prolve
              </span>
              <span className={styles.footerText}>Problems are products waiting to be born.</span>
              <div className={styles.footerLinks}>
                <Link href="/dashboard">Dashboard</Link>
                <Link href="/admin">Admin</Link>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
