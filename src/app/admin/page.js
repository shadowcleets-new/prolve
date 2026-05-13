'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { CATEGORIES, CATEGORY_LIST, SEVERITY_LEVELS } from '@/lib/categories';
import { timeAgo } from '@/lib/utils';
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
                onClick={handleClearData}
                style={{ color: 'var(--text-error, #f87171)' }}
              >
                🗑️ Clear Data
              </button>
              <button className="btn btn-ghost btn-sm" onClick={exportCSV}>📥 Export CSV</button>
              <button 
                className="btn btn-ghost btn-sm" 
                onClick={handleLogout}
                style={{ color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                Logout 🚪
              </button>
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

          {/* Tabs */}
          <div className={styles.tabs}>
            <button 
              className={`${styles.tab} ${activeTab === 'problems' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('problems')}
            >
              📊 Problems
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
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Signal Title</th>
                  <th>Category</th>
                  <th>Severity</th>
                  <th>Source</th>
                  <th>Votes</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} className={styles.tableRow}>
                    <td>
                      <div className={styles.titleCell}>
                        <span className={styles.problemTitle}>{p.suggested_title}</span>
                        <span className={styles.originalSnippet}>{p.original_text.substring(0, 60)}...</span>
                      </div>
                    </td>
                    <td>
                      <span className="badge">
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
                  <th>Type</th>
                  <th>Message</th>
                  <th>Source</th>
                  <th>Page</th>
                  <th>Screenshot</th>
                  <th>Date</th>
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
                    <td style={{ maxWidth: 300 }}>{f.message}</td>
                    <td>{f.purchase_location || <span style={{ color: 'var(--text-tertiary)' }}>N/A</span>}</td>
                    <td className={styles.dateCell}>{f.page}</td>
                    <td>
                      {f.screenshot ? (
                        <img src={f.screenshot} className={styles.feedbackImg} alt="Feedback" />
                      ) : (
                        <span style={{ color: 'var(--text-tertiary)' }}>None</span>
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
    </>
  );
}
