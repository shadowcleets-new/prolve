'use client';
import { useState, useEffect, useRef, Suspense } from 'react';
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
  Plus,
  Share2
} from 'lucide-react';

function getTwitterShareUrl(problem) {
  const brandName = problem.major_outfit_source ? problem.major_outfit_source.trim() : '';
  const brandTag = brandName
    ? brandName.toLowerCase() === 'zara'
      ? '@ZARA'
      : brandName.toLowerCase() === 'h&m' || brandName.toLowerCase() === 'hm'
      ? '@hm'
      : brandName.toLowerCase() === 'myntra'
      ? '@myntra'
      : brandName.toLowerCase() === 'ajio'
      ? '@AJIOLife'
      : brandName.replace(/[^a-zA-Z0-9]/g, '')
      ? `@${brandName.replace(/[^a-zA-Z0-9]/g, '')}`
      : ''
    : '';

  const brandText = brandTag ? ` ${brandTag}` : ' brands';
  const issueText = problem.issue_type ? ` ${problem.issue_type.replace('_', ' ')}` : ' quality';
  const categoryText = CATEGORIES[problem.category]?.label || problem.category;
  const count = problem.vote_count || 1;

  const tweetText = `Hey${brandText}, ${count} women have validated${issueText} issues in your ${categoryText} category via @Prolve. We want better designs! #BetterApparel #Prolve`;
  const baseOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://prolve.vercel.app';
  const shareUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(`${baseOrigin}/feed`)}`;
  
  return shareUrl;
}

function getWhatsAppShareUrl(problem) {
  const brandText = problem.major_outfit_source ? ` by ${problem.major_outfit_source}` : '';
  const categoryText = CATEGORIES[problem.category]?.label || problem.category;
  const baseOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://prolve.vercel.app';
  
  const text = `I just validated this clothing issue on Prolve: "${problem.suggested_title}" in ${categoryText}${brandText}. Add your voice to demand better designs: ${baseOrigin}/feed`;
  
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
}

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
  const [activeShareId, setActiveShareId] = useState(null);

  // Brand/City search states & upvote pulse animations & expanded blockquotes
  const [brandSearch, setBrandSearch] = useState('');
  const [locationSearch, setLocationSearch] = useState('');
  const [animatingVoteId, setAnimatingVoteId] = useState(null);
  const [expandedIds, setExpandedIds] = useState(new Set());

  const [filterCoords, setFilterCoords] = useState({ left: 0, width: 0, top: 0, height: 0 });
  const filterContainerRef = useRef(null);

  useEffect(() => {
    if (!filterContainerRef.current) return;
    const activeEl = filterContainerRef.current.querySelector('[data-active="true"]');
    if (activeEl) {
      setFilterCoords({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        top: activeEl.offsetTop,
        height: activeEl.offsetHeight,
      });
    }
  }, [category, problems, loading]);

  function toggleExpand(id) {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Close share popup on click away
  useEffect(() => {
    if (!activeShareId) return;
    const handleOutsideClick = () => setActiveShareId(null);
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [activeShareId]);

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
    setAnimatingVoteId(problemId);
    setTimeout(() => setAnimatingVoteId(null), 400);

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

  const filteredProblems = problems.filter(p => {
    const matchesBrand = brandSearch.trim() === '' || 
      (p.major_outfit_source && p.major_outfit_source.toLowerCase().includes(brandSearch.toLowerCase()));
    
    const matchesLocation = locationSearch.trim() === '' || 
      (p.city && p.city.toLowerCase().includes(locationSearch.toLowerCase())) ||
      (p.state && p.state.toLowerCase().includes(locationSearch.toLowerCase()));
      
    return matchesBrand && matchesLocation;
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': "Shared Voices Feed — Women's Clothing Frustrations | Prolve",
    'description': 'Real apparel quality, sizing, and durability complaints shared anonymously by women across India.',
    'url': typeof window !== 'undefined' ? `${window.location.origin}/feed` : 'https://prolve.vercel.app/feed',
    'numberOfItems': filteredProblems.length,
    'itemListElement': filteredProblems.map((p, idx) => ({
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
        {/* F-1: Relative wrapper + right-edge fade gradient signals horizontal scrollability on mobile */}
        <div className="space-y-1">
          <span className="text-[10px] font-sans font-semibold text-muted-foreground uppercase tracking-wider">
            Filter by Apparel Category
          </span>
          <div className="relative">
            <div 
              ref={filterContainerRef}
              className="flex gap-2 overflow-x-auto pb-3 pt-1 scrollbar-sleek -mx-6 px-6 md:mx-0 md:px-0 md:flex-wrap relative"
            >
              {/* Sliding active backdrop */}
              {filterCoords.width > 0 && (
                <div 
                  className="absolute bg-primary rounded-full transition-all duration-300 ease-out-cubic pointer-events-none shadow-sm z-0"
                  style={{
                    left: `${filterCoords.left}px`,
                    width: `${filterCoords.width}px`,
                    top: `${filterCoords.top}px`,
                    height: `${filterCoords.height}px`,
                  }}
                />
              )}
              
              <button
                data-active={category === 'all'}
                onClick={() => setCategory('all')}
                className={`relative z-10 px-4 py-1.5 rounded-full text-xs transition-all duration-300 border whitespace-nowrap ${
                  category === 'all' 
                    ? 'text-primary-foreground border-primary font-semibold shadow-sm'
                    : 'bg-transparent text-muted-foreground border-transparent hover:border-muted-foreground/30 hover:text-foreground hover:bg-muted/40'
                }`}
              >
                All Apparel ({problems.length})
              </button>
              {CATEGORY_LIST.map(cat => {
                const isActive = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    data-active={isActive}
                    onClick={() => setCategory(cat.id)}
                    className={`relative z-10 px-4 py-1.5 rounded-full text-xs transition-all duration-300 border whitespace-nowrap ${
                      isActive 
                        ? 'text-primary-foreground border-primary font-semibold shadow-sm'
                        : 'bg-transparent text-muted-foreground border-transparent hover:border-muted-foreground/30 hover:text-foreground hover:bg-muted/40'
                    }`}
                  >
                    <span className="mr-1.5" style={{ color: isActive ? 'inherit' : cat.color }}>●</span>
                    {cat.label}
                  </button>
                );
              })}
            </div>
            {/* Fade gradient to signal more pills on mobile */}
            <div
              className="absolute right-0 top-0 bottom-3 w-12 pointer-events-none md:hidden"
              style={{ background: 'linear-gradient(to right, transparent, var(--background))' }}
              aria-hidden="true"
            />
          </div>
        </div>


        {/* Search filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-border/40 pt-4">
          <div className="relative">
            <label htmlFor="brand-search-input" className="text-[10px] font-sans font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
              Search by Brand
            </label>
            <input
              id="brand-search-input"
              type="text"
              placeholder="e.g. H&M, Zara, Myntra"
              value={brandSearch}
              onChange={e => setBrandSearch(e.target.value)}
              className="w-full bg-card border border-border px-3.5 py-2 rounded-xl text-xs text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent shadow-sm h-10 transition-all"
              aria-label="Search clothing problems by brand name"
            />
          </div>
          <div className="relative">
            <label htmlFor="location-search-input" className="text-[10px] font-sans font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
              Search by City or State
            </label>
            <input
              id="location-search-input"
              type="text"
              placeholder="e.g. Mumbai, Delhi, Maharashtra"
              value={locationSearch}
              onChange={e => setLocationSearch(e.target.value)}
              className="w-full bg-card border border-border px-3.5 py-2 rounded-xl text-xs text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-transparent shadow-sm h-10 transition-all"
              aria-label="Search clothing problems by city or state"
            />
          </div>
        </div>

        {/* Sort selector */}
        <div className="flex flex-wrap justify-between items-center gap-3 border-t border-border/40 pt-4">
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
            Showing {filteredProblems.length} shared voices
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
      ) : filteredProblems.length === 0 ? (
        <div className="border border-dashed border-border bg-card rounded-2xl p-16 text-center space-y-5">
          <div className="flex justify-center">
            <AlertCircle className="w-10 h-10 text-muted-foreground/45" />
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-base text-foreground font-serif">No matching frustrations found</h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
              We couldn't find any clothing issues matching your search terms. Try refining your filters.
            </p>
          </div>
          <Button onClick={() => { setBrandSearch(''); setLocationSearch(''); }} variant="outline" className="font-medium text-xs rounded-xl shadow-none border-border hover:bg-muted py-5 px-5">
            Clear Search Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProblems.map((p) => {
            const cat = CATEGORIES[p.category];
            const hasVoted = votedIds.has(p.id);
            const severityLabel = p.severity === 'high' ? 'Unwearable' : p.severity === 'medium' ? 'Annoying' : 'Mild Defect';

            return (
              <div 
                key={p.id} 
                className="flex flex-col justify-between border border-border bg-card p-5 sm:p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 relative space-y-4"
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
                    "{p.suggested_title || p.translated_text || p.original_text}"
                  </h3>

                  {/* Main Blockquote */}
                  {(() => {
                    const isLong = p.original_text.length > 180;
                    const isExpanded = expandedIds.has(p.id);
                    const displayText = isLong && !isExpanded 
                      ? p.original_text.slice(0, 180) + '...'
                      : p.original_text;

                    return (
                      <div className="relative pl-3.5 border-l-2 border-primary/20 space-y-2">
                        <p className="text-muted-foreground text-xs leading-relaxed italic font-sans transition-all duration-300">
                          "{displayText}"
                        </p>
                        {isLong && (
                          <button
                            onClick={() => toggleExpand(p.id)}
                            className="text-[10px] font-semibold text-primary hover:underline hover:text-primary/80 transition-colors focus:outline-none focus:ring-1 focus:ring-primary rounded px-1"
                          >
                            {isExpanded ? 'Show less' : 'Read full description'}
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  {/* Translation (if applicable) */}
                  {p.translated_text !== p.original_text && (
                    <p className="text-xs text-muted-foreground/85 leading-relaxed font-sans pt-1">
                      <strong>English Translation: </strong>
                      {expandedIds.has(p.id) || p.translated_text.length <= 180
                        ? p.translated_text
                        : p.translated_text.slice(0, 180) + '...'}
                    </p>
                  )}
                </div>

                {/* Card Footer */}
                <div className="pt-4 border-t border-border/40 flex flex-col gap-3">
                  
                  {/* Origin Details */}
                  {(p.major_outfit_source || p.city || p.state) && (
                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                      {p.major_outfit_source && (
                        <div className="flex items-center gap-1 bg-muted/50 dark:bg-muted/30 px-2 py-0.5 rounded border border-border/40 shrink-0">
                          <ShoppingBag className="w-3 h-3 text-primary shrink-0" />
                          <span className="font-semibold text-foreground/80">{p.major_outfit_source}</span>
                        </div>
                      )}
                      {(p.city || p.state) && (
                        <div className="flex items-center gap-1 bg-muted/50 dark:bg-muted/30 px-2 py-0.5 rounded border border-border/40 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                          <span className="truncate">
                            {[p.city, p.state].filter(Boolean).join(', ')}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => !hasVoted && handleVote(p.id)}
                        disabled={hasVoted}
                        className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-300 overflow-hidden active:scale-95 ${
                          hasVoted 
                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 cursor-default'
                            : 'bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-primary'
                        } ${animatingVoteId === p.id ? 'animate-spring-pop shadow-sm' : ''}`}
                      >
                        {/* Pink ripple burst circle */}
                        {animatingVoteId === p.id && (
                          <span className="absolute inset-0 rounded-full bg-primary/20 animate-ripple-burst pointer-events-none" />
                        )}
                        {hasVoted ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 animate-spring-pop" />
                            <span className="animate-in fade-in duration-300">Validated</span>
                          </>
                        ) : (
                          <>
                            <ArrowUp className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${animatingVoteId === p.id ? 'animate-chevron-bounce text-primary' : ''}`} />
                            <span className="hidden sm:inline">I experience this too</span>
                            <span className="inline sm:hidden">Agree</span>
                          </>
                        )}
                        <span className="relative z-10 font-mono bg-muted/70 px-1.5 py-0.5 rounded text-[9px] font-bold text-foreground transition-all duration-300">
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

                    {/* Pressure Brand trigger */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveShareId(activeShareId === p.id ? null : p.id);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                          activeShareId === p.id
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-primary'
                        }`}
                        aria-label="Pressure Brand on socials"
                        title="Amplify on socials to pressure the brand"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Pressure Brand</span>
                        <span className="inline sm:hidden">Amplify</span>
                      </button>
                      
                      {activeShareId === p.id && (
                        <div 
                          className="absolute right-0 bottom-full mb-2 z-10 w-48 bg-card border border-border rounded-xl shadow-lg p-2 space-y-1 animate-in fade-in slide-in-from-bottom-2 duration-200"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="block text-[9px] font-semibold text-muted-foreground uppercase tracking-wider px-2.5 py-1">
                            Amplify on Socials
                          </span>
                          <a
                            href={getTwitterShareUrl(p)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setActiveShareId(null)}
                            className="flex items-center gap-2 w-full px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                          >
                            <svg className="w-3.5 h-3.5 text-foreground shrink-0" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                            </svg>
                            <span>Post on Twitter / X</span>
                          </a>
                          <a
                            href={getWhatsAppShareUrl(p)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setActiveShareId(null)}
                            className="flex items-center gap-2 w-full px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                          >
                            <svg className="w-3.5 h-3.5 text-emerald-500 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.965C16.528 2.01 14.07 1.006 11.953 1.006 6.51 1.006 2.086 5.378 2.082 10.807c-.001 1.687.455 3.328 1.32 4.787l-.99 3.612 3.635-.952zM17.11 14.18c-.28-.14-1.65-.815-1.91-.91-.26-.095-.45-.14-.64.14-.19.28-.73.91-.89 1.1-.16.19-.32.215-.6.075-.28-.14-1.18-.435-2.25-1.39-.83-.74-1.39-1.655-1.55-1.93-.16-.28-.015-.43.125-.57.13-.13.28-.325.42-.49.14-.165.19-.28.28-.465.09-.19.045-.355-.02-.495-.065-.14-.54-1.3-.74-1.78-.195-.48-.39-.415-.54-.425-.14-.005-.3-.005-.46-.005-.16 0-.42.06-.64.3-.22.24-.84.825-.84 2.01 0 1.185.86 2.33 1.01 2.535.15.2.19 1.84.45 2.585.115.33.275.64.475.925.195.275.39.43.59.56.29.19.57.26.78.23.235-.035.815-.33 1.01-.645.195-.315.195-.585.135-.645-.06-.06-.22-.14-.5-.28z"/>
                            </svg>
                            <span>Share on WhatsApp</span>
                          </a>
                        </div>
                      )}
                    </div>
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
