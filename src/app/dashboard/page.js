'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { CATEGORY_LIST } from '@/lib/categories';
import styles from './page.module.css';

export default function DashboardPage() {
  const [breakdown, setBreakdown] = useState({});
  const [stats, setStats] = useState({ totalProblems: 0, totalVotes: 0, categories: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/problems?limit=200');
        const data = await res.json();
        const problems = data.problems || [];

        // Build breakdown
        const bd = {};
        let totalVotes = 0;
        problems.forEach(p => {
          if (!bd[p.category]) bd[p.category] = { count: 0, votes: 0, issues: {}, topProblem: null };
          bd[p.category].count++;
          bd[p.category].votes += p.vote_count;
          totalVotes += p.vote_count;
          bd[p.category].issues[p.issue_type] = (bd[p.category].issues[p.issue_type] || 0) + 1;
          if (!bd[p.category].topProblem || p.vote_count > bd[p.category].topProblem.vote_count) {
            bd[p.category].topProblem = p;
          }
        });

        setBreakdown(bd);
        setStats({ totalProblems: problems.length, totalVotes, categories: Object.keys(bd).length });
      } catch (err) { console.error(err); }
      setLoading(false);
    }
    load();
  }, []);

  const maxCount = Math.max(...Object.values(breakdown).map(b => b.count), 1);
  const maxVotes = Math.max(...Object.values(breakdown).map(b => b.votes), 1);

  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className="container">
          <h1 className={styles.title}>Data Intelligence</h1>
          <p className={styles.subtitle}>Live overview of reported apparel signals across India</p>

          {/* Stats Row */}
          <div className={styles.statsRow}>
            <div className={`surface-card ${styles.statCard}`}>
              <span className={styles.statNumber}>{stats.totalProblems}</span>
              <span className={styles.statLabel}>Signals Captured</span>
            </div>
            <div className={`surface-card ${styles.statCard}`}>
              <span className={styles.statNumber}>{stats.totalVotes.toLocaleString()}</span>
              <span className={styles.statLabel}>Total Validations</span>
            </div>
            <div className={`surface-card ${styles.statCard}`}>
              <span className={styles.statNumber}>{stats.categories}</span>
              <span className={styles.statLabel}>Active Clusters</span>
            </div>
          </div>

          {loading ? (
            <div className={styles.loadingState}>
              {[1,2,3].map(i => <div key={i} className="shimmer" style={{ height: 80, borderRadius: 12 }} />)}
            </div>
          ) : (
            <>
              {/* Category Heatmap */}
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Signal Density — Reports by Category</h2>
                <div className={styles.heatmap}>
                  {CATEGORY_LIST.map(cat => {
                    const data = breakdown[cat.id];
                    if (!data) return null;
                    const pct = (data.count / maxCount) * 100;
                    return (
                      <div key={cat.id} className={styles.heatRow}>
                        <div className={styles.heatLabel}>
                          <span style={{ color: cat.color }}>{cat.marker}</span>
                          <span className={styles.heatCatName}>{cat.label}</span>
                          <span className={styles.heatCount}>{data.count}</span>
                        </div>
                        <div className={styles.heatBarTrack}>
                          <div className={styles.heatBar} style={{ width: `${pct}%`, background: cat.color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Votes Distribution */}
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Validation Intensity — Votes by Category</h2>
                <div className={styles.heatmap}>
                  {CATEGORY_LIST.map(cat => {
                    const data = breakdown[cat.id];
                    if (!data) return null;
                    const pct = (data.votes / maxVotes) * 100;
                    return (
                      <div key={cat.id} className={styles.heatRow}>
                        <div className={styles.heatLabel}>
                          <span style={{ color: cat.color }}>{cat.marker}</span>
                          <span className={styles.heatCatName}>{cat.label}</span>
                          <span className={styles.heatCount}>{data.votes.toLocaleString()}</span>
                        </div>
                        <div className={styles.heatBarTrack}>
                          <div className={styles.heatBar} style={{ width: `${pct}%`, background: cat.color, opacity: 0.8 }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Top Problem per Category */}
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>High-Signal Issues Per Category</h2>
                <div className={styles.topGrid}>
                  {CATEGORY_LIST.map(cat => {
                    const data = breakdown[cat.id];
                    if (!data?.topProblem) return null;
                    const p = data.topProblem;
                    return (
                      <div key={cat.id} className={`surface-card ${styles.topCard}`}>
                        <div className={styles.topCatHeader}>
                          <span><span style={{ color: cat.color }}>{cat.marker}</span> {cat.label}</span>
                          <span className="badge badge-primary">▲ {p.vote_count}</span>
                        </div>
                        <h4 className={styles.topProblemTitle}>{p.suggested_title || p.translated_text}</h4>
                        <p className={styles.topProblemDesc}>{p.translated_text}</p>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </>
  );
}
