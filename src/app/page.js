'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { 
  Sparkles, 
  ArrowRight, 
  MessageSquare, 
  ShieldCheck, 
  Heart,
  Scissors,
  Layers,
  Palette,
  EyeOff,
  Ruler,
  Shirt
} from 'lucide-react';

function AnimatedCounter({ target, duration = 1500 }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    if (target <= 0) return;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);

  if (target >= 1000) {
    return <>{(count / 1000).toFixed(1)}K</>;
  }
  return <>{count}</>;
}

export default function HomePage() {
  const [stats, setStats] = useState({ totalProblems: 0, totalVotes: 0, categories: 0 });
  const [recentProblems, setRecentProblems] = useState([]);
  const [tickerProblems, setTickerProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/stats');
        const data = await res.json();
        if (data && !data.error) {
          setStats(data);
        }
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      }
    };

    const fetchRecent = async () => {
      try {
        const res = await fetch('/api/problems?sort=newest&limit=10');
        const data = await res.json();
        if (data && data.problems) {
          setRecentProblems(data.problems.slice(0, 3));
          setTickerProblems(data.problems);
        }
      } catch (err) {
        console.error('Failed to fetch recent problems:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    fetchRecent();

    const interval = setInterval(() => {
      fetchStats();
      fetchRecent();
    }, 60000); // Poll every 60s — Google Sheets CSV is cached for 30s, no benefit polling faster

    return () => clearInterval(interval);
  }, []);

  const fallbackProblems = [
    {
      id: 'mock-1',
      original_text: "I bought a pair of jeans last week, and the front pockets are barely two inches deep. My phone falls out the second I sit down. Why can't we have real pockets?",
      category: "jeans",
      issue_type: "pockets",
      suggested_title: "Phone-sized pockets should be standard",
      vote_count: 142
    },
    {
      id: 'mock-2',
      original_text: "The fabric on western tops has gotten so thin and transparent. You shouldn't have to buy a separate camisole just to wear a basic white shirt to work.",
      category: "western_tops",
      issue_type: "transparency",
      suggested_title: "Transparent white tops are impractical",
      vote_count: 98
    },
    {
      id: 'mock-3',
      original_text: "Sizing is a total guessing game. I am a Size M in one brand, and an XL in another. It makes online shopping incredibly stressful and wasteful.",
      category: "kurtis",
      issue_type: "sizing",
      suggested_title: "Wild sizing differences between major brands",
      vote_count: 75
    }
  ];

  const displayedProblems = recentProblems.length > 0 ? recentProblems : fallbackProblems;

  const quickTaps = [
    {
      label: "Tiny or missing pockets",
      issue: "pockets",
      icon: Scissors,
      color: "text-primary bg-primary/5 dark:bg-primary/10 border border-primary/10"
    },
    {
      label: "See-through fabrics",
      issue: "transparency",
      icon: Layers,
      color: "text-primary bg-primary/5 dark:bg-primary/10 border border-primary/10"
    },
    {
      label: "Inconsistent sizing",
      issue: "sizing",
      icon: Ruler,
      color: "text-primary bg-primary/5 dark:bg-primary/10 border border-primary/10"
    },
    {
      label: "Poor fabric quality",
      issue: "fabric",
      icon: Shirt,
      color: "text-primary bg-primary/5 dark:bg-primary/10 border border-primary/10"
    },
    {
      label: "Color bleeding & fading",
      issue: "fading",
      icon: Palette,
      color: "text-primary bg-primary/5 dark:bg-primary/10 border border-primary/10"
    }
  ];

  const displayedTickerProblems = tickerProblems.length > 0 ? tickerProblems : [
    ...fallbackProblems,
    ...fallbackProblems,
    ...fallbackProblems
  ];

  return (
    <div className="min-h-screen bg-background pt-24 pb-20">
      {/* Telemetry Marquee Ticker */}
      {displayedTickerProblems.length > 0 && (
        <div className="w-full bg-accent border-b border-border/40 py-2.5 overflow-hidden animate-marquee-container relative -mt-6 mb-10">
          <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
          <div className="animate-marquee flex gap-8 items-center">
            {[...displayedTickerProblems, ...displayedTickerProblems].map((p, idx) => (
              <Link 
                key={`${p.id}-${idx}`}
                href={`/feed?category=${p.category}`}
                className="flex items-center gap-2 hover:text-primary transition-colors text-xs font-sans whitespace-nowrap shrink-0 group"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="font-semibold uppercase tracking-wider text-[9px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                  {p.category?.replace('_', ' ')}
                </span>
                <span className="font-medium text-foreground group-hover:text-primary transition-colors max-w-xs truncate">
                  "{p.suggested_title || p.translated_text || p.original_text}"
                </span>
                {p.city && (
                  <span className="text-muted-foreground/60 text-[10px]">
                    in {p.city}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-5xl w-full px-6 mx-auto space-y-16">
        
        {/* Calm Editorial Hero */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center py-4">
          <div className="space-y-6 md:col-span-7 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 text-xs font-medium tracking-wide text-primary bg-accent rounded-full border border-border/40">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>A Women-First Clothing Initiative</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground leading-tight font-serif">
              What frustrates you most about women’s clothing?
            </h1>
            
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed font-sans">
              From tiny pockets and see-through shirts to size tags that make no sense. Share your apparel frustrations anonymously. We gather these voices to push brands to design better clothes.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center md:justify-start">
              <Button asChild className="rounded-xl font-medium text-sm py-6 px-6 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all hover:-translate-y-0.5">
                <Link href="/submit" className="flex items-center gap-2">
                  Share Your Frustration
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-xl font-medium text-sm py-6 px-6 border-border hover:bg-accent text-foreground transition-all hover:-translate-y-0.5">
                <Link href="/feed">
                  Explore Shared Voices
                </Link>
              </Button>
            </div>
          </div>
          
          <div className="md:col-span-5 flex justify-center w-full">
            <div className="relative w-full max-w-sm md:max-w-none rounded-2xl overflow-hidden border border-border/60 shadow-lg bg-card group hover:shadow-xl transition-all duration-500">
              <div className="aspect-[4/5] relative bg-accent">
                <img 
                  src="/hero_fashion_sketch.png" 
                  alt="Minimalist fashion sketch illustration representing design measurements and quality indicators"
                  className="object-cover w-full h-full opacity-90 group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              </div>
              <div className="absolute bottom-4 left-4 right-4 bg-background/85 backdrop-blur-sm p-3 rounded-xl border border-border/40 text-center shadow-sm">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-primary block">Prolve Blueprint</span>
                <span className="text-xs text-foreground font-sans block mt-0.5 font-medium">Demanding Brand Quality Accountability</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Tap Section */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground text-center font-sans">
            Tap a frustration to start sharing
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {quickTaps.map((tap, index) => {
              const Icon = tap.icon;
              return (
                <Link 
                  key={index}
                  href={`/submit?issue=${tap.issue}`}
                  className="group flex items-center gap-3.5 p-4 rounded-xl border border-border bg-card hover:border-primary/50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 text-left shadow-sm"
                >
                  <div className={`p-2.5 rounded-lg shrink-0 ${tap.color} group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex justify-between items-center w-full min-w-0">
                    <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">
                      {tap.label}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-primary shrink-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
                  </div>
                </Link>
              );
            })}
            
            <Link 
              href="/submit"
              className="group flex items-center gap-3.5 p-4 rounded-xl border border-dashed border-border bg-transparent hover:bg-card hover:border-primary/50 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-300 text-left"
            >
              <div className="p-2.5 rounded-lg shrink-0 text-muted-foreground bg-muted/40 group-hover:scale-110 transition-transform duration-300">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="flex justify-between items-center w-full min-w-0">
                <span className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors truncate font-sans">
                  Something else...
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-primary shrink-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300" />
              </div>
            </Link>
          </div>
        </div>

        {/* Soft Trust Statistics */}
        <div className="border border-border/40 bg-accent/30 rounded-2xl p-6 text-center max-w-2xl mx-auto space-y-3">
          <div className="flex justify-center items-center gap-6 divide-x divide-border/60">
            <div className="px-2">
              <span className="text-3xl font-bold text-primary font-serif">
                <AnimatedCounter target={stats.totalProblems} />
              </span>
              <span className="block text-[10px] text-muted-foreground uppercase tracking-wider mt-1 font-sans">
                Problems Shared
              </span>
            </div>
            <div className="pl-6 px-4">
              <span className="text-3xl font-bold text-foreground font-serif">
                <AnimatedCounter target={stats.totalVotes} />
              </span>
              <span className="block text-[10px] text-muted-foreground uppercase tracking-wider mt-1 font-sans">
                Validations
              </span>
            </div>
            <div className="pl-6 pr-2">
              <span className="text-3xl font-bold text-primary font-serif">
                <AnimatedCounter target={stats.categories} />
              </span>
              <span className="block text-[10px] text-muted-foreground uppercase tracking-wider mt-1 font-sans">
                Data Clusters
              </span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-md mx-auto">
            Completely anonymous. No login, tracking, or emails. We group your comments to create public records that demand brand accountability.
          </p>
        </div>

        {/* Recent Shared Voices */}
        <div className="space-y-6 pt-4">
          <div className="flex justify-between items-end">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                Recent Voices
              </span>
              <h2 className="text-2xl font-semibold text-foreground font-serif">
                What women are saying
              </h2>
            </div>
            <Link 
              href="/feed" 
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 font-sans"
            >
              Read Feed
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayedProblems.map((problem) => (
              <div 
                key={problem.id} 
                className="flex flex-col justify-between border border-border bg-card p-5 rounded-2xl shadow-sm space-y-4 hover:shadow-md transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-medium tracking-wide uppercase px-2 py-0.5 rounded bg-muted text-muted-foreground">
                      {problem.category?.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] font-medium tracking-wide uppercase px-2 py-0.5 rounded bg-primary/10 text-primary">
                      {problem.issue_type}
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm text-foreground font-serif leading-snug">
                    "{problem.suggested_title}"
                  </h4>
                  <p className="text-muted-foreground text-xs leading-relaxed line-clamp-4 italic">
                    "{problem.original_text}"
                  </p>
                </div>
                <div className="pt-2 border-t border-border/40 flex justify-between items-center text-[10px] text-muted-foreground">
                  <span>Anonymous voice</span>
                  <span className="font-mono text-primary font-medium">{problem.vote_count || 0} agreed</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Friendly Privacy & Purpose Statement */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-border/40">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="font-semibold text-sm text-foreground font-serif">Safe & Anonymous by Design</h3>
            </div>
            <p className="text-muted-foreground text-xs leading-relaxed font-sans">
              We do not track IP addresses, use cookies to identify you, or require log-ins. Any brand names, cities, or store locations are aggregated, and we scrub names and emails if you accidentally write them.
            </p>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <EyeOff className="w-5 h-5" />
              <h3 className="font-semibold text-sm text-foreground font-serif">How this helps</h3>
            </div>
            <p className="text-muted-foreground text-xs leading-relaxed font-sans">
              Brands often ignore single complaints. By clustering thousands of voices around specific fabric, size, and design issues, we generate clear quality reports that brands cannot easily dismiss.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
