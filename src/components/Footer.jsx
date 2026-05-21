'use client';
import { Button } from '@/components/ui/button';
import { Zap } from 'lucide-react';

export default function Footer() {
  const openSupportWidget = () => {
    const fab = document.querySelector('#support-widget-root button');
    if (fab) fab.click();
  };

  return (
    <footer className="w-full border-t border-border/45 bg-background py-12 relative">
      <div className="container flex flex-col md:flex-row justify-between items-start gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-foreground fill-foreground" />
            <span className="text-lg font-bold tracking-tight uppercase">PROLVE</span>
          </div>
          <p className="text-muted-foreground text-xs max-w-sm leading-relaxed">
            Apparel defect intelligence system. Aggregating structured quality failure signals to drive manufacturing improvements.
          </p>
          <div className="flex items-center gap-4 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
            <span>© 2026 Prolve System</span>
            <span className="w-1.5 h-1.5 rounded-full bg-border" />
            <span className="text-muted-foreground/60">Secure Telemetry Link</span>
          </div>
        </div>
        
        <div className="flex flex-col items-start md:items-end gap-3">
          <div className="space-y-1 text-left md:text-right">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">Support Channel</h4>
            <p className="text-muted-foreground text-xs max-w-xs leading-relaxed">
              Report system anomalies or request diagnostic support.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="font-medium text-xs rounded border-border/60 hover:bg-muted transition-all duration-200 shadow-none"
            onClick={openSupportWidget}
            aria-haspopup="dialog"
          >
            Open Support Channel
          </Button>
        </div>
      </div>
    </footer>
  );
}
