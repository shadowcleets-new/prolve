'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CATEGORY_LIST, CATEGORIES } from '@/lib/categories';
import { timeAgo, formatNumber, getVoterCookie } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { 
  ArrowUp, 
  MapPin, 
  ShoppingBag, 
  SlidersHorizontal,
  ChevronDown,
  AlertCircle,
  Clock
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
    <div className="container max-w-6xl px-4 mx-auto space-y-8">
      
      {/* Header */}
      <div className="space-y-2 border-b border-border/40 pb-6">
        <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
          Registry Database
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Apparel Defect Signal Registry
        </h1>
        <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
          Operational feed of verified defect signals reported by consumers. Cast validations to elevate high-prevalence defects for B2B brand review.
        </p>
      </div>

      {/* Toolbar / Filters */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-muted/20 border border-border/60 p-4 rounded text-xs">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>
          
          {/* Category Dropdown */}
          <div className="relative w-full sm:w-auto">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="appearance-none bg-card border border-border/60 px-3 py-1.5 pr-8 rounded font-medium text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring w-full sm:w-auto min-w-[160px]"
              aria-label="Filter by category"
            >
              <option value="all">All Product Clusters</option>
              {CATEGORY_LIST.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Sort Dropdown */}
          <div className="relative w-full sm:w-auto">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="appearance-none bg-card border border-border/60 px-3 py-1.5 pr-8 rounded font-medium text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring w-full sm:w-auto min-w-[150px]"
              aria-label="Sort options"
            >
              <option value="votes">Highest Validated</option>
              <option value="newest">Most Recent</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="text-muted-foreground font-mono text-[11px] self-end sm:self-center">
          Showing {problems.length} records
        </div>
      </div>

      {/* Grid Data Table */}
      {loading ? (
        <div className="border border-border/40 rounded divide-y divide-border/40">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="p-6 bg-card animate-pulse flex flex-col gap-3">
              <div className="h-4 bg-muted rounded w-1/3" />
              <div className="h-3 bg-muted rounded w-2/3" />
              <div className="h-3 bg-muted rounded w-1/4" />
            </div>
          ))}
        </div>
      ) : problems.length === 0 ? (
        <div className="border border-dashed border-border/60 bg-card rounded p-12 text-center space-y-4">
          <div className="flex justify-center">
            <AlertCircle className="w-8 h-8 text-muted-foreground/45" />
          </div>
          <div className="space-y-1">
            <h3 className="font-semibold text-sm text-foreground">No records matching criteria</h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              There are currently no active defect signals in this product cluster. Log a new signal to open this channel.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="font-medium text-xs rounded shadow-none">
            <Link href="/submit">Submit First Report</Link>
          </Button>
        </div>
      ) : (
        <div className="border border-border/40 rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-muted/40 border-b border-border/40 font-mono text-muted-foreground text-[10px] uppercase tracking-wider">
                  <th className="p-4 font-semibold w-16 text-center">Verify</th>
                  <th className="p-4 font-semibold min-w-[280px]">Signal Detail</th>
                  <th className="p-4 font-semibold min-w-[140px]">Cluster / Vector</th>
                  <th className="p-4 font-semibold min-w-[160px]">Origin & Source</th>
                  <th className="p-4 font-semibold w-24">Age</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 bg-card">
                {problems.map((p) => {
                  const cat = CATEGORIES[p.category];
                  const hasVoted = votedIds.has(p.id);

                  return (
                    <tr key={p.id} className="hover:bg-muted/10 transition-colors align-top">
                      
                      {/* Vote Validation Cell */}
                      <td className="p-4 text-center">
                        <button
                          onClick={() => !hasVoted && handleVote(p.id)}
                          disabled={hasVoted}
                          aria-label={`Validate this defect: ${p.vote_count} validations`}
                          aria-pressed={hasVoted}
                          className={`inline-flex flex-col items-center justify-center p-2 rounded border w-11 transition-all ${
                            hasVoted 
                              ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 cursor-default'
                              : 'bg-card text-muted-foreground border-border/60 hover:border-foreground hover:text-foreground'
                          }`}
                        >
                          <ArrowUp className={`w-3.5 h-3.5 ${hasVoted ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                          <span className="font-mono text-[10px] font-bold mt-0.5">
                            {formatNumber(p.vote_count)}
                          </span>
                        </button>
                      </td>

                      {/* Title & Description Cell */}
                      <td className="p-4 space-y-2">
                        <div>
                          <span className="font-semibold text-sm text-foreground">
                            {p.suggested_title || p.translated_text}
                          </span>
                          {p.severity && (
                            <span className={`ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border uppercase tracking-wide font-mono ${
                              p.severity === 'high' 
                                ? 'bg-destructive/10 text-destructive border-destructive/20' 
                                : p.severity === 'medium'
                                ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                                : 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                            }`}>
                              {p.severity}
                            </span>
                          )}
                        </div>

                        {p.translated_text !== p.original_text && (
                          <div className="text-muted-foreground/70 italic text-[11px] leading-relaxed bg-muted/30 px-2.5 py-1.5 rounded border border-border/40 max-w-2xl">
                            "{p.original_text}"
                          </div>
                        )}
                        
                        <p className="text-muted-foreground text-xs leading-relaxed max-w-2xl">
                          {p.translated_text}
                        </p>
                      </td>

                      {/* Cluster / Category Cell */}
                      <td className="p-4 space-y-1.5">
                        <div className="font-medium text-foreground flex items-center gap-1.5">
                          <span style={{ color: cat?.color || '#ccc' }}>●</span>
                          {cat?.label || p.category}
                        </div>
                        {p.issue_type && cat?.issues[p.issue_type] && (
                          <div className="text-[10px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded inline-block border border-border/40">
                            {cat.issues[p.issue_type]}
                          </div>
                        )}
                      </td>

                      {/* Origin & Brand Cell */}
                      <td className="p-4 space-y-2">
                        {/* Geography */}
                        {(p.city || p.state) ? (
                          <div className="flex items-center gap-1 text-muted-foreground text-xs">
                            <MapPin className="w-3.5 h-3.5 text-foreground/60 flex-shrink-0" />
                            <span className="truncate">
                              {[p.city, p.state].filter(Boolean).join(', ')}
                            </span>
                          </div>
                        ) : (
                          <div className="text-muted-foreground/45 text-[11px] font-mono">- No Location -</div>
                        )}

                        {/* Store / Outlet */}
                        {p.major_outfit_source ? (
                          <div className="flex items-center gap-1 text-muted-foreground text-xs">
                            <ShoppingBag className="w-3.5 h-3.5 text-foreground/60 flex-shrink-0" />
                            <span className="truncate font-medium text-foreground/80">
                              {p.major_outfit_source}
                            </span>
                          </div>
                        ) : (
                          <div className="text-muted-foreground/45 text-[11px] font-mono">- No Brand -</div>
                        )}
                      </td>

                      {/* Age Cell */}
                      <td className="p-4 text-muted-foreground font-mono text-[11px] whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-muted-foreground/60" />
                          {timeAgo(p.created_at)}
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Security notice */}
      <div className="border border-border/40 bg-muted/15 p-4 rounded text-[11px] text-muted-foreground font-mono flex items-center gap-1.5">
        <AlertCircle className="w-3.5 h-3.5 text-foreground" />
        Upvotes are verification signals stored anonymously based on client cookies.
      </div>

    </div>
  );
}

export default function FeedPage() {
  return (
    <main className="min-h-screen bg-background pt-24 pb-16">
      <Suspense fallback={
        <div className="container max-w-6xl px-4 mx-auto text-center py-12 text-sm text-muted-foreground font-mono animate-pulse">
          Loading Ingestion Registry...
        </div>
      }>
        <FeedContent />
      </Suspense>
    </main>
  );
}
