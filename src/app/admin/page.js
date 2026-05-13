'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { CATEGORIES, CATEGORY_LIST, SEVERITY_LEVELS } from '@/lib/categories';
import { timeAgo, formatNumber } from '@/lib/utils';
import styles from './page.module.css';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { 
  LogOut, 
  Download, 
  Trash2, 
  BarChart3, 
  MessageSquare, 
  AlertTriangle, 
  Activity,
  Layers,
  Search,
  Filter,
  CheckCircle2,
  Clock
} from 'lucide-react';

export default function AdminPage() {
  const [problems, setProblems] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('problems');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const supabase = createClient();
  const router = useRouter();

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (!error) {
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
  if (categoryFilter !== 'all') filtered = filtered.filter(p => p.category === categoryFilter);
  if (statusFilter !== 'all') filtered = filtered.filter(p => p.status === statusFilter);
  filtered.sort((a, b) => getPriorityScore(b) - getPriorityScore(a));

  const totalProblems = problems.length;
  const totalVotes = problems.reduce((s, p) => s + p.vote_count, 0);
  const highSeverity = problems.filter(p => p.severity === 'high').length;
  const avgConfidence = problems.length ? (problems.reduce((s, p) => s + (p.confidence || 0), 0) / problems.length * 100).toFixed(0) : 0;

  const catDist = {};
  problems.forEach(p => { catDist[p.category] = (catDist[p.category] || 0) + 1; });

  async function updateStatus(id, status) {
    setProblems(prev => prev.map(p => p.id === id ? { ...p, status } : p));
    try {
      await fetch(`/api/problems/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    } catch (err) { console.error(err); }
  }

  function exportCSV() {
    const headers = ['Title', 'Category', 'Severity', 'Votes', 'Status', 'Source', 'Date'];
    const rows = filtered.map(p => [
      p.suggested_title, p.category, p.severity, p.vote_count, p.status, p.major_outfit_source || 'Unknown', p.created_at
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `prolve-admin-export.csv`;
    a.click();
  }

  return (
    <div className="dark">
      <div className={styles.adminContainer}>
        <Header />
        
        <main className={styles.mainContent}>
          <div className="container">
            {/* Page Header */}
            <header className={styles.pageHeader}>
              <div className={styles.headerTitle}>
                <span className={styles.kicker}>Admin Dashboard</span>
                <h1>Manufacturing Intelligence</h1>
                <p>Real-time demand clusters and user quality signals.</p>
              </div>
              <div className={styles.headerActions}>
                <button onClick={exportCSV} className={styles.secondaryBtn}>
                  <Download size={18} />
                  <span>Export</span>
                </button>
                <button onClick={handleLogout} className={styles.primaryBtn}>
                  <LogOut size={18} />
                  <span>Sign Out</span>
                </button>
              </div>
            </header>

            {/* Stats Overview */}
            <section className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statIcon}><Layers size={24} /></div>
                <div className={styles.statInfo}>
                  <span className={styles.statValue}>{totalProblems}</span>
                  <span className={styles.statLabel}>Total Signals</span>
                </div>
                <div className={styles.statMeta}>+12% vs last week</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ color: '#10B981' }}><Activity size={24} /></div>
                <div className={styles.statInfo}>
                  <span className={styles.statValue}>{formatNumber(totalVotes)}</span>
                  <span className={styles.statLabel}>Community Votes</span>
                </div>
                <div className={styles.statMeta}>High Engagement</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ color: '#F59E0B' }}><AlertTriangle size={24} /></div>
                <div className={styles.statInfo}>
                  <span className={styles.statValue}>{highSeverity}</span>
                  <span className={styles.statLabel}>Critical Issues</span>
                </div>
                <div className={styles.statMeta}>Needs Attention</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ color: '#3B82F6' }}><CheckCircle2 size={24} /></div>
                <div className={styles.statInfo}>
                  <span className={styles.statValue}>{avgConfidence}%</span>
                  <span className={styles.statLabel}>AI Confidence</span>
                </div>
                <div className={styles.statMeta}>Neural Analysis</div>
              </div>
            </section>

            {/* View Selection */}
            <nav className={styles.viewNav}>
              <button 
                className={activeTab === 'problems' ? styles.activeTab : ''} 
                onClick={() => setActiveTab('problems')}
              >
                <BarChart3 size={18} />
                <span>Signal Explorer</span>
              </button>
              <button 
                className={activeTab === 'feedback' ? styles.activeTab : ''} 
                onClick={() => setActiveTab('feedback')}
              >
                <MessageSquare size={18} />
                <span>User Feedback</span>
              </button>
            </nav>

            {activeTab === 'problems' ? (
              <div className={styles.explorerView}>
                {/* Control Bar */}
                <div className={styles.controlBar}>
                  <div className={styles.searchBox}>
                    <Search size={18} />
                    <input type="text" placeholder="Search signals..." />
                  </div>
                  <div className={styles.filterGroup}>
                    <div className={styles.selectWrapper}>
                      <Filter size={16} />
                      <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                        <option value="all">All Categories</option>
                        {CATEGORY_LIST.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                      </select>
                    </div>
                    <div className={styles.selectWrapper}>
                      <Activity size={16} />
                      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                        <option value="all">All Status</option>
                        <option value="open">Open</option>
                        <option value="noted">Noted</option>
                        <option value="solved">Solved</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Signals Table */}
                <div className={styles.tableCard}>
                  <table className={styles.adminTable}>
                    <thead>
                      <tr>
                        <th>Intelligence Signal</th>
                        <th>Category</th>
                        <th>Priority</th>
                        <th>Impact</th>
                        <th>Source</th>
                        <th>Status</th>
                        <th>Detected</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map(p => (
                        <tr key={p.id}>
                          <td className={styles.signalCell}>
                            <div className={styles.signalTitle}>{p.suggested_title}</div>
                            <div className={styles.signalSnippet}>{p.original_text}</div>
                          </td>
                          <td>
                            <span className={styles.categoryBadge} style={{ '--cat-color': CATEGORIES[p.category]?.color }}>
                              {CATEGORIES[p.category]?.label}
                            </span>
                          </td>
                          <td>
                            <div className={styles.priorityIndicator}>
                              <span className={styles[`prio_${p.severity}`]}>{p.severity}</span>
                            </div>
                          </td>
                          <td className={styles.voteCount}>
                            {p.vote_count} <span className={styles.unit}>votes</span>
                          </td>
                          <td className={styles.sourceCell}>
                            {p.major_outfit_source || <span className={styles.muted}>Unknown</span>}
                          </td>
                          <td>
                            <select 
                              value={p.status} 
                              className={styles.statusDropdown}
                              onChange={(e) => updateStatus(p.id, e.target.value)}
                            >
                              <option value="open">Open</option>
                              <option value="noted">Noted</option>
                              <option value="in_progress">In Progress</option>
                              <option value="solved">Solved</option>
                            </select>
                          </td>
                          <td className={styles.timeCell}>
                            <Clock size={14} />
                            {timeAgo(p.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className={styles.feedbackView}>
                <div className={styles.tableCard}>
                  <table className={styles.adminTable}>
                    <thead>
                      <tr>
                        <th>User Message</th>
                        <th>Type</th>
                        <th>Location</th>
                        <th>Context</th>
                        <th>Timeline</th>
                      </tr>
                    </thead>
                    <tbody>
                      {feedback.map(f => (
                        <tr key={f.id}>
                          <td className={styles.feedbackMsg}>{f.message}</td>
                          <td><span className={styles.typeBadge}>{f.type}</span></td>
                          <td>{f.purchase_location || 'Global'}</td>
                          <td className={styles.pageContext}>{f.page}</td>
                          <td className={styles.timeCell}>{timeAgo(f.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
