'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CATEGORY_LIST, CATEGORIES } from '@/lib/categories';
import { timeAgo, formatNumber, getVoterCookie } from '@/lib/utils';
import styles from './page.module.css';

function ProblemCard({ problem, onVote, votedIds }) {
  const cat = CATEGORIES[problem.category];
  const hasVoted = votedIds.has(problem.id);

  return (
    <div className={`surface-card ${styles.card}`}>
      <button
        className={`${styles.voteBtn} ${hasVoted ? styles.voted : ''}`}
        onClick={() => !hasVoted && onVote(problem.id)}
        disabled={hasVoted}
        aria-label={`Upvote: ${problem.vote_count} votes`}
        aria-pressed={hasVoted}
      >
        <span className={styles.voteArrow}>▲</span>
        <span className={styles.voteCount}>{formatNumber(problem.vote_count)}</span>
      </button>
      <div className={styles.cardBody}>
        <h3 className={styles.cardTitle}>{problem.suggested_title || problem.translated_text}</h3>
        {problem.translated_text !== problem.original_text && (
          <p className={styles.cardOriginal}>"{problem.original_text}"</p>
        )}
        <p className={styles.cardTranslated}>{problem.translated_text}</p>
        <div className={styles.cardMeta}>
          <span className="badge badge-primary"><span style={{ color: cat?.color }}>{cat?.marker}</span> {cat?.label}</span>
          {problem.issue_type && cat?.issues[problem.issue_type] && (
            <span className="badge">{cat.issues[problem.issue_type]}</span>
          )}
          {problem.detected_language && problem.detected_language !== 'english' && (
            <span className="badge badge-accent">{problem.detected_language}</span>
          )}
          <span className={styles.cardTime}>{timeAgo(problem.created_at)}</span>
        </div>
      </div>
    </div>
  );
}

function FeedContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState('votes');
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [votedIds, setVotedIds] = useState(new Set());

  useEffect(() => {
    fetchProblems();
  }, [category, sort]);

  async function fetchProblems() {
    setLoading(true);
    try {
      const res = await fetch(`/api/problems?category=${category}&sort=${sort}`);
      const data = await res.json();
      setProblems(data.problems || []);
    } catch (err) {
      console.error('Failed to fetch problems:', err);
    }
    setLoading(false);
  }

  async function handleVote(problemId) {
    const cookie = getVoterCookie();
    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId, voterCookie: cookie })
      });
      if (res.ok) {
        setVotedIds(prev => new Set([...prev, problemId]));
        setProblems(prev => prev.map(p =>
          p.id === problemId ? { ...p, vote_count: p.vote_count + 1 } : p
        ));
      }
    } catch (err) {
      console.error('Vote failed:', err);
    }
  }

  return (
    <div className="container">
      <div className={styles.header}>
        <h1 className={styles.title}>Signal Feed</h1>
        <p className={styles.subtitle}>Live stream of apparel signals. Validate the issues you face to prioritize them.</p>
      </div>

      <div className={styles.filters}>
        <div className={styles.categoryFilters} role="group" aria-label="Filter signals by category">
          <button 
            type="button" 
            aria-pressed={category === 'all'} 
            className={`chip ${category === 'all' ? 'active' : ''}`} 
            onClick={() => setCategory('all')}
          >
            All Signals
          </button>
          {CATEGORY_LIST.map(cat => (
            <button 
              key={cat.id} 
              type="button" 
              aria-pressed={category === cat.id} 
              className={`chip ${category === cat.id ? 'active' : ''}`} 
              onClick={() => setCategory(cat.id)}
            >
              <span style={{ color: cat.color }}>{cat.marker}</span> {cat.label}
            </button>
          ))}
        </div>
        <div className={styles.sortBtns} role="group" aria-label="Sort signals">
          <button 
            type="button" 
            aria-pressed={sort === 'votes'} 
            className={`chip ${sort === 'votes' ? 'active' : ''}`} 
            onClick={() => setSort('votes')}
          >
            Highest Validated
          </button>
          <button 
            type="button" 
            aria-pressed={sort === 'newest'} 
            className={`chip ${sort === 'newest' ? 'active' : ''}`} 
            onClick={() => setSort('newest')}
          >
            Most Recent
          </button>
        </div>
      </div>

      {loading ? (
        <div className={styles.loadingGrid}>
          {[1,2,3,4].map(i => <div key={i} className={`shimmer ${styles.skeleton}`} />)}
        </div>
      ) : problems.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>○</span>
          <h3>No signals found</h3>
          <p>Be the first to report an issue in this cluster.</p>
        </div>
      ) : (
        <div className={styles.feed}>
          {problems.map(p => (
            <ProblemCard key={p.id} problem={p} onVote={handleVote} votedIds={votedIds} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function FeedPage() {
  return (
    <main className={styles.page}>
      <Suspense fallback={
        <div className="container">
          <div className={styles.loadingGrid}>
            {[1,2,3,4].map(i => <div key={i} className={`shimmer ${styles.skeleton}`} />)}
          </div>
        </div>
      }>
        <FeedContent />
      </Suspense>
    </main>
  );
}
