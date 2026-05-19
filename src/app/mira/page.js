'use client';
import { useState, useEffect } from 'react';
import { CATEGORIES, CATEGORY_LIST, SEVERITY_LEVELS } from '@/lib/categories';
import { timeAgo, formatNumber, cn } from '@/lib/utils';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { 
  LogOut, 
  Download, 
  BarChart3, 
  MessageSquare, 
  AlertTriangle, 
  Activity,
  Layers,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Inbox
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';

export default function AdminPage() {
  const [problems, setProblems] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('problems');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const supabase = createClient();
  const router = useRouter();

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      router.push('/mira/login');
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
          const res = await fetch('/api/mira/feedback');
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
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(p => 
      p.suggested_title?.toLowerCase().includes(q) || 
      p.original_text?.toLowerCase().includes(q)
    );
  }
  filtered.sort((a, b) => getPriorityScore(b) - getPriorityScore(a));

  const totalProblems = problems.length;
  const totalVotes = problems.reduce((s, p) => s + p.vote_count, 0);
  const highSeverity = problems.filter(p => p.severity === 'high').length;
  const avgConfidence = problems.length ? (problems.reduce((s, p) => s + (p.confidence || 0), 0) / problems.length * 100).toFixed(0) : 0;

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

  const sourceStats = problems.reduce((acc, p) => {
    const src = p.major_outfit_source || 'Direct Channel';
    acc[src] = (acc[src] || 0) + 1;
    return acc;
  }, {});

  const totalWithSource = Object.values(sourceStats).reduce((a, b) => a + b, 0);
  const sortedSources = Object.entries(sourceStats)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  useEffect(() => {
    // Phase 4: Administrative Security Protocols
    const preventCapture = (e) => {
      if (e.key === 'PrintScreen' || (e.ctrlKey && e.key === 'p')) {
        e.preventDefault();
        alert('Mira Security: Screen capture and printing are restricted in the Intelligence Center.');
      }
    };
    
    const preventContextMenu = (e) => e.preventDefault();

    window.addEventListener('keydown', preventCapture);
    window.addEventListener('contextmenu', preventContextMenu);
    
    return () => {
      window.removeEventListener('keydown', preventCapture);
      window.removeEventListener('contextmenu', preventContextMenu);
    };
  }, []);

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
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
      
      <main className="container pt-16 pb-24">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-2 text-primary font-bold text-xs tracking-[0.2em] uppercase">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Mira Intelligence Center
            </div>
            <h1 className="text-5xl font-black tracking-tighter">Manufacturing Signals</h1>
            <p className="text-muted-foreground text-xl leading-relaxed font-medium">
              Real-time clustering of quality issues and demand-side failures across the apparel lifecycle.
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <Button variant="outline" size="lg" onClick={exportCSV} className="gap-2 border-border/50 font-bold hover:bg-muted/50 h-12 px-6">
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
            <Button variant="destructive" size="lg" onClick={handleLogout} className="gap-2 font-bold shadow-lg shadow-destructive/20 h-12 px-6">
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </div>


        {/* Source Distribution Panel (New Intelligence Component) */}
        {activeTab === 'problems' && problems.length > 0 && (
          <div className="mb-12 animate-in fade-in slide-in-from-top-4 duration-1000 delay-150">
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground mb-6 flex items-center gap-2">
              <Layers className="w-3 h-3" />
              Source Channel Distribution
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {sortedSources.map(([source, count], idx) => (
                <div key={source} className="bg-card/30 border border-border/40 p-4 rounded-2xl hover:border-primary/30 transition-all group">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">{source}</span>
                    <span className="text-[10px] font-bold text-primary">{((count / totalWithSource) * 100).toFixed(0)}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted/30 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-1000" 
                      style={{ width: `${(count / totalWithSource) * 100}%`, transitionDelay: `${idx * 100}ms` }} 
                    />
                  </div>
                  <div className="mt-2 text-lg font-black tracking-tighter">{count} <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Signals</span></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Total Signals', value: totalProblems, icon: Layers, color: 'text-primary', bg: 'bg-primary/10', trend: '+12%' },
            { label: 'Community Votes', value: formatNumber(totalVotes), icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-500/10', badge: 'Active' },
            { label: 'Critical Alerts', value: highSeverity, icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-500/10', badge: 'Urgent' },
            { label: 'AI Confidence', value: `${avgConfidence}%`, icon: CheckCircle2, color: 'text-blue-500', bg: 'bg-blue-500/10', badge: 'Reliable' }
          ].map((stat, i) => (
            <Card key={i} className="border-border/50 bg-card/50 shadow-md hover:shadow-xl transition-all duration-300 group">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className={cn("p-3 rounded-2xl transition-transform group-hover:scale-110 duration-300", stat.bg)}>
                    <stat.icon className={cn("w-6 h-6", stat.color)} />
                  </div>
                  {stat.trend && <Badge variant="secondary" className="font-black text-[10px] tracking-widest">{stat.trend}</Badge>}
                  {stat.badge && <Badge variant="outline" className={cn("font-black text-[10px] tracking-widest border-current/20", stat.color)}>{stat.badge}</Badge>}
                </div>
                <div className="text-4xl font-black tracking-tighter mb-1">{stat.value}</div>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div 
          role="tablist" 
          aria-label="Mira Dashboard navigation" 
          className="flex items-center gap-2 p-1.5 bg-muted/40 rounded-2xl w-fit mb-10 border border-border/20"
        >
          <button 
            id="tab-problems"
            role="tab"
            aria-selected={activeTab === 'problems'}
            aria-controls="panel-problems"
            onClick={() => setActiveTab('problems')}
            className={cn(
              "flex items-center gap-3 px-6 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all",
              activeTab === 'problems' ? "bg-background text-primary shadow-xl" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <BarChart3 className="w-4 h-4" />
            Signals
          </button>
          <button 
            id="tab-feedback"
            role="tab"
            aria-selected={activeTab === 'feedback'}
            aria-controls="panel-feedback"
            onClick={() => setActiveTab('feedback')}
            className={cn(
              "flex items-center gap-3 px-6 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all",
              activeTab === 'feedback' ? "bg-background text-primary shadow-xl" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <MessageSquare className="w-4 h-4" />
            Feedback
          </button>
        </div>

        {/* Content Area */}
        {activeTab === 'problems' ? (
          <div 
            id="panel-problems"
            role="tabpanel"
            aria-labelledby="tab-problems"
            className="space-y-8 animate-in fade-in duration-500"
          >
            {/* Toolbar */}
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="relative flex-1 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <label htmlFor="search-input" className="sr-only">Search signals</label>
                <Input 
                  id="search-input"
                  placeholder="Filter signals by title or original text..." 
                  className="pl-12 h-14 bg-card/50 border-border/50 text-base font-medium rounded-2xl shadow-sm focus:shadow-xl transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex gap-4">
                <div className="relative min-w-[220px]">
                  <Filter className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <select 
                    aria-label="Filter by category"
                    className="flex h-14 w-full items-center justify-between rounded-2xl border border-border/50 bg-card/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 pl-12 font-bold appearance-none"
                    value={categoryFilter} 
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    {CATEGORY_LIST.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
                <div className="relative min-w-[180px]">
                  <Activity className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <select 
                    aria-label="Filter by status"
                    className="flex h-14 w-full items-center justify-between rounded-2xl border border-border/50 bg-card/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 pl-12 font-bold appearance-none"
                    value={statusFilter} 
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="open">Open</option>
                    <option value="noted">Noted</option>
                    <option value="in_progress">In Progress</option>
                    <option value="solved">Solved</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Signals Table */}
            <Card className="border-border/40 shadow-2xl rounded-3xl overflow-hidden bg-card/20 backdrop-blur-sm">
              <Table>
                <TableHeader className="bg-muted/50 border-b border-border/40">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="py-6 px-8 text-xs font-black uppercase tracking-[0.15em] text-muted-foreground w-[40%]">Intelligence Signal</TableHead>
                    <TableHead className="text-xs font-black uppercase tracking-[0.15em] text-muted-foreground">Context & Source</TableHead>
                    <TableHead className="text-xs font-black uppercase tracking-[0.15em] text-muted-foreground">Impact</TableHead>
                    <TableHead className="text-xs font-black uppercase tracking-[0.15em] text-muted-foreground">Control</TableHead>
                    <TableHead className="text-right py-6 px-8 text-xs font-black uppercase tracking-[0.15em] text-muted-foreground">Timeline</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-64 text-center">
                        <div className="flex flex-col items-center justify-center gap-4">
                          <Activity className="w-12 h-12 text-primary animate-spin opacity-20" />
                          <p className="text-muted-foreground font-black uppercase tracking-widest text-xs">Parsing clusters...</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-64 text-center">
                        <div className="flex flex-col items-center justify-center gap-4 opacity-40">
                          <Inbox className="w-12 h-12 text-muted-foreground" />
                          <p className="text-muted-foreground font-black uppercase tracking-widest text-xs">No matching signals found</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : filtered.map(p => (
                    <TableRow key={p.id} className="group hover:bg-muted/30 transition-colors border-b border-border/10 last:border-0">
                      <TableCell className="py-8 px-8">
                        <div className="space-y-3">
                          <div className="font-black text-xl leading-[1.1] tracking-tight group-hover:text-primary transition-colors">
                            {p.suggested_title}
                          </div>
                          <div className="text-sm text-muted-foreground font-medium line-clamp-2 max-w-xl leading-relaxed italic">
                            "{p.original_text}"
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="font-black text-[10px] uppercase tracking-wider h-6 border-current/20" style={{ borderColor: CATEGORIES[p.category]?.color + '40', color: CATEGORIES[p.category]?.color }}>
                              {CATEGORIES[p.category]?.label}
                            </Badge>
                            <div className={cn(
                              "w-fit px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest",
                              p.severity === 'high' ? "bg-red-500/10 text-red-500" : 
                              p.severity === 'medium' ? "bg-amber-500/10 text-amber-500" : 
                              "bg-emerald-500/10 text-emerald-500"
                            )}>
                              {p.severity} Priority
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                             <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 bg-muted/30 px-2 py-1 rounded">
                               Source: <span className="text-foreground">{p.major_outfit_source || 'Direct Channel'}</span>
                             </div>
                             <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 bg-muted/30 px-2 py-1 rounded">
                               {p.city}, {p.state}
                             </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 font-black text-xl">
                            {p.vote_count}
                            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Votes</span>
                          </div>
                          <div className="text-[10px] font-bold text-muted-foreground uppercase opacity-50">
                            Impact Score: {(getPriorityScore(p)).toFixed(0)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <select 
                          value={p.status} 
                          aria-label={`Update status for signal: ${p.suggested_title || p.id}`}
                          className="flex h-10 w-[140px] items-center justify-between rounded-lg border border-border/50 bg-background/50 px-3 py-2 text-[10px] font-black tracking-widest ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 group-hover:border-primary/50 uppercase transition-all"
                          onChange={(e) => updateStatus(p.id, e.target.value)}
                        >
                          <option value="open">OPEN</option>
                          <option value="noted">NOTED</option>
                          <option value="in_progress">IN PROGRESS</option>
                          <option value="solved">SOLVED</option>
                        </select>
                      </TableCell>
                      <TableCell className="py-8 px-8 text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {timeAgo(p.created_at)}
                          </div>
                          <div className="text-[10px] font-bold text-muted-foreground/40 uppercase">
                            ID: {p.id.slice(0, 8)}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        ) : (
          <div 
            id="panel-feedback"
            role="tabpanel"
            aria-labelledby="tab-feedback"
            className="space-y-8 animate-in fade-in duration-500"
          >
             <Card className="border-border/40 shadow-2xl rounded-3xl overflow-hidden bg-card/20 backdrop-blur-sm">
              <Table>
                <TableHeader className="bg-muted/50 border-b border-border/40">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="py-6 px-8 text-xs font-black uppercase tracking-[0.15em] text-muted-foreground w-[55%]">User Voice</TableHead>
                    <TableHead className="text-xs font-black uppercase tracking-[0.15em] text-muted-foreground">Classification</TableHead>
                    <TableHead className="text-xs font-black uppercase tracking-[0.15em] text-muted-foreground">Origin</TableHead>
                    <TableHead className="text-right py-6 px-8 text-xs font-black uppercase tracking-[0.15em] text-muted-foreground">Timeline</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-64 text-center">
                        <div className="flex flex-col items-center justify-center gap-4">
                          <MessageSquare className="w-12 h-12 text-primary animate-pulse opacity-20" />
                          <p className="text-muted-foreground font-black uppercase tracking-widest text-xs">Syncing feedback...</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : feedback.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-64 text-center">
                        <div className="flex flex-col items-center justify-center gap-4 opacity-40">
                          <Inbox className="w-12 h-12 text-muted-foreground" />
                          <p className="text-muted-foreground font-black uppercase tracking-widest text-xs">Inbox clear</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : feedback.map(f => (
                    <TableRow key={f.id} className="hover:bg-muted/30 transition-colors border-b border-border/10 last:border-0">
                      <TableCell className="py-8 px-8">
                        <p className="text-base leading-relaxed font-bold max-w-2xl">{f.message}</p>
                        {f.screenshot && (
                           <div className="mt-4 p-2 bg-muted/20 rounded-lg border border-border/10 w-fit">
                             <span className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-1">Attached Evidence</span>
                             <img src={f.screenshot} className="max-h-40 rounded border border-border/20 shadow-sm" alt="Feedback screenshot" />
                           </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-black text-[10px] uppercase tracking-[0.2em] px-3 py-1">
                          {f.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-2">
                          <div className="text-xs font-black uppercase tracking-widest">{f.purchase_location || 'General'}</div>
                          <div className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">Path: {f.page}</div>
                        </div>
                      </TableCell>
                      <TableCell className="py-8 px-8 text-right">
                         <div className="flex items-center justify-end gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {timeAgo(f.created_at)}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
