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
  CheckCircle2,
  Clock,
  TrendingUp,
  Inbox,
  Lock,
  ChevronDown,
  Sparkles,
  ShoppingBag,
  MapPin,
  Trash2,
  X,
  SquareCheck,
  Square,
} from 'lucide-react';
import { CHANGELOG_ITEMS } from './changelogData';
import ThemeToggle from '@/components/ThemeToggle';

function AnalyticsDrawer({ isOpen, onClose, problems }) {
  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const total = problems.length;
  
  // 1. Calculate categories distribution
  const categoryCounts = problems.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});

  const categoryData = Object.entries(categoryCounts).map(([cat, count]) => ({
    cat,
    count,
    label: CATEGORIES[cat]?.label || cat,
    color: CATEGORIES[cat]?.color || '#cbd5e1',
    percent: total ? (count / total) * 100 : 0
  })).sort((a, b) => b.count - a.count);

  // 2. Calculate severity breakdown
  const severityCounts = problems.reduce((acc, p) => {
    acc[p.severity] = (acc[p.severity] || 0) + 1;
    return acc;
  }, { high: 0, medium: 0, low: 0 });

  // 3. SVG Donut calculation
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end animate-fade-in" role="dialog" aria-modal="true" aria-label="Analytics Insights Drawer">
      {/* Backdrop overlay */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity duration-300 ease-in-out opacity-100"
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-card border-l border-border h-full shadow-2xl flex flex-col z-10 animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border/40">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            <div>
              <h2 className="text-sm font-bold tracking-tight text-foreground uppercase font-serif">MIRA System Analytics</h2>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Defect Distributions & Severities</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg border border-border bg-muted/20 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close analytics drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Summary metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-border/60 bg-muted/20 space-y-1">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold block">Total Signals</span>
              <span className="text-xl font-bold font-serif">{total}</span>
            </div>
            <div className="p-4 rounded-xl border border-border/60 bg-muted/20 space-y-1">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold block">Total Votes</span>
              <span className="text-xl font-bold font-serif">
                {formatNumber(problems.reduce((s, p) => s + (p.vote_count || 0), 0))}
              </span>
            </div>
          </div>

          {/* Donut Chart Visual */}
          <div className="border border-border/50 rounded-2xl p-6 bg-muted/10 space-y-6">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider font-serif">Category Defect Share</h3>
            
            {total > 0 ? (
              <div className="relative flex justify-center items-center py-4">
                <svg viewBox="0 0 100 100" className="w-44 h-44">
                  {/* Gray background track */}
                  <circle cx="50" cy="50" r={radius} fill="transparent" stroke="var(--border)" strokeWidth="10" />
                  
                  {/* Slices */}
                  {categoryData.map((slice) => {
                    const strokeDasharray = `${(slice.percent / 100) * circumference} ${circumference}`;
                    const strokeDashoffset = circumference - (accumulatedPercent / 100) * circumference;
                    accumulatedPercent += slice.percent;
                    return (
                      <circle
                        key={slice.cat}
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="transparent"
                        stroke={slice.color}
                        strokeWidth="10"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        transform="rotate(-90 50 50)"
                        className="transition-all duration-300 hover:stroke-[12] cursor-pointer"
                        title={`${slice.label}: ${slice.count} (${slice.percent.toFixed(0)}%)`}
                      />
                    );
                  })}
                </svg>
                {/* Center text inside donut */}
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-bold tracking-tight font-serif">{total}</span>
                  <span className="text-[8px] text-muted-foreground uppercase font-bold tracking-wider">Entries</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-xs text-muted-foreground">No data available</div>
            )}

            {/* Category Data List */}
            <div className="space-y-3 pt-2">
              {categoryData.map((slice) => (
                <div key={slice.cat} className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-sans font-semibold">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: slice.color }} />
                      <span>{slice.label}</span>
                    </span>
                    <span className="text-muted-foreground">{slice.count} ({slice.percent.toFixed(0)}%)</span>
                  </div>
                  <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ width: `${slice.percent}%`, backgroundColor: slice.color }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Severity Stacked Profile Chart */}
          <div className="border border-border/50 rounded-2xl p-6 bg-muted/10 space-y-4">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider font-serif">Severity Profiles</h3>
            
            {total > 0 ? (
              <div className="space-y-4">
                {/* Stacked bar using SVG */}
                <svg viewBox="0 0 100 8" className="w-full h-2 rounded-full overflow-hidden">
                  {/* High Severity Segment */}
                  {(() => {
                    const highPercent = (severityCounts.high / total) * 100;
                    const medPercent = (severityCounts.medium / total) * 100;
                    const lowPercent = (severityCounts.low / total) * 100;

                    return (
                      <>
                        {severityCounts.high > 0 && (
                          <rect x="0" y="0" width={highPercent} height="8" fill="#EF4444" />
                        )}
                        {severityCounts.medium > 0 && (
                          <rect x={highPercent} y="0" width={medPercent} height="8" fill="#F59E0B" />
                        )}
                        {severityCounts.low > 0 && (
                          <rect x={highPercent + medPercent} y="0" width={lowPercent} height="8" fill="#10B981" />
                        )}
                      </>
                    );
                  })()}
                </svg>

                {/* Legend list */}
                <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground font-semibold">
                  <div className="space-y-0.5">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                      <span>High</span>
                    </span>
                    <span className="text-foreground text-xs block font-bold">
                      {severityCounts.high} <span className="text-[9px] font-medium text-muted-foreground">({((severityCounts.high / total) * 100).toFixed(0)}%)</span>
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      <span>Medium</span>
                    </span>
                    <span className="text-foreground text-xs block font-bold">
                      {severityCounts.medium} <span className="text-[9px] font-medium text-muted-foreground">({((severityCounts.medium / total) * 100).toFixed(0)}%)</span>
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      <span>Low</span>
                    </span>
                    <span className="text-foreground text-xs block font-bold">
                      {severityCounts.low} <span className="text-[9px] font-medium text-muted-foreground">({((severityCounts.low / total) * 100).toFixed(0)}%)</span>
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-xs text-muted-foreground">No data available</div>
            )}
          </div>

          {/* Status Breakdown (Open, Noted, In Progress, Solved) */}
          <div className="border border-border/50 rounded-2xl p-6 bg-muted/10 space-y-4">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider font-serif">Workflow Status Metrics</h3>
            {total > 0 ? (
              <div className="space-y-3">
                {['open', 'noted', 'in_progress', 'solved'].map((st) => {
                  const count = problems.filter(p => p.status === st).length;
                  const percent = (count / total) * 100;
                  const labelMap = {
                    open: 'Open / Unresolved',
                    noted: 'Noted / Under Review',
                    in_progress: 'Active Investigation',
                    solved: 'Solved / Resolution'
                  };
                  const colorMap = {
                    open: 'bg-red-500',
                    noted: 'bg-blue-500',
                    in_progress: 'bg-amber-500',
                    solved: 'bg-emerald-500'
                  };
                  return (
                    <div key={st} className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] font-sans font-semibold">
                        <span className="capitalize">{labelMap[st]}</span>
                        <span className="text-muted-foreground">{count} ({percent.toFixed(0)}%)</span>
                      </div>
                      <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${colorMap[st]}`} style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-6 text-xs text-muted-foreground">No workflow data available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChangelogTab() {
  const [expandedVersions, setExpandedVersions] = useState({});

  const toggleExpand = (version) => {
    setExpandedVersions(prev => ({
      ...prev,
      [version]: !prev[version]
    }));
  };

  return (
    <div className="border border-border rounded-2xl p-6 bg-card shadow-sm space-y-8 animate-fade-in">
      <div className="border-b border-border/40 pb-4">
        <h3 className="text-lg font-bold text-foreground font-serif">Project Update Ledger</h3>
        <p className="text-xs text-muted-foreground mt-1">Official release log and git ledger of the Prolve initiative.</p>
      </div>

      <div className="relative border-l border-border/60 ml-4 pl-6 space-y-10">
        {CHANGELOG_ITEMS.map((item) => {
          const isExpanded = !!expandedVersions[item.version];
          return (
            <div key={item.version} className="relative">
              {/* Timeline dot */}
              <div className="absolute -left-[33px] top-1.5 w-4 h-4 rounded-full border border-primary bg-background flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="px-2 py-0.5 rounded bg-primary/10 text-primary font-mono text-[9px] font-bold">
                    {item.version}
                  </span>
                  <h4 className="text-sm font-bold text-foreground font-serif">{item.title}</h4>
                  <span className="text-[10px] text-muted-foreground font-sans font-medium">{item.date}</span>
                </div>

                <ul className="list-disc list-inside space-y-1.5 pl-1 text-xs text-muted-foreground leading-relaxed">
                  {item.details.map((detail, dIdx) => (
                    <li key={dIdx} className="font-sans font-medium text-muted-foreground">
                      {detail}
                    </li>
                  ))}
                </ul>

                {/* Commits Section */}
                <div className="pt-1">
                  <button
                    onClick={() => toggleExpand(item.version)}
                    className="flex items-center gap-1 text-[9px] font-sans font-bold uppercase tracking-wider text-primary hover:text-primary/80 transition-colors"
                  >
                    <span>{isExpanded ? "Hide Commit Logs" : "Show Commit Logs"}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                  </button>

                  {isExpanded && (
                    <div className="mt-3 p-4 bg-muted/20 border border-border/40 rounded-xl space-y-2 font-mono text-[10px] text-muted-foreground leading-normal">
                      {item.commits.map((c) => (
                        <div key={c.hash} className="flex gap-2 items-start">
                          <span className="text-primary font-bold">{c.hash}</span>
                          <span className="text-foreground/80 font-bold shrink-0">[{c.author}]</span>
                          <span className="text-muted-foreground">{c.msg}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Confirmation Modal ─────────────────────────────────────────────────────
function ConfirmDeleteModal({ count, onConfirm, onCancel, isDeleting }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />
      {/* Card */}
      <div className="relative z-10 w-full max-w-sm bg-card border border-border rounded-2xl shadow-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20">
            <Trash2 className="w-5 h-5 text-red-600" />
          </div>
          <button
            onClick={onCancel}
            aria-label="Close"
            className="text-muted-foreground hover:text-foreground transition-colors mt-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <h2 id="delete-modal-title" className="text-base font-bold text-foreground font-serif">
            Delete {count === 1 ? '1 complaint' : `${count} complaints`}?
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            This action is <span className="font-semibold text-red-600">permanent</span> and
            cannot be undone. The selected {count === 1 ? 'complaint' : 'complaints'} and all
            associated votes will be removed from the database.
          </p>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted/30 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            id="confirm-delete-btn"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors disabled:opacity-60"
          >
            {isDeleting ? (
              <Activity className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            {isDeleting ? 'Deleting…' : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Complaint Detail Modal ───────────────────────────────────────────────────
function ComplaintDetailModal({ problem, onClose, onStatusChange }) {
  if (!problem) return null;

  const cat = CATEGORIES[problem.category];
  const severityLabel = problem.severity === 'high' ? 'Unwearable' : problem.severity === 'medium' ? 'Annoying' : 'Mild Defect';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className="fixed inset-0 z-[9990] flex items-center justify-center p-4 overflow-y-auto"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Card */}
      <div className="relative z-10 w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl p-6 space-y-6 max-h-[90vh] overflow-y-auto font-sans">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-semibold bg-muted text-muted-foreground uppercase tracking-wider">
              <span className="mr-1" style={{ color: cat?.color || '#ccc' }}>●</span>
              {cat?.label || problem.category}
            </span>
            <h2 id="detail-modal-title" className="text-xl font-bold text-foreground font-serif leading-tight mt-1">
              "{problem.suggested_title}"
            </h2>
            <p className="text-[10px] font-mono text-muted-foreground uppercase">
              UUID: {problem.id}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close details"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Tabs / Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Complaint & Translation */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Original Text ({problem.detected_language || 'Detected'})</h3>
              <div className="bg-muted/30 border border-border/40 p-4 rounded-xl text-sm leading-relaxed text-foreground italic">
                "{problem.original_text}"
              </div>
            </div>

            {problem.translated_text && problem.translated_text !== problem.original_text && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">English Translation</h3>
                <div className="bg-primary/5 border border-primary/10 p-4 rounded-xl text-sm leading-relaxed text-foreground">
                  "{problem.translated_text}"
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Metadata & Actions */}
          <div className="space-y-4 border-t md:border-t-0 md:border-l border-border/40 pt-4 md:pt-0 md:pl-6">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Metadata Profile</h3>
            
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-0.5">
                <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Severity</span>
                <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${
                  problem.severity === 'high' 
                    ? 'bg-red-500/10 text-red-600 border-red-500/20' 
                    : problem.severity === 'medium'
                    ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                    : 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                }`}>
                  {severityLabel} ({problem.severity})
                </span>
              </div>

              <div className="space-y-0.5">
                <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Status Action</span>
                <div className="relative w-fit min-w-[130px] mt-0.5">
                  <select 
                    value={problem.status} 
                    aria-label="Update status from detail modal"
                    className="appearance-none bg-card border border-border pl-2.5 pr-8 py-1 rounded-lg text-[11px] font-semibold uppercase tracking-wider cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary w-full"
                    onChange={(e) => onStatusChange(problem.id, e.target.value)}
                  >
                    <option value="open">OPEN</option>
                    <option value="noted">NOTED</option>
                    <option value="in_progress">IN PROGRESS</option>
                    <option value="solved">SOLVED</option>
                  </select>
                  <ChevronDown className="w-3 h-3 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Votes / Priority</span>
                <div className="font-semibold text-foreground">
                  {problem.vote_count} votes <span className="text-muted-foreground font-normal font-sans">/ Score: {((problem.vote_count || 0) * (SEVERITY_LEVELS[problem.severity]?.weight || 1)).toFixed(0)}</span>
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Outfit Channel</span>
                <div className="font-semibold text-foreground flex items-center gap-1 font-sans">
                  <ShoppingBag className="w-3.5 h-3.5 text-primary shrink-0" />
                  {problem.major_outfit_source || 'Direct'}
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Origin Location</span>
                <div className="font-semibold text-foreground flex items-center gap-1 font-sans">
                  <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                  {[problem.city, problem.state].filter(Boolean).join(', ') || 'Global'}
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Submission Date</span>
                <div className="font-medium text-foreground flex items-center gap-1 font-sans">
                  <Clock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  {new Date(problem.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Language / AI Confidence</span>
                <div className="font-semibold text-foreground">
                  {(problem.detected_language || 'unknown').toUpperCase()} / {(parseFloat(problem.confidence) * 100 || 0).toFixed(0)}%
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-muted-foreground block text-[10px] uppercase font-semibold">AI Classifications</span>
                <div className="text-foreground">
                  <span className="font-semibold">Type:</span> {problem.issue_type || 'N/A'} <span className="text-[10px] text-muted-foreground">({problem.sentiment || 'neutral'})</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end pt-3 border-t border-border/40">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted/30 transition-colors shadow-sm"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [problems, setProblems] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('problems');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(false);
  // ── Deletion state
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [deleteModal, setDeleteModal] = useState({ open: false, ids: [] });
  const [isDeleting, setIsDeleting] = useState(false);
  const [detailModal, setDetailModal] = useState({ open: false, problem: null });
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  const handleDetailStatusChange = async (id, status) => {
    await updateStatus(id, status);
    setDetailModal(prev => {
      if (prev.problem && prev.problem.id === id) {
        return { ...prev, problem: { ...prev.problem, status } };
      }
      return prev;
    });
  };

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      router.push('/mira/login');
      router.refresh();
    }
  }

  const loadData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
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
    if (showLoading) setLoading(false);
  };

  useEffect(() => {
    loadData(true);
  }, [activeTab]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      loadData(false);
    }, 30000);
    return () => clearInterval(interval);
  }, [autoRefresh, activeTab]);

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
  if (locationFilter) {
    const loc = locationFilter.toLowerCase();
    filtered = filtered.filter(p => 
      p.city?.toLowerCase().includes(loc) || 
      p.state?.toLowerCase().includes(loc)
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

  async function bulkUpdateStatus(ids, status) {
    const prevProblems = problems;
    // Optimistically update client state
    setProblems(prev => prev.map(p => ids.includes(p.id) ? { ...p, status } : p));
    setSelectedIds(new Set()); // Clear selection

    try {
      const res = await fetch('/api/mira/complaints', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, status }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Update failed');
      }
    } catch (err) {
      console.error('[mira] bulk status update error:', err);
      // Rollback on failure
      setProblems(prevProblems);
      setSelectedIds(new Set(ids));
      alert(`Failed to update status: ${err.message}`);
    }
  }

  // ── Selection helpers ──────────────────────────────────────────────────
  function toggleSelect(id) {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selectedIds.size === filtered.length && filtered.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(p => p.id)));
    }
  }

  function openDeleteModal(ids) {
    setDeleteModal({ open: true, ids });
  }

  async function executeDelete() {
    const { ids } = deleteModal;
    setIsDeleting(true);
    // Optimistic update
    const prevProblems = problems;
    setProblems(prev => prev.filter(p => !ids.includes(p.id)));
    setSelectedIds(prev => {
      const next = new Set(prev);
      ids.forEach(id => next.delete(id));
      return next;
    });

    try {
      const res = await fetch('/api/mira/complaints', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Delete failed');
      }
    } catch (err) {
      console.error('[mira] delete error:', err);
      // Rollback on failure
      setProblems(prevProblems);
      setSelectedIds(new Set(ids));
      alert(`Failed to delete: ${err.message}`);
    } finally {
      setIsDeleting(false);
      setDeleteModal({ open: false, ids: [] });
    }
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
    const headers = [
      'Title', 
      'Category', 
      'Severity', 
      'Votes', 
      'Status', 
      'Source', 
      'Date', 
      'Original Text', 
      'Translation', 
      'City', 
      'State', 
      'Sentiment', 
      'Confidence'
    ];
    const escapeCSV = (val) => {
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    const rows = filtered.map(p => [
      p.suggested_title || 'Feedback Entry', 
      p.category, 
      p.severity, 
      p.vote_count, 
      p.status, 
      p.major_outfit_source || 'Unknown', 
      p.created_at,
      p.original_text || '',
      p.translated_text || '',
      p.city || '',
      p.state || '',
      p.sentiment || 'neutral',
      p.confidence !== undefined ? String(p.confidence) : '0.8'
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.map(escapeCSV).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `prolve-admin-export.csv`;
    a.click();
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20 flex flex-col justify-between">
      
      <div>
        {/* MA-1: Admin Navigation Bar — buttons collapse behind hamburger on mobile */}
        <header className="fixed top-0 z-50 w-full border-b border-border/45 bg-background/95 backdrop-blur-sm">
          <div className="container max-w-6xl px-4 sm:px-6 mx-auto flex h-16 items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className="w-5 h-5 text-primary shrink-0" />
              <div className="flex flex-col -space-y-0.5 min-w-0">
                <span className="text-sm font-bold tracking-tight text-foreground uppercase font-serif">PROLVE MIRA</span>
                {/* G-4: Increased from text-[8px] for legibility */}
                <span className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase hidden sm:block">Moderation &amp; Insights</span>
              </div>
            </div>

            {/* Desktop: all buttons visible */}
            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle variant="outline" className="h-8 w-8 bg-card border-border hover:bg-muted/50" />
              <button 
                onClick={() => setAutoRefresh(prev => !prev)} 
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 border px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shadow-sm h-8",
                  autoRefresh 
                    ? "bg-primary/10 border-primary/20 text-primary hover:bg-primary/20" 
                    : "border-border bg-card hover:border-primary hover:text-primary text-muted-foreground"
                )}
              >
                <Activity className={cn("w-3.5 h-3.5", autoRefresh && "animate-pulse")} />
                <span>{autoRefresh ? 'Live Active' : 'Live Sync'}</span>
              </button>
              <button 
                onClick={() => setIsAnalyticsOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 border border-border bg-card hover:border-primary hover:text-primary px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground transition-colors shadow-sm h-8"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Analytics</span>
              </button>
              <button 
                onClick={exportCSV} 
                className="inline-flex items-center justify-center gap-1.5 border border-border bg-card hover:border-primary hover:text-primary px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground transition-colors shadow-sm h-8"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button 
                onClick={handleLogout} 
                className="inline-flex items-center justify-center gap-1.5 border border-red-200 bg-red-500/5 hover:bg-red-500/10 hover:border-red-300 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 transition-colors shadow-sm h-8"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* MA-1 Mobile: compact action row — show only critical actions */}
            <div className="flex md:hidden items-center gap-2">
              <ThemeToggle variant="outline" className="h-8 w-8 bg-card border-border hover:bg-muted/50" />
              <button 
                onClick={() => setIsAnalyticsOpen(true)}
                className="inline-flex items-center justify-center gap-1 border border-border bg-card px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted-foreground h-8"
                aria-label="Open analytics"
              >
                <BarChart3 className="w-4 h-4" />
              </button>
              <button 
                onClick={exportCSV} 
                className="inline-flex items-center justify-center gap-1 border border-border bg-card px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted-foreground h-8"
                aria-label="Export CSV"
              >
                <Download className="w-4 h-4" />
              </button>
              <button 
                onClick={handleLogout} 
                className="inline-flex items-center justify-center gap-1 border border-red-200 bg-red-500/5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 h-8"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="container max-w-6xl px-4 sm:px-6 mx-auto pt-24 pb-16 space-y-8">
          {/* MA-8: Mobile experience warning banner */}
          <div className="md:hidden flex items-start gap-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>For the best MIRA experience, use a desktop browser. Some features may be harder to use on smaller screens.</span>
          </div>
          
          {/* Section Header */}
          <div className="space-y-2 border-b border-border/40 pb-6">
            <span className="text-xs font-semibold text-primary uppercase tracking-wider block">
              System Console
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-serif">
              Moderation & Insights Console
            </h1>
            <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
              Review submitted clothing frustrations, monitor voting validation weights, and inspect user feedback metrics.
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center border-b border-border/40 w-full gap-6 mb-6">
            <button 
              id="tab-problems"
              role="tab"
              aria-selected={activeTab === 'problems'}
              aria-controls="panel-problems"
              onClick={() => setActiveTab('problems')}
              className={`flex items-center gap-2 pb-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all ${
                activeTab === 'problems' 
                  ? 'border-primary text-primary' 
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Frustrations ({problems.length})</span>
            </button>
            <button 
              id="tab-feedback"
              role="tab"
              aria-selected={activeTab === 'feedback'}
              aria-controls="panel-feedback"
              onClick={() => setActiveTab('feedback')}
              className={`flex items-center gap-2 pb-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all ${
                activeTab === 'feedback' 
                  ? 'border-primary text-primary' 
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Feedback ({feedback.length})</span>
            </button>
            <button 
              id="tab-changelog"
              role="tab"
              aria-selected={activeTab === 'changelog'}
              aria-controls="panel-changelog"
              onClick={() => setActiveTab('changelog')}
              className={`flex items-center gap-2 pb-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all ${
                activeTab === 'changelog' 
                  ? 'border-primary text-primary' 
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>System Changelog</span>
            </button>
          </div>

          {/* MA-2: Overview Metrics Grid — 2-col on mobile, 4-col on lg */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Total Frustrations', value: totalProblems, icon: BarChart3, color: 'text-foreground' },
              { label: 'Community Votes', value: formatNumber(totalVotes), icon: TrendingUp, color: 'text-emerald-600' },
              { label: 'Critical Alerts', value: highSeverity, icon: AlertTriangle, color: 'text-amber-600' },
              { label: 'AI Confidence', value: `${avgConfidence}%`, icon: CheckCircle2, color: 'text-primary' }
            ].map((stat, i) => (
              <div key={i} className="border border-border bg-card p-3 sm:p-5 rounded-2xl flex items-center justify-between shadow-sm">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-sans text-muted-foreground uppercase tracking-wider block font-semibold">
                    {stat.label}
                  </span>
                  <span className={`text-xl sm:text-2xl font-bold tracking-tight font-serif ${stat.color}`}>
                    {stat.value}
                  </span>
                </div>
                <div className="p-2.5 bg-muted/40 border border-border/20 rounded-xl">
                  <stat.icon className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            ))}
          </div>

          {/* MA-6: Source Distribution Panel — 2-col on mobile */}
          {activeTab === 'problems' && problems.length > 0 && (
            <div className="space-y-3">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-primary" />
                <span>Top Product Channels</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
                {sortedSources.map(([source, count]) => {
                  const percent = totalWithSource ? ((count / totalWithSource) * 100).toFixed(0) : 0;
                  return (
                    <div key={source} className="border border-border bg-card p-4 rounded-xl space-y-2 shadow-sm">
                      <div className="flex justify-between items-baseline text-[10px] font-sans">
                        <span className="text-muted-foreground font-semibold truncate max-w-[80%]">{source}</span>
                        <span className="text-foreground font-bold">{percent}%</span>
                      </div>
                      <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary transition-all duration-500" 
                          style={{ width: `${percent}%` }} 
                        />
                      </div>
                      <div className="text-xs font-bold font-sans">
                        {count} <span className="text-[9px] font-normal text-muted-foreground uppercase tracking-wider font-sans">signals</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active Tab Panel Content */}
          {activeTab === 'problems' ? (
            <div 
              id="panel-problems"
              role="tabpanel"
              aria-labelledby="tab-problems"
              className="space-y-6"
            >
              {/* MA-3: Filter toolbar — on mobile collapses to a simple column, on desktop is flex-row */}
              <div className="flex flex-col gap-3 bg-muted/20 border border-border p-3 sm:p-4 rounded-2xl text-xs">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <input 
                    id="search-input"
                    type="text"
                    placeholder="Search frustrations..." 
                    className="w-full bg-card border border-border pl-10 pr-4 py-2 rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary shadow-sm h-10 transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3">
                  {/* Category Filter */}
                  <div className="relative">
                    <select
                      value={categoryFilter} 
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="appearance-none bg-card border border-border px-3 py-2 pr-8 rounded-xl text-xs font-medium text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary shadow-sm h-10 w-full sm:w-auto sm:min-w-[160px]"
                      aria-label="Filter by category"
                    >
                      <option value="all">All Categories</option>
                      {CATEGORY_LIST.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* Status Filter */}
                  <div className="relative">
                    <select
                      value={statusFilter} 
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="appearance-none bg-card border border-border px-3 py-2 pr-8 rounded-xl text-xs font-medium text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary shadow-sm h-10 w-full sm:w-auto sm:min-w-[140px]"
                      aria-label="Filter by status"
                    >
                      <option value="all">All Statuses</option>
                      <option value="open">Open</option>
                      <option value="noted">Noted</option>
                      <option value="in_progress">In Progress</option>
                      <option value="solved">Solved</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* Location Filter */}
                  <div className="relative col-span-2 sm:col-auto">
                    <input
                      type="text"
                      placeholder="City or state..."
                      className="bg-card border border-border px-3.5 py-2 rounded-xl text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary shadow-sm h-10 w-full sm:w-auto sm:min-w-[150px]"
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* MA-4: Bulk Action Bar — flex-wrap so it doesn't overflow on mobile */}
              {selectedIds.size > 0 && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-red-500/5 border border-red-500/20 text-xs animate-fade-in"
                >
                  <div className="flex items-center gap-2 text-red-700 dark:text-red-400 font-semibold">
                    <SquareCheck className="w-4 h-4" />
                    <span>
                      {selectedIds.size} {selectedIds.size === 1 ? 'complaint' : 'complaints'} selected
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <select
                        aria-label="Bulk update status"
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            bulkUpdateStatus([...selectedIds], e.target.value);
                            e.target.value = "";
                          }
                        }}
                        className="appearance-none bg-card border border-border px-3 py-1.5 pr-8 rounded-lg text-[10px] font-semibold text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary shadow-sm h-8 min-w-[120px]"
                      >
                        <option value="" disabled>Update Status...</option>
                        <option value="open">Open</option>
                        <option value="noted">Noted</option>
                        <option value="in_progress">In Progress</option>
                        <option value="solved">Solved</option>
                      </select>
                      <ChevronDown className="w-3 h-3 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>

                    <button
                      onClick={() => setSelectedIds(new Set())}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground text-[10px] font-semibold transition-colors"
                    >
                      <X className="w-3 h-3" />
                      Deselect
                    </button>
                    <button
                      id="bulk-delete-btn"
                      onClick={() => openDeleteModal([...selectedIds])}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold transition-colors shadow-sm"
                    >
                      <Trash2 className="w-3 h-3" />
                      Delete ({selectedIds.size})
                    </button>
                  </div>
                </div>
              )}

              {/* Signals Grid Table */}
              <div className="hidden md:block border border-border rounded-2xl overflow-hidden shadow-sm bg-card">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-muted/40 border-b border-border font-sans text-muted-foreground text-[10px] uppercase tracking-wider font-semibold">
                        {/* Select-all checkbox */}
                        <th className="p-4 w-10">
                          <button
                            aria-label={selectedIds.size === filtered.length && filtered.length > 0 ? 'Deselect all' : 'Select all visible'}
                            onClick={toggleSelectAll}
                            className="text-muted-foreground hover:text-primary transition-colors"
                          >
                            {selectedIds.size === filtered.length && filtered.length > 0
                              ? <SquareCheck className="w-4 h-4 text-primary" />
                              : <Square className="w-4 h-4" />}
                          </button>
                        </th>
                        <th className="p-4 min-w-[280px]">Signal Detail</th>
                        <th className="p-4 min-w-[140px]">Cluster / Priority</th>
                        <th className="p-4 min-w-[120px]">Impact Metrics</th>
                        <th className="p-4 min-w-[140px]">Channel & Origin</th>
                        <th className="p-4 min-w-[140px]">Control Status</th>
                        <th className="p-4 text-right w-24">Age</th>
                        <th className="p-4 w-12"><span className="sr-only">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {loading ? (
                        <tr>
                          <td colSpan={8} className="p-12 text-center text-muted-foreground font-sans">
                            <Activity className="w-5 h-5 animate-spin mx-auto mb-2 opacity-50 text-primary" />
                            <span>Parsing pipeline clusters...</span>
                          </td>
                        </tr>
                      ) : filtered.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="p-12 text-center text-muted-foreground font-sans">
                            <Inbox className="w-5 h-5 mx-auto mb-2 opacity-40 text-primary" />
                            <span>No signals match criteria</span>
                          </td>
                        </tr>
                      ) : filtered.map(p => (
                        <tr
                          key={p.id}
                          className={`hover:bg-muted/10 transition-colors align-top ${
                            selectedIds.has(p.id) ? 'bg-red-500/5 border-l-2 border-l-red-400' : ''
                          }`}
                        >
                          {/* Row checkbox */}
                          <td className="p-4">
                            <button
                              aria-label={selectedIds.has(p.id) ? `Deselect complaint ${p.id.slice(0,8)}` : `Select complaint ${p.id.slice(0,8)}`}
                              onClick={() => toggleSelect(p.id)}
                              className="text-muted-foreground hover:text-primary transition-colors"
                            >
                              {selectedIds.has(p.id)
                                ? <SquareCheck className="w-4 h-4 text-primary" />
                                : <Square className="w-4 h-4" />}
                            </button>
                          </td>
                          <td className="p-4 space-y-2 max-w-md">
                            <div>
                              <button
                                onClick={() => setDetailModal({ open: true, problem: p })}
                                className="font-bold text-sm text-foreground text-left block font-serif hover:text-primary transition-colors focus:outline-none"
                              >
                                "{p.suggested_title}"
                              </button>
                              <span className="text-[10px] font-mono text-muted-foreground uppercase block mt-0.5">
                                ID: {p.id.slice(0, 8)}
                              </span>
                            </div>
                            <div className="text-muted-foreground text-xs leading-relaxed bg-muted/30 px-3 py-2 rounded-xl border border-border/40 italic font-sans">
                              "{p.original_text}"
                            </div>
                          </td>
                          <td className="p-4 space-y-1.5">
                            <div className="font-medium text-foreground flex items-center gap-1.5">
                              <span style={{ color: CATEGORIES[p.category]?.color || '#ccc' }}>●</span>
                              {CATEGORIES[p.category]?.label || p.category}
                            </div>
                            <div className={`w-fit px-2 py-0.5 rounded-full text-[9px] font-medium border uppercase tracking-wider ${
                              p.severity === 'high' 
                                ? 'bg-red-500/10 text-red-600 border-red-500/20' 
                                : p.severity === 'medium'
                                ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                                : 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                            }`}>
                              {p.severity}
                            </div>
                          </td>
                          <td className="p-4 space-y-1 font-mono">
                            <div className="text-xs font-bold text-foreground">
                              {p.vote_count} <span className="text-[9px] font-normal text-muted-foreground uppercase font-sans">votes</span>
                            </div>
                            <div className="text-[10px] text-muted-foreground">
                              Priority: {getPriorityScore(p).toFixed(0)}
                            </div>
                          </td>
                          <td className="p-4 space-y-1 text-xs">
                            <div className="text-foreground font-semibold flex items-center gap-1">
                              <ShoppingBag className="w-3.5 h-3.5 text-primary shrink-0" />
                              {p.major_outfit_source || 'Direct Channel'}
                            </div>
                            <div className="text-muted-foreground font-sans text-[10px] flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                              {[p.city, p.state].filter(Boolean).join(', ') || 'Global'}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="relative">
                              <select 
                                value={p.status} 
                                aria-label={`Update status for signal: ${p.suggested_title || p.id}`}
                                className="appearance-none bg-card border border-border pl-2.5 pr-8 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary w-full min-w-[130px]"
                                onChange={(e) => updateStatus(p.id, e.target.value)}
                              >
                                <option value="open">OPEN</option>
                                <option value="noted">NOTED</option>
                                <option value="in_progress">IN PROGRESS</option>
                                <option value="solved">SOLVED</option>
                              </select>
                              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                          </td>
                          <td className="p-4 text-muted-foreground text-[10px] whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-muted-foreground/60" />
                              {timeAgo(p.created_at)}
                            </div>
                          </td>
                          {/* Per-row delete */}
                          <td className="p-4">
                            <button
                              aria-label={`Delete complaint: ${p.suggested_title || p.id.slice(0,8)}`}
                              onClick={() => openDeleteModal([p.id])}
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-500/10 transition-colors border border-transparent hover:border-red-500/20"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* MA-5: Mobile Signals Cards list */}
              <div className="md:hidden space-y-4">
                {loading ? (
                  <div className="p-12 text-center text-muted-foreground bg-card border border-border rounded-2xl font-sans">
                    <Activity className="w-5 h-5 animate-spin mx-auto mb-2 opacity-50 text-primary" />
                    <span>Parsing pipeline clusters...</span>
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="p-12 text-center text-muted-foreground bg-card border border-border rounded-2xl font-sans">
                    <Inbox className="w-5 h-5 mx-auto mb-2 opacity-40 text-primary" />
                    <span>No signals match criteria</span>
                  </div>
                ) : (
                  filtered.map(p => {
                    const isSelected = selectedIds.has(p.id);
                    return (
                      <div
                        key={p.id}
                        className={cn(
                          "border rounded-2xl p-4 space-y-3 transition-all",
                          isSelected ? "bg-red-500/5 border-red-400" : "bg-card border-border"
                        )}
                      >
                        {/* Card Header: Checkbox + ID + Age */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              aria-label={isSelected ? `Deselect complaint ${p.id.slice(0,8)}` : `Select complaint ${p.id.slice(0,8)}`}
                              onClick={() => toggleSelect(p.id)}
                              className="text-muted-foreground hover:text-primary transition-colors"
                            >
                              {isSelected ? <SquareCheck className="w-4 h-4 text-primary" /> : <Square className="w-4 h-4" />}
                            </button>
                            <span className="text-[10px] font-mono text-muted-foreground uppercase">
                              ID: {p.id.slice(0, 8)}
                            </span>
                          </div>
                          <div className="text-muted-foreground text-[10px] flex items-center gap-1 font-sans">
                            <Clock className="w-3 h-3 text-muted-foreground/60" />
                            {timeAgo(p.created_at)}
                          </div>
                        </div>

                        {/* Card Body: Title (clickable) + Original Text */}
                        <div className="space-y-2">
                          <button
                            onClick={() => setDetailModal({ open: true, problem: p })}
                            className="font-bold text-sm text-foreground text-left block font-serif hover:text-primary transition-colors focus:outline-none"
                          >
                            "{p.suggested_title}"
                          </button>
                          <div className="text-muted-foreground text-xs leading-relaxed bg-muted/30 px-3 py-2 rounded-xl border border-border/40 italic font-sans">
                            "{p.original_text}"
                          </div>
                        </div>

                        {/* Card Badges: Category & Severity & Votes */}
                        <div className="flex flex-wrap gap-2 pt-1">
                          {/* Category Badge */}
                          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-semibold border border-border bg-muted/45 uppercase tracking-wider text-foreground">
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: CATEGORIES[p.category]?.color || '#ccc' }} />
                            {CATEGORIES[p.category]?.label || p.category}
                          </div>

                          {/* Severity Badge */}
                          <div className={`px-2.5 py-0.5 rounded-full text-[9px] font-semibold border uppercase tracking-wider ${
                            p.severity === 'high' 
                              ? 'bg-red-500/10 text-red-600 border-red-500/20' 
                              : p.severity === 'medium'
                              ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                              : 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                          }`}>
                            {p.severity}
                          </div>

                          {/* Votes Badge */}
                          <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-semibold border border-border bg-muted/45 uppercase tracking-wider text-foreground">
                            {p.vote_count} votes
                          </div>
                        </div>

                        {/* Card Origin Details */}
                        <div className="flex flex-col gap-1.5 text-xs text-muted-foreground border-t border-border/45 pt-2">
                          <div className="flex items-center gap-1 font-sans">
                            <ShoppingBag className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span>Source: <strong className="text-foreground font-semibold">{p.major_outfit_source || 'Direct Channel'}</strong></span>
                          </div>
                          <div className="flex items-center gap-1 font-sans">
                            <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span>Location: <strong className="text-foreground font-semibold">{[p.city, p.state].filter(Boolean).join(', ') || 'Global'}</strong></span>
                          </div>
                        </div>

                        {/* Card Actions: Status Selector + Delete */}
                        <div className="flex items-center justify-between gap-3 border-t border-border/45 pt-2.5">
                          <div className="relative flex-1">
                            <select 
                              value={p.status} 
                              aria-label={`Update status for signal: ${p.suggested_title || p.id}`}
                              className="appearance-none bg-card border border-border pl-2.5 pr-8 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary w-full h-8"
                              onChange={(e) => updateStatus(p.id, e.target.value)}
                            >
                              <option value="open">OPEN</option>
                              <option value="noted">NOTED</option>
                              <option value="in_progress">IN PROGRESS</option>
                              <option value="solved">SOLVED</option>
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          </div>

                          <button
                            aria-label={`Delete complaint: ${p.suggested_title || p.id.slice(0,8)}`}
                            onClick={() => openDeleteModal([p.id])}
                            className="inline-flex items-center justify-center p-2 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-500/10 transition-colors border border-border bg-card h-8 w-8"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : activeTab === 'feedback' ? (
            <div 
              id="panel-feedback"
              role="tabpanel"
              aria-labelledby="tab-feedback"
              className="space-y-6"
            >
              {/* Feedback Table */}
              <div className="hidden md:block border border-border rounded-2xl overflow-hidden shadow-sm bg-card">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-muted/40 border-b border-border font-sans text-muted-foreground text-[10px] uppercase tracking-wider font-semibold">
                        <th className="p-4 min-w-[320px]">User Voice</th>
                        <th className="p-4 min-w-[120px]">Classification</th>
                        <th className="p-4 min-w-[160px]">Origin Context</th>
                        <th className="p-4 text-right w-24">Age</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {loading ? (
                        <tr>
                          <td colSpan={4} className="p-12 text-center text-muted-foreground font-sans">
                            <Activity className="w-5 h-5 animate-spin mx-auto mb-2 opacity-50 text-primary" />
                            <span>Syncing feedback inbox...</span>
                          </td>
                        </tr>
                      ) : feedback.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-12 text-center text-muted-foreground font-sans">
                            <Inbox className="w-5 h-5 mx-auto mb-2 opacity-40 text-primary" />
                            <span>Feedback inbox is empty</span>
                          </td>
                        </tr>
                      ) : feedback.map(f => (
                        <tr key={f.id} className="hover:bg-muted/10 transition-colors align-top">
                          <td className="p-4 space-y-2">
                            <p className="text-sm font-medium leading-relaxed max-w-2xl text-foreground font-serif">
                              "{f.message}"
                            </p>
                            {f.screenshot && (
                              <div className="mt-2 p-2 bg-muted/20 rounded-xl border border-border w-fit">
                                <span className="text-[9px] font-sans text-muted-foreground uppercase tracking-wider block mb-1 font-semibold">
                                  Attached Evidence
                                </span>
                                <img src={f.screenshot} className="max-h-32 rounded-lg border border-border shadow-sm" alt="Feedback evidence" />
                              </div>
                            )}
                          </td>
                          <td className="p-4">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-medium border border-border bg-muted/45 uppercase tracking-wider text-foreground">
                              {f.type}
                            </span>
                          </td>
                          <td className="p-4 space-y-1">
                            <div className="text-[10px] text-foreground font-semibold flex items-center gap-1">
                              <ShoppingBag className="w-3.5 h-3.5 text-primary shrink-0" />
                              {f.purchase_location || 'General'}
                            </div>
                            <div className="text-[10px] text-muted-foreground truncate max-w-[150px]">
                              Path: {f.page}
                            </div>
                          </td>
                          <td className="p-4 text-muted-foreground text-[10px] whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-muted-foreground/60" />
                              {timeAgo(f.created_at)}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Feedback Cards list */}
              <div className="md:hidden space-y-4">
                {loading ? (
                  <div className="p-12 text-center text-muted-foreground bg-card border border-border rounded-2xl font-sans">
                    <Activity className="w-5 h-5 animate-spin mx-auto mb-2 opacity-50 text-primary" />
                    <span>Syncing feedback inbox...</span>
                  </div>
                ) : feedback.length === 0 ? (
                  <div className="p-12 text-center text-muted-foreground bg-card border border-border rounded-2xl font-sans">
                    <Inbox className="w-5 h-5 mx-auto mb-2 opacity-40 text-primary" />
                    <span>Feedback inbox is empty</span>
                  </div>
                ) : (
                  feedback.map(f => (
                    <div
                      key={f.id}
                      className="border border-border bg-card rounded-2xl p-4 space-y-3 font-sans"
                    >
                      {/* Feedback Age */}
                      <div className="flex justify-between items-center text-[10px] text-muted-foreground font-semibold">
                        <span className="uppercase tracking-wider">User Voice</span>
                        <div className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-muted-foreground/60" />
                          {timeAgo(f.created_at)}
                        </div>
                      </div>

                      {/* Message Quote */}
                      <p className="text-sm font-medium leading-relaxed text-foreground font-serif">
                        "{f.message}"
                      </p>

                      {/* Screenshot Evidence */}
                      {f.screenshot && (
                        <div className="p-2 bg-muted/20 rounded-xl border border-border w-fit">
                          <span className="text-[9px] font-sans text-muted-foreground uppercase tracking-wider block mb-1 font-semibold">
                            Attached Evidence
                          </span>
                          <img src={f.screenshot} className="max-h-32 rounded-lg border border-border shadow-sm" alt="Feedback evidence" />
                        </div>
                      )}

                      {/* Classification Badge */}
                      <div className="pt-1">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-medium border border-border bg-muted/45 uppercase tracking-wider text-foreground">
                          {f.type}
                        </span>
                      </div>

                      {/* Origin details */}
                      <div className="flex flex-col gap-1 text-[10px] text-muted-foreground border-t border-border/45 pt-2">
                        <div className="flex items-center gap-1">
                          <ShoppingBag className="w-3.5 h-3.5 text-primary shrink-0" />
                          <span>Origin: <strong className="text-foreground">{f.purchase_location || 'General'}</strong></span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="font-semibold">Path:</span>
                          <span className="text-foreground truncate max-w-[200px]" title={f.page}>{f.page}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div 
              id="panel-changelog"
              role="tabpanel"
              aria-labelledby="tab-changelog"
              className="space-y-6"
            >
              {/* Changelog timeline */}
              <ChangelogTab />
            </div>
          )}
        </main>
      </div>

      {/* Confirmation modal (portal-level) */}
      {deleteModal.open && (
        <ConfirmDeleteModal
          count={deleteModal.ids.length}
          onConfirm={executeDelete}
          onCancel={() => !isDeleting && setDeleteModal({ open: false, ids: [] })}
          isDeleting={isDeleting}
        />
      )}

      {/* Complaint Detail Modal */}
      {detailModal.open && detailModal.problem && (
        <ComplaintDetailModal
          problem={detailModal.problem}
          onClose={() => setDetailModal({ open: false, problem: null })}
          onStatusChange={handleDetailStatusChange}
        />
      )}

      {/* Analytics Drawer */}
      <AnalyticsDrawer
        isOpen={isAnalyticsOpen}
        onClose={() => setIsAnalyticsOpen(false)}
        problems={problems}
      />

      <footer className="border-t border-border bg-muted/10 mt-16 py-8">
        <div className="container max-w-6xl px-6 mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-sans text-muted-foreground font-semibold">
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-primary" />
            <span>MIRA PROTOCOL ACTIVE — SECURE COMPLIANT SESSION</span>
          </div>
          <div>
            <span>RESTRICTED ACCESS • GDPR AUDITED</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

