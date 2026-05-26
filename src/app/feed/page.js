'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CATEGORY_LIST, CATEGORIES, SEVERITY_LEVELS } from '@/lib/categories';
import { timeAgo, formatNumber, getVoterCookie } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { 
  ArrowUp, 
  MapPin, 
  ShoppingBag, 
  AlertCircle, 
  Clock,
  Check,
  Plus
} from 'lucide-react';

function FeedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialSort = searchParams.get('sort') || 'votes';
  
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [votedIds, setVotedIds] = useState(new Set());
  const [error, setError] = useState(null);

  // Load persisted votes from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('prolve_voted_ids');
      if (stored) {
        setVotedIds(new Set(JSON.parse(stored)));
      }
    } catch { /* ignore parse errors */ }
  }, []);

  // Keep URL parameters in sync
  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (sort !== 'votes') params.set('sort', sort);
    
    const queryString = params.toString();
    const targetUrl = queryString ? `/feed?${queryString}` : '/feed';
    router.replace(targetUrl, { scroll: false });
    
    fetchProblems();
  }, [category, sort]);

  async function fetchProblems() {
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10-second timeout

    try {
      const res = await fetch(`/api/problems?category=${category}&sort=${sort}`, {
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`Failed to load feed (HTTP ${res.status})`);
      }

      const data = await res.json();
      setProblems(data.problems || []);
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        setError('The request timed out. Please check your connection and try again.');
      } else {
        setError(err.message || 'Something went wrong while loading the feed.');
      }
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
        setVotedIds(prev => {
          const next = new Set([...prev, problemId]);
          try { localStorage.setItem('prolve_voted_ids', JSON.stringify([...next])); } catch { }
          return next;
        });
        setProblems(prev => prev.map(p =>
          p.id === problemId ? { ...p, vote_count: p.vote_count + 1 } : p
        ));
      }
    } catch (err) {
      console.error('Vote failed:', err);
    }
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': "Shared Voices Feed — Women's Clothing Frustrations | Prolve",
    'description': 'Real apparel quality, sizing, and durability complaints shared anonymously by women across India.',
    'url': 'https://prolve.vercel.app/feed',
    'numberOfItems': problems.length,
    'itemListElement': problems.map((p, idx) => ({
      '@type': 'ListItem',
      'position': idx + 1,
      'item': {
        '@type': 'Message',
        'identifier': p.id,
        'dateCreated': p.created_at,
        'text': p.original_text,
        'headline': p.suggested_title,
        'about': {
          '@type': 'Thing',
          'name': CATEGORIES[p.category]?.label || p.category
        }
      }
    }))
  };

  return (
    <div className="max-w-5xl w-full px-6 mx-auto space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-border/40 pb-8 gap-4">
        <div className="space-y-2">
          <span className="text-xs font-semibold text-primary uppercase tracking-wider block">
            Shared Experiences
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-foreground font-serif">
            What women are saying
          </h1>
          <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
            A public collection of apparel defects, sizing issues, and frustrations reported by women. Read, agree, and validate issues to push brands for design changes.
          </p>
        </div>
        <Button asChild className="rounded-xl font-medium text-xs py-5 px-5 shrink-0 bg-primary text-primary-foreground hover:bg-primary/90">
          <Link href="/submit" className="flex items-center gap-1.5">
            <Plus className="w-4 h-4" />
            Share Your Frustration
          </Link>
        </Button>
      </div>

      {/* Filters Toolbar */}
      <div className="space-y-4">
        {/* Horizontal Category Scroll */}
        <div className="space-y-1">
          <span className="text-[10px] font-sans font-semibold text-muted-foreground uppercase tracking-wider">
            Filter by Apparel Category
          </span>
          <div className="flex gap-2 overflow-x-auto pb-3 pt-1 scrollbar-none -mx-6 px-6 md:mx-0 md:px-0 md:flex-wrap">
            <button
              onClick={() => setCategory('all')}
              className={`px-4 py-1.5 rounded-full text-xs transition-all border whitespace-nowrap shadow-sm ${
                category === 'all' 
                  ? 'bg-primary text-primary-foreground border-primary font-semibold'
                  : 'bg-card text-muted-foreground border-border hover:border-muted-foreground/45 hover:text-foreground'
              }`}
            >
              All Apparel ({problems.length})
            </button>
            {CATEGORY_LIST.map(cat => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`px-4 py-1.5 rounded-full text-xs transition-all border whitespace-nowrap shadow-sm ${
                  category === cat.id 
                    ? 'bg-primary text-primary-foreground border-primary font-semibold'
                    : 'bg-card text-muted-foreground border-border hover:border-muted-foreground/45 hover:text-foreground'
                }`}
              >
                <span className="mr-1.5" style={{ color: category === cat.id ? 'inherit' : cat.color }}>●</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sort selector */}
        <div className="flex justify-between items-center border-t border-border/40 pt-4">
          <div className="flex items-center gap-2 bg-muted/40 border border-border p-1 rounded-xl">
            <button
              onClick={() => setSort('votes')}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
                sort === 'votes'
                  ? 'bg-card text-foreground font-semibold shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Most Validated
            </button>
            <button
              onClick={() => setSort('newest')}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
                sort === 'newest'
                  ? 'bg-card text-foreground font-semibold shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Most Recent
            </button>
          </div>

          <div className="text-muted-foreground text-xs font-sans">
            Showing {problems.length} shared voices
          </div>
        </div>
      </div>

      {/* Grid of Quote Cards */}
      {error ? (
        <div className="border border-destructive/20 bg-destructive/5 rounded-2xl p-12 text-center space-y-4 max-w-lg mx-auto animate-in fade-in duration-300">
          <div className="flex justify-center">
            <AlertCircle className="w-10 h-10 text-destructive" />
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-base text-foreground font-serif">Unable to load feed</h3>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-sm mx-auto">
              {error}
            </p>
          </div>
          <Button 
            onClick={fetchProblems} 
            variant="outline" 
            className="rounded-xl text-xs font-semibold px-5 border-border hover:bg-accent"
          >
            Try Again
          </Button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="p-6 bg-card border border-border rounded-2xl animate-pulse flex flex-col gap-4">
              <div className="flex justify-between">
                <div className="h-4 bg-muted rounded w-1/3" />
                <div className="h-4 bg-muted rounded w-1/6" />
              </div>
              <div className="h-5 bg-muted rounded w-3/4" />
              <div className="h-12 bg-muted rounded w-full" />
              <div className="h-8 bg-muted rounded w-1/3 mt-2" />
            </div>
          ))}
        </div>
      ) : problems.length === 0 ? (
        <div className="border border-dashed border-border bg-card rounded-2xl p-16 text-center space-y-5">
          <div className="flex justify-center">
            <AlertCircle className="w-10 h-10 text-muted-foreground/45" />
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-base text-foreground font-serif">No shared voices here yet</h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
              There are currently no active frustrations shared in this category. Be the first to share your experience.
            </p>
          </div>
          <Button asChild variant="outline" className="font-medium text-xs rounded-xl shadow-none border-border hover:bg-muted py-5 px-5">
            <Link href="/submit">Share the First Frustration</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {problems.map((p) => {
            const cat = CATEGORIES[p.category];
            const hasVoted = votedIds.has(p.id);
            const severityLabel = p.severity === 'high' ? 'Unwearable' : p.severity === 'medium' ? 'Annoying' : 'Mild Defect';

            return (
              <div 
                key={p.id} 
                className="flex flex-col justify-between border border-border bg-card p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 relative space-y-4"
              >
                <div className="space-y-4">
                  {/* Card Meta Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-semibold bg-muted text-muted-foreground uppercase tracking-wider">
                        <span className="mr-1" style={{ color: cat?.color || '#ccc' }}>●</span>
                        {cat?.label || p.category}
                      </span>
                      {p.issue_type && cat?.issues[p.issue_type] && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-semibold bg-primary/10 text-primary uppercase tracking-wider">
                          {cat.issues[p.issue_type]}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1 font-sans text-[10px] shrink-0">
                      <Clock className="w-3 h-3 text-muted-foreground/60" />
                      {timeAgo(p.created_at)}
                    </div>
                  </div>

                  {/* Suggested Title */}
                  <h3 className="text-base font-bold text-foreground font-serif leading-snug">
                    "{p.suggested_title || p.translated_text}"
                  </h3>

                  {/* Main Blockquote */}
                  <div className="relative pl-3.5 border-l-2 border-primary/20">
                    <p className="text-muted-foreground text-xs leading-relaxed italic font-sans">
                      "{p.original_text}"
                    </p>
                  </div>

                  {/* Translation (if applicable) */}
                  {p.translated_text !== p.original_text && (
                    <p className="text-xs text-muted-foreground/80 leading-relaxed font-sans pt-1">
                      {p.translated_text}
                    </p>
                  )}
                </div>

                {/* Card Footer */}
                <div className="pt-4 border-t border-border/40 flex flex-wrap items-center justify-between gap-3">
                  
                  {/* Origin Details */}
                  <div className="flex items-center gap-2.5 text-[10px] text-muted-foreground flex-1 min-w-0">
                    {p.major_outfit_source ? (
                      <div className="flex items-center gap-1 truncate max-w-[120px]">
                        <ShoppingBag className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span className="truncate font-semibold text-foreground/80">{p.major_outfit_source}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-muted-foreground/50">
                        <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                        <span>Unknown brand</span>
                      </div>
                    )}
                    {(p.city || p.state) ? (
                      <div className="flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span className="truncate">
                          {[p.city, p.state].filter(Boolean).join(', ')}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-muted-foreground/50">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>General location</span>
                      </div>
                    )}
                  </div>

                  {/* Action Validation Button */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => !hasVoted && handleVote(p.id)}
                      disabled={hasVoted}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        hasVoted 
                          ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 cursor-default'
                          : 'bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-primary'
                      }`}
                    >
                      {hasVoted ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Validated</span>
                        </>
                      ) : (
                        <>
                          <ArrowUp className="w-3.5 h-3.5 text-muted-foreground" />
                          <span>I experience this too</span>
                        </>
                      )}
                      <span className="font-mono bg-muted/70 px-1.5 py-0.5 rounded text-[9px] font-bold text-foreground">
                        {p.vote_count}
                      </span>
                    </button>
                    
                    {p.severity && (
                      <span className={`px-2 py-1 rounded-full text-[9px] font-semibold border uppercase tracking-wider font-sans ${
                        p.severity === 'high' 
                          ? 'bg-destructive/10 text-destructive border-destructive/20' 
                          : p.severity === 'medium'
                          ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                          : 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                      }`}>
                        {severityLabel}
                      </span>
                    )}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Trust message */}
      <div className="border border-border/40 bg-accent/30 p-4 rounded-xl text-xs text-muted-foreground font-sans flex items-start gap-2.5 max-w-2xl mx-auto">
        <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Validation counts are stored anonymously using client cookies. We cluster these experiences so we can generate public reports and demand brand accountability.
        </p>
      </div>

    </div>
  );
}

export default function FeedPage() {
  return (
    <main className="min-h-screen bg-background pt-24 pb-16">
      <Suspense fallback={
        <div className="max-w-5xl w-full px-6 mx-auto text-center py-12 text-sm text-muted-foreground font-sans animate-pulse">
          Opening Shared Voices feed...
        </div>
      }>
        <FeedContent />
      </Suspense>
    </main>
  );
}
