'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { CATEGORIES, CATEGORY_LIST, SEVERITY_LEVELS } from '@/lib/categories';
import { timeAgo } from '@/lib/utils';
import styles from './page.module.css';

const ADMIN_PASSWORD = 'prolve_admin'; // Simple hardcoded password for MVP

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (!isAuthenticated) return;
    async function load() {
      try {
        const res = await fetch('/api/problems?limit=200&sort=votes');
        const data = await res.json();
        setProblems(data.problems || []);
      } catch (err) { console.error(err); }
      setLoading(false);
    }
    load();
  }, []);

  function getPriorityScore(p) {
    const severityWeight = SEVERITY_LEVELS[p.severity]?.weight || 1;
    return p.vote_count * severityWeight;
  }

  let filtered = [...problems];
  if (filter !== 'all') filtered = filtered.filter(p => p.category === filter);
  if (statusFilter !== 'all') filtered = filtered.filter(p => p.status === statusFilter);
  filtered.sort((a, b) => getPriorityScore(b) - getPriorityScore(a));

  // Summary stats
  const totalProblems = problems.length;
  const totalVotes = problems.reduce((s, p) => s + p.vote_count, 0);
  const highSeverity = problems.filter(p => p.severity === 'high').length;
  const avgConfidence = problems.length ? (problems.reduce((s, p) => s + (p.confidence || 0), 0) / problems.length * 100).toFixed(0) : 0;

  // Category distribution for pie-like display
  const catDist = {};
  problems.forEach(p => { catDist[p.category] = (catDist[p.category] || 0) + 1; });

  async function updateStatus(id, status) {
    // Optimistic UI update
    setProblems(prev => prev.map(p => p.id === id ? { ...p, status } : p));
    
    try {
      await fetch(`/api/problems/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    } catch (err) {
      console.error('Failed to update status', err);
      // Revert on failure (could add a toast notification here)
    }
  }

  function exportCSV() {
    const headers = ['Title', 'Category', 'Issue Type', 'Severity', 'Votes', 'Priority Score', 'Status', 'Language', 'Original Text', 'Translated Text', 'Confidence', 'Date'];
    const rows = filtered.map(p => [
      p.suggested_title, CATEGORIES[p.category]?.label, p.issue_type, p.severity,
      p.vote_count, getPriorityScore(p), p.status, p.detected_language,
      `"${(p.original_text || '').replace(/"/g, '""')}"`, `"${(p.translated_text || '').replace(/"/g, '""')}"`,
      p.confidence, new Date(p.created_at).toLocaleDateString()
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `prolve-data-${new Date().toISOString().split('T')[0]}.csv`;
    a.click(); URL.revokeObjectURL(url);
  }

  function handleLogin(e) {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
    } else {
      alert('Incorrect password');
      setPasswordInput('');
    }
  }

  if (!isAuthenticated) {
    return (
      <>
        <Header />
        <main className={styles.page} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
          <div className="surface-card" style={{ maxWidth: 400, width: '100%', padding: '2rem', textAlign: 'center' }}>
            <h2 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Admin Access</h2>
            <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Enter password to view manufacturing intelligence.</p>
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input
                type="password"
                className="input"
                placeholder="Password..."
                value={passwordInput}
                onChange={e => setPasswordInput(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Access Dashboard</button>
            </form>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className="container">
          <div className={styles.adminHeader}>
            <div>
              <h1 className={styles.title}>🏭 Manufacturing Intelligence</h1>
              <p className={styles.subtitle}>Admin dashboard — Aggregated manufacturing signals from user problems</p>
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <button 
                className="btn btn-ghost btn-sm" 
                onClick={async () => {
                  if (confirm('Are you sure you want to delete ALL problem data? This action cannot be undone.')) {
                    setLoading(true);
                    try {
                      const res = await fetch('/api/admin/clear', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ password: ADMIN_PASSWORD })
                      });
                      if (res.ok) {
                        alert('Data cleared successfully');
                        setProblems([]);
                      } else {
                        const err = await res.json();
                        alert('Error clearing data: ' + err.error);
                      }
                    } catch (err) {
                      alert('Error: ' + err.message);
                    }
                    setLoading(false);
                  }
                }}
                style={{ color: 'var(--text-error, #f87171)' }}
              >
                🗑️ Clear Data
              </button>
              <button className="btn btn-ghost btn-sm" onClick={exportCSV}>📥 Export CSV</button>
            </div>
          </div>

          {/* Summary Stats */}
          <div className={styles.statsRow}>
            <div className={`surface-card ${styles.statCard}`}>
              <span className={styles.statEmoji}>📋</span>
              <span className={styles.statNumber}>{totalProblems}</span>
              <span className={styles.statLabel}>Total Problems</span>
            </div>
            <div className={`surface-card ${styles.statCard}`}>
              <span className={styles.statEmoji}>👍</span>
              <span className={styles.statNumber}>{totalVotes.toLocaleString()}</span>
              <span className={styles.statLabel}>Total Votes</span>
            </div>
            <div className={`surface-card ${styles.statCard}`}>
              <span className={styles.statEmoji}>🔴</span>
              <span className={styles.statNumber}>{highSeverity}</span>
              <span className={styles.statLabel}>High Severity</span>
            </div>
            <div className={`surface-card ${styles.statCard}`}>
              <span className={styles.statEmoji}>🤖</span>
              <span className={styles.statNumber}>{avgConfidence}%</span>
              <span className={styles.statLabel}>AI Confidence</span>
            </div>
          </div>

          {/* Category Distribution */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Category Distribution</h2>
            <div className={styles.distGrid}>
              {CATEGORY_LIST.map(cat => {
                const count = catDist[cat.id] || 0;
                const pct = totalProblems ? Math.round((count / totalProblems) * 100) : 0;
                return (
                  <div key={cat.id} className={`surface-card ${styles.distCard}`} style={{ borderColor: count > 0 ? cat.color + '40' : undefined }}>
                    <span className={styles.distEmoji}>{cat.emoji}</span>
                    <span className={styles.distName}>{cat.label}</span>
                    <span className={styles.distPct} style={{ color: cat.color }}>{pct}%</span>
                    <span className={styles.distCount}>{count} problems</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Filters */}
          <div className={styles.filters}>
            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Category:</span>
              <select className={styles.filterSelect} value={filter} onChange={e => setFilter(e.target.value)}>
                <option value="all">All Categories</option>
                {CATEGORY_LIST.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
              </select>
            </div>
            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Status:</span>
              <select className={styles.filterSelect} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="all">All</option>
                <option value="open">Open</option>
                <option value="noted">Noted</option>
                <option value="in_progress">In Progress</option>
                <option value="solved">Solved</option>
              </select>
            </div>
            <span className={styles.filterCount}>{filtered.length} results</span>
          </div>

          {/* Priority Table */}
          {loading ? (
            <div className={styles.loadingState}>{[1,2,3].map(i => <div key={i} className="shimmer" style={{ height: 60, borderRadius: 12 }} />)}</div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Priority</th>
                    <th>Problem</th>
                    <th>Category</th>
                    <th>Severity</th>
                    <th>Votes</th>
                    <th>Lang</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, i) => {
                    const cat = CATEGORIES[p.category];
                    const score = getPriorityScore(p);
                    return (
                      <tr key={p.id} className={styles.tableRow}>
                        <td><span className={styles.priority}>#{i + 1}</span><span className={styles.priorityScore}>{score}</span></td>
                        <td className={styles.problemCell}>
                          <span className={styles.problemTitle}>{p.suggested_title || p.translated_text}</span>
                          <span className={styles.problemIssue}>{cat?.issues[p.issue_type] || p.issue_type}</span>
                        </td>
                        <td><span className="badge badge-primary">{cat?.emoji} {cat?.label}</span></td>
                        <td><span className={`badge ${p.severity === 'high' ? 'badge-accent' : p.severity === 'medium' ? 'badge-success' : ''}`}>{p.severity}</span></td>
                        <td className={styles.votesCell}>▲ {p.vote_count}</td>
                        <td><span className={styles.langBadge}>{p.detected_language}</span></td>
                        <td>
                          <select className={styles.statusSelect} value={p.status} onChange={e => updateStatus(p.id, e.target.value)}>
                            <option value="open">Open</option>
                            <option value="noted">Noted</option>
                            <option value="in_progress">In Progress</option>
                            <option value="solved">Solved</option>
                          </select>
                        </td>
                        <td className={styles.dateCell}>{timeAgo(p.created_at)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
