'use client';
import { Button } from '@/components/ui/button';
import { Zap } from 'lucide-react';

export default function Footer() {
  const openSupportWidget = () => {
    const fab = document.querySelector('#support-widget-root button');
    if (fab) fab.click();
  };

  return (
    <footer className="w-full border-t border-border/20 bg-background py-20 relative overflow-hidden">
      {/* Decorative blur */}
      <div className="absolute bottom-[-10%] left-[-5%] w-[30%] h-[30%] rounded-full bg-primary/5 blur-[80px] -z-10" />

      <div className="container flex flex-col md:flex-row justify-between gap-12 relative z-10">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-foreground rounded-lg">
              <Zap className="w-4 h-4 text-background fill-background" />
            </div>
            <span className="text-3xl font-black tracking-tighter uppercase italic">Prolve</span>
          </div>
          <p className="text-muted-foreground font-medium text-sm max-w-sm leading-relaxed tracking-tight">
            Advanced apparel signal intelligence. Transforming consumer friction into manufacturing excellence across the territory.
          </p>
          <div className="flex items-center gap-4">
            <div className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/40 italic">
              © 2026 Prolve System
            </div>
            <div className="h-px w-8 bg-border/30" />
            <div className="text-[10px] font-black uppercase tracking-[0.4em] text-primary italic">
              Encrypted
            </div>
          </div>
        </div>
        
        <div className="flex flex-col items-start md:items-end justify-between space-y-8">
          <div className="space-y-2 text-left md:text-right">
            <h4 className="text-sm font-black uppercase tracking-[0.2em] italic">Telemetry Support</h4>
            <p className="text-muted-foreground font-medium text-sm max-w-xs leading-relaxed tracking-tight">
              Report platform anomalies or provide system feedback via our secure channel.
            </p>
          </div>
          <Button
            variant="outline"
            className="h-12 px-8 font-black text-[10px] uppercase tracking-[0.2em] rounded-xl border-border/50 bg-background/50 backdrop-blur-md hover:bg-foreground hover:text-background transition-all duration-300 italic shadow-xl shadow-black/5"
            onClick={openSupportWidget}
            aria-haspopup="dialog"
          >
            Open Channel
          </Button>
        </div>
      </div>
    </footer>
  );
}
