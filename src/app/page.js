'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CATEGORY_LIST } from '@/lib/categories';
import { Button } from '@/components/ui/button';
import { 
  Zap, 
  ArrowRight, 
  Database, 
  ShieldAlert, 
  CheckCircle2, 
  Activity, 
  Lock,
  Layers
} from 'lucide-react';

function AnimatedCounter({ target, duration = 1500, suffix = '' }) {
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
    return <>{(count / 1000).toFixed(1)}K{suffix}</>;
  }
  return <>{count}{suffix}</>;
}

export default function HomePage() {
  const [stats, setStats] = useState({ totalProblems: 0, totalVotes: 0, categories: 0 });
  const topCategories = CATEGORY_LIST.slice(0, 4); // Show top 4 categories in our clean table index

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

    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="container max-w-6xl px-4 mx-auto space-y-16">
        
        {/* Two-Column Telemetry Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: System Overview & Telemetry */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase bg-muted/40 border border-border/40 rounded">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                System Telemetry: Active
              </div>
              
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground leading-tight">
                Apparel Defect Intelligence Pipeline
              </h1>
              
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-xl">
                An open repository for logging, translating, and classifying apparel manufacturing and sizing defects across Indian consumer markets. Non-identifiable structured signals are routed directly to partner brand pipelines to drive product quality improvements.
              </p>
            </div>

            {/* Active Pipeline Indicators */}
            <div className="border border-border/60 bg-card rounded p-6 space-y-5 shadow-none">
              <div className="flex items-center justify-between border-b border-border/40 pb-3">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-foreground" />
                  Active Pipeline Indicators
                </span>
                <span className="text-[10px] font-semibold text-muted-foreground bg-muted px-2 py-0.5 rounded">
                  Refreshes every 30s
                </span>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div>
                  <div className="text-2xl font-bold tracking-tight text-foreground font-mono">
                    <AnimatedCounter target={stats.totalProblems} />
                  </div>
                  <div className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">
                    Signals Logged
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold tracking-tight text-foreground font-mono">
                    <AnimatedCounter target={stats.totalVotes} />
                  </div>
                  <div className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">
                    Peer Validations
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold tracking-tight text-foreground font-mono">
                    <AnimatedCounter target={stats.categories || 12} />
                  </div>
                  <div className="text-[11px] text-muted-foreground uppercase tracking-wider mt-1">
                    Data Clusters
                  </div>
                </div>
              </div>

              <div className="border-t border-border/40 pt-4 flex flex-col sm:flex-row justify-between gap-2 text-xs text-muted-foreground font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Ingest Pipeline: Listening (SSL Secure)
                </span>
                <span>DB Latency: ~12ms</span>
              </div>
            </div>
          </div>

          {/* Right Column: Operations Portal */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Operations Portal
              </span>
            </div>

            <div className="space-y-4">
              {/* Report Defect */}
              <div className="border border-border/60 bg-card hover:bg-muted/10 transition-colors p-5 rounded flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-foreground" />
                    <h3 className="font-semibold text-sm text-foreground">Log New Defect Report</h3>
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    Submit a sizing, fit, or fabric quality defect. No registration required. Supporting multilingual inputs (English, Hindi, Hinglish).
                  </p>
                </div>
                <Button asChild variant="default" size="sm" className="w-full justify-between font-medium text-xs rounded shadow-none">
                  <Link href="/submit">
                    Launch Intake Form
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Link>
                </Button>
              </div>

              {/* Browse Signal Feed */}
              <div className="border border-border/60 bg-card hover:bg-muted/10 transition-colors p-5 rounded flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-foreground" />
                    <h3 className="font-semibold text-sm text-foreground">Browse Signal Feed</h3>
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    Inspect raw defect reports, AI-extracted structured attributes, and verify existing problem clusters.
                  </p>
                </div>
                <Button asChild variant="outline" size="sm" className="w-full justify-between font-medium text-xs rounded shadow-none">
                  <Link href="/feed">
                    Access Live Signals Grid
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Link>
                </Button>
              </div>

              {/* Dispatcher Console */}
              <div className="border border-border/60 bg-card hover:bg-muted/10 transition-colors p-5 rounded flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-foreground" />
                    <h3 className="font-semibold text-sm text-foreground">Dispatcher Console (Mira)</h3>
                  </div>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    Administrative access to classified clusters, routing rules, and manufacturer quality reports.
                  </p>
                </div>
                <Button asChild variant="secondary" size="sm" className="w-full justify-between font-medium text-xs rounded shadow-none bg-muted/50 hover:bg-muted">
                  <Link href="/mira">
                    Authenticate Session
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Data Ingestion Pipeline Workflow */}
        <div className="border-t border-border/40 pt-12 space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
              Integration Protocol
            </span>
            <h2 className="text-lg font-semibold text-foreground">
              Ingestion to Dispatch Architecture
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { 
                step: "01", 
                title: "Ingestion", 
                desc: "Defect details logged in natural language. Multi-dialect audio and text parsing is activated immediately." 
              },
              { 
                step: "02", 
                title: "Attribute Extraction", 
                desc: "LLMs normalize unstructured descriptions into structured parameters (fabric, sizing, product type, severity)." 
              },
              { 
                step: "03", 
                title: "Validation Consensus", 
                desc: "Community upvotes verify the defect's occurrence rate across batches, establishing cluster severity." 
              },
              { 
                step: "04", 
                title: "Telemetry Output", 
                desc: "Cleaned data indices are exported directly to B2B brands and manufacturers for root-cause mitigation." 
              }
            ].map((item, idx) => (
              <div key={idx} className="border border-border/40 bg-card p-5 rounded space-y-3 shadow-none">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-foreground bg-muted px-2 py-0.5 rounded">
                    {item.step}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-muted-foreground/45" />
                </div>
                <h4 className="font-semibold text-sm text-foreground">{item.title}</h4>
                <p className="text-muted-foreground text-xs leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Categories Table Index */}
        <div className="border-t border-border/40 pt-12 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                Taxonomy Registry
              </span>
              <h2 className="text-lg font-semibold text-foreground">
                Monitored Problem Clusters
              </h2>
            </div>
            <Button asChild variant="outline" size="sm" className="font-medium text-xs rounded shadow-none">
              <Link href="/feed">
                View All Clusters ({CATEGORY_LIST.length})
              </Link>
            </Button>
          </div>

          <div className="border border-border/40 rounded overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-muted/40 border-b border-border/40 font-mono text-muted-foreground text-[10px] uppercase tracking-wider">
                    <th className="p-4 font-semibold">Cluster Name</th>
                    <th className="p-4 font-semibold">Primary Defect Vectors</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 bg-card">
                  {topCategories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-muted/10 transition-colors">
                      <td className="p-4 font-medium text-foreground">
                        <span className="mr-2" style={{ color: cat.color }}>●</span>
                        {cat.label}
                      </td>
                      <td className="p-4 text-muted-foreground max-w-md truncate">
                        {Object.values(cat.issues).slice(0, 4).join(' · ')}
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Ingesting
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <Link 
                          href={`/feed?category=${cat.id}`} 
                          className="font-medium text-foreground hover:underline inline-flex items-center gap-1"
                        >
                          View Signals
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Security & Integrity Footer Panel */}
        <div className="border border-border/40 bg-muted/15 p-4 rounded flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-[11px] text-muted-foreground font-mono">
          <span className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-foreground" />
            GDPR Compliant & Fully Anonymous. Raw text records are scrubbed of PII prior to database entry.
          </span>
          <span className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-foreground" />
            Vercel Edge API · Supabase DB · Gemini 2.0 Flash
          </span>
        </div>

      </div>
    </div>
  );
}
