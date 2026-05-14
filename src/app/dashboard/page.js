'use client';
import { useState, useEffect } from 'react';
import { CATEGORY_LIST } from '@/lib/categories';
import { cn, formatNumber } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Layers, Activity, TrendingUp, CheckCircle2, ChevronRight, BarChart3, ShieldCheck } from 'lucide-react';

export default function DashboardPage() {
  const [breakdown, setBreakdown] = useState({});
  const [stats, setStats] = useState({ totalProblems: 0, totalVotes: 0, categories: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/problems?limit=200');
        const data = await res.json();
        const problems = data.problems || [];

        const bd = {};
        let totalVotes = 0;
        problems.forEach(p => {
          if (!bd[p.category]) bd[p.category] = { count: 0, votes: 0, issues: {}, topProblem: null };
          bd[p.category].count++;
          bd[p.category].votes += p.vote_count;
          totalVotes += p.vote_count;
          bd[p.category].issues[p.issue_type] = (bd[p.category].issues[p.issue_type] || 0) + 1;
          if (!bd[p.category].topProblem || p.vote_count > bd[p.category].topProblem.vote_count) {
            bd[p.category].topProblem = p;
          }
        });

        setBreakdown(bd);
        setStats({ totalProblems: problems.length, totalVotes, categories: Object.keys(bd).length });
      } catch (err) { console.error(err); }
      setLoading(false);
    }
    load();
  }, []);

  const maxCount = Math.max(...Object.values(breakdown).map(b => b.count), 1);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      {/* Subtle background decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px]" />
      </div>

      <main className="container flex-1 pt-32 pb-24 relative z-10">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-foreground rounded-xl shadow-lg">
                <ShieldCheck className="w-5 h-5 text-background" />
              </div>
              <div className="flex items-center gap-2 text-primary font-black text-[10px] tracking-[0.3em] uppercase italic">
                <TrendingUp className="w-3 h-3" />
                Live Intelligence
              </div>
            </div>
            <div className="space-y-1">
              <h1 className="text-5xl font-black tracking-tighter uppercase italic">
                Data <span className="text-primary">Hub</span>
              </h1>
              <p className="text-muted-foreground font-medium tracking-tight text-lg">
                High-fidelity overview of apparel signals across the territory.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="h-10 px-4 rounded-xl border-border/50 bg-card/50 backdrop-blur-md font-bold text-xs uppercase tracking-widest">
              Network Active
            </Badge>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
          <Card className="border-border/50 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.05)] bg-card/80 backdrop-blur-xl rounded-2xl overflow-hidden group hover:border-primary/30 transition-all">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-foreground rounded-xl group-hover:scale-110 transition-transform">
                  <Layers className="w-6 h-6 text-background" />
                </div>
                <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-none font-black text-[10px] tracking-widest uppercase px-3 py-1">
                  Inbound
                </Badge>
              </div>
              <div className="text-5xl font-black tracking-tighter mb-1 italic">{stats.totalProblems}</div>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] ml-1">Signals Captured</p>
            </CardContent>
          </Card>
          
          <Card className="border-border/50 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.05)] bg-card/80 backdrop-blur-xl rounded-2xl overflow-hidden group hover:border-primary/30 transition-all">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-foreground rounded-xl group-hover:scale-110 transition-transform">
                  <Activity className="w-6 h-6 text-background" />
                </div>
                <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-none font-black text-[10px] tracking-widest uppercase px-3 py-1">
                  Validated
                </Badge>
              </div>
              <div className="text-5xl font-black tracking-tighter mb-1 italic">{formatNumber(stats.totalVotes)}</div>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] ml-1">Total Confirmations</p>
            </CardContent>
          </Card>
          
          <Card className="border-border/50 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.05)] bg-card/80 backdrop-blur-xl rounded-2xl overflow-hidden group hover:border-primary/30 transition-all sm:col-span-2 lg:col-span-1">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-foreground rounded-xl group-hover:scale-110 transition-transform">
                  <BarChart3 className="w-6 h-6 text-background" />
                </div>
                <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-none font-black text-[10px] tracking-widest uppercase px-3 py-1">
                  Clusters
                </Badge>
              </div>
              <div className="text-5xl font-black tracking-tighter mb-1 italic">{stats.categories}</div>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] ml-1">Active Segments</p>
            </CardContent>
          </Card>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
            <div className="h-[400px] bg-muted/20 rounded-3xl border border-border/50" />
            <div className="space-y-4">
              <div className="h-12 bg-muted/20 rounded-xl" />
              <div className="h-12 bg-muted/20 rounded-xl w-[80%]" />
              <div className="h-12 bg-muted/20 rounded-xl w-[60%]" />
            </div>
          </div>
        ) : (
          <div className="space-y-20 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
            {/* Category Analysis */}
            <section className="space-y-8">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="text-2xl font-black tracking-tight uppercase italic">Signal Density</h2>
                  <p className="text-sm text-muted-foreground font-medium">Quantifying distribution across apparel clusters.</p>
                </div>
                <div className="hidden sm:block h-px flex-1 bg-border/30 mx-8" />
                <Badge variant="outline" className="font-black text-[10px] tracking-widest uppercase py-1 border-primary/20 text-primary italic">Live Telemetry</Badge>
              </div>
              
              <Card className="border-border/50 bg-card/40 backdrop-blur-sm rounded-3xl overflow-hidden">
                <CardContent className="p-8 md:p-12 space-y-10">
                  {CATEGORY_LIST.map(cat => {
                    const data = breakdown[cat.id];
                    if (!data) return null;
                    const pct = (data.count / maxCount) * 100;
                    return (
                      <div key={cat.id} className="space-y-4 group">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                            <span className="font-black tracking-tight uppercase italic text-sm">{cat.label}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-[10px] font-black tracking-widest uppercase text-muted-foreground/60">{data.count} Signals</span>
                            <span className="font-mono text-xs font-bold text-primary">{Math.round(pct)}%</span>
                          </div>
                        </div>
                        <div className="h-3 bg-muted/30 rounded-full overflow-hidden p-0.5 border border-border/20">
                          <div 
                            className="h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_12px_-2px_rgba(0,0,0,0.1)]" 
                            style={{ width: `${pct}%`, backgroundColor: cat.color }} 
                          />
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </section>

            {/* High-Signal Grid */}
            <section className="space-y-8">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h2 className="text-2xl font-black tracking-tight uppercase italic">Critical Anomalies</h2>
                  <p className="text-sm text-muted-foreground font-medium">Top prioritized issues requiring immediate analysis.</p>
                </div>
                <div className="hidden sm:block h-px flex-1 bg-border/30 mx-8" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {CATEGORY_LIST.map(cat => {
                  const data = breakdown[cat.id];
                  if (!data?.topProblem) return null;
                  const p = data.topProblem;
                  return (
                    <Card key={cat.id} className="group border-border/50 bg-card/60 backdrop-blur-md hover:bg-card hover:border-primary/40 transition-all duration-500 rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1">
                      <CardHeader className="pb-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-[9px] font-black uppercase tracking-[0.2em] h-6 px-3 rounded-lg border-primary/20 text-primary italic">
                            {cat.label}
                          </Badge>
                          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-primary/10 text-primary rounded-lg text-xs font-black italic">
                            <TrendingUp className="w-3 h-3" />
                            {p.vote_count}
                          </div>
                        </div>
                        <CardTitle className="text-xl font-black tracking-tighter leading-tight group-hover:text-primary transition-colors italic uppercase">
                          {p.suggested_title || p.translated_text}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground/80 line-clamp-3 leading-relaxed font-medium">
                          {p.translated_text}
                        </p>
                      </CardContent>
                      <CardFooter className="pt-2">
                        <div className="w-full flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-primary opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 italic">
                          <span>Intelligence Report</span>
                          <ChevronRight className="w-3 h-3" />
                        </div>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>
      
      {/* Footer Branding */}
      <footer className="container py-12 border-t border-border/30 relative z-10">
        <div className="flex flex-col items-center gap-4">
          <p className="text-[10px] text-muted-foreground/40 font-black uppercase tracking-[0.4em] italic text-center">
            Prolve System Intelligence • Authorized Access Only
          </p>
        </div>
      </footer>
    </div>
  );
}

