'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { CATEGORIES, CATEGORY_LIST, SEVERITY_LEVELS } from '@/lib/categories';
import { timeAgo, formatNumber } from '@/lib/utils';
import styles from './page.module.css';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const [problems, setProblems] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('problems'); // 'problems' | 'feedback'
  const [filter, setFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const supabase = createClient();
  const router = useRouter();

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Error logging out:', error.message);
    } else {
      router.push('/admin/login');
      router.refresh();
    }
  }

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        if (activeTab === 'problems') {
          const res = await fetch('/api/problems?limit=200&sort=votes');
          const data = await res.json();
          setProblems(data.problems || []);
        } else {
          const res = await fetch('/api/admin/feedback');
          const data = await res.json();
          setFeedback(data.feedback || []);
        }
      } catch (err) { console.error(err); }
      setLoading(false);
    }
    load();
  }, [activeTab]);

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

  async function handleClearData() {
    if (!confirm('Are you sure you want to delete ALL problem data? This action cannot be undone.')) return;
    
    setLoading(true);
    try {
      const res = await fetch('/api/admin/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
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

  return (
    <div className="dark">
      <Header />
      <main className={styles.page}>
        <div className="container">
          <div className={styles.adminHeader}>
            <div>
              <h1 className={styles.title}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.titleIcon}>
                  <path d="M2 20h20"/><path d="M5 20V8l7-4 7 4v12"/><path d="M9 20v-4h6v4"/>
                </svg>
                Manufacturing Intelligence
              </h1>
              <p className={styles.subtitle}>Aggregated manufacturing signals from user problems and apparel feedback.</p>
            </div>
            <div className={styles.headerActions}>
              <button 
                className="btn btn-ghost btn-sm" 
                onClick={handleClearData}
                style={{ color: '#f87171', borderColor: 'rgba(248, 113, 113, 0.2)' }}
              >
                Clear Data
              </button>
              <button className="btn btn-ghost btn-sm" onClick={exportCSV}>Export CSV</button>
              <button 
                className="btn btn-primary btn-sm" 
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>

          {/* Summary Stats */}
          <div className={styles.statsRow}>
            <div className={styles.statCard}>
              <div className={styles.statIconWrap}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <span className={styles.statNumber}>{totalProblems}</span>
              <span className={styles.statLabel}>Total Problems</span>
              <div className={styles.statTrend} style={{ color: 'var(--text-secondary)' }}>
                Active Reports
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIconWrap}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>
                </svg>
              </div>
              <span className={styles.statNumber}>{formatNumber(totalVotes)}</span>
              <span className={styles.statLabel}>Total Votes</span>
              <div className={styles.statTrend} style={{ color: 'var(--color-success)' }}>
                Community Intent
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIconWrap}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
              </div>
              <span className={styles.statNumber}>{highSeverity}</span>
              <span className={styles.statLabel}>High Severity</span>
              <div className={styles.statTrend} style={{ color: 'var(--color-warning)' }}>
                Requires Attention
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIconWrap}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/>
                </svg>
              </div>
              <span className={styles.statNumber}>{avgConfidence}%</span>
              <span className={styles.statLabel}>AI Confidence</span>
              <div className={styles.statTrend} style={{ color: 'var(--color-accent)' }}>
                High Precision
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className={styles.tabs}>
            <button 
              className={`${styles.tab} ${activeTab === 'problems' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('problems')}
            >
              📊 Signal Explorer
            </button>
            <button 
              className={`${styles.tab} ${activeTab === 'feedback' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('feedback')}
            >
              💬 User Feedback
            </button>
          </div>

          {activeTab === 'problems' ? (
            <>
              {/* Category Distribution */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Demand Cluster Distribution</h2>
            <div className={styles.distGrid}>
              {CATEGORY_LIST.map(cat => {
                const count = catDist[cat.id] || 0;
                const pct = totalProblems ? Math.round((count / totalProblems) * 100) : 0;
                return (
                  <div key={cat.id} className={styles.distCard} style={{ borderColor: count > 0 ? cat.color + '40' : undefined }}>
                    <span className={styles.distEmoji}>{cat.emoji}</span>
                    <span className={styles.distName}>{cat.label}</span>
                    <span className={styles.distPct} style={{ color: cat.color }}>{pct}%</span>
                    <span className={styles.distCount}>{count} reports</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Filters */}
          <div className={styles.filters}>
            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Filter by Category:</span>
              <select className={styles.filterSelect} value={filter} onChange={e => setFilter(e.target.value)}>
                <option value="all">All Categories</option>
                {CATEGORY_LIST.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
              </select>
            </div>
            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Status:</span>
              <select className={styles.filterSelect} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="all">All Signals</option>
                <option value="open">Open</option>
                <option value="noted">Noted</option>
                <option value="in_progress">In Progress</option>
                <option value="solved">Solved</option>
              </select>
            </div>
            <span className={styles.filterCount}>Found {filtered.length} priority signals</span>
          </div>

          {/* Priority Table */}
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Signal Intelligence</th>
                  <th>Category</th>
                  <th>Severity</th>
                  <th>Source</th>
                  <th>Votes</th>
                  <th>Action</th>
                  <th>Timeline</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} className={styles.tableRow}>
                    <td>
                      <div className={styles.titleCell}>
                        <span className={styles.problemTitle}>{p.suggested_title}</span>
                        <span className={styles.originalSnippet}>{p.original_text}</span>
                      </div>
                    </td>
                    <td>
                      <span className="badge" style={{ background: CATEGORY_LIST.find(c => c.id === p.category)?.color + '10', color: CATEGORY_LIST.find(c => c.id === p.category)?.color, borderColor: CATEGORY_LIST.find(c => c.id === p.category)?.color + '20' }}>
                        {CATEGORY_LIST.find(c => c.id === p.category)?.marker} {CATEGORY_LIST.find(c => c.id === p.category)?.label}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${styles[`severity_${p.severity}`]}`}>
                        {p.severity}
                      </span>
                    </td>
                    <td>{p.purchase_location || <span style={{ color: 'var(--text-tertiary)' }}>Unknown</span>}</td>
                    <td className={styles.voteCell}>{p.vote_count}</td>
                    <td>
                      <select 
                        className={styles.statusSelect}
                        value={p.status}
                        onChange={(e) => updateStatus(p.id, e.target.value)}
                      >
                        <option value="open">Open</option>
                        <option value="noted">Noted</option>
                        <option value="in_progress">In Progress</option>
                        <option value="solved">Solved</option>
                      </select>
                    </td>
                    <td className={styles.dateCell}>{timeAgo(p.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          {/* Feedback View */}
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Classification</th>
                  <th>Context Message</th>
                  <th>Location</th>
                  <th>Context Page</th>
                  <th>Evidence</th>
                  <th>Timeline</th>
                </tr>
              </thead>
              <tbody>
                {feedback.map(f => (
                  <tr key={f.id} className={styles.tableRow}>
                    <td>
                      <span className="badge" style={{ 
                        background: f.type === 'bug' ? 'rgba(239, 68, 68, 0.1)' : f.type === 'suggestion' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                        color: f.type === 'bug' ? '#EF4444' : f.type === 'suggestion' ? '#F59E0B' : '#3B82F6',
                        borderColor: f.type === 'bug' ? 'rgba(239, 68, 68, 0.2)' : f.type === 'suggestion' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)'
                      }}>
                        {f.type}
                      </span>
                    </td>
                    <td style={{ maxWidth: 300 }}>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{f.message}</div>
                    </td>
                    <td>{f.purchase_location || <span style={{ color: 'var(--text-tertiary)' }}>N/A</span>}</td>
                    <td className={styles.dateCell}>{f.page}</td>
                    <td>
                      {f.screenshot ? (
                        <img src={f.screenshot} className={styles.feedbackImg} alt="Feedback" />
                      ) : (
                        <span style={{ color: 'var(--text-tertiary)' }}>No evidence</span>
                      )}
                    </td>
                    <td className={styles.dateCell}>{timeAgo(f.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
        </div>
      </main>
    </div>
  );
}
