'use client';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

export default function Footer() {
  const openSupportWidget = () => {
    const fab = document.querySelector('#support-widget-root button');
    if (fab) fab.click();
  };

  return (
    <footer className="w-full border-t border-border/40 bg-background py-12 relative">
      <div className="max-w-5xl w-full mx-auto px-6 flex flex-col md:flex-row justify-between items-start gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-lg font-bold tracking-tight text-foreground font-serif">PROLVE</span>
          </div>
          <p className="text-muted-foreground text-sm max-w-md leading-relaxed">
            A public initiative dedicated to improving clothing quality, sizing consistency, and design standards for women. We believe clothes should fit and last. Share your voice—no login required.
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground/80">
            <span>© 2026 Prolve Initiative</span>
            <span className="w-1.5 h-1.5 rounded-full bg-border" />
            <span className="hover:text-primary transition-colors cursor-pointer" onClick={openSupportWidget}>Privacy & Help</span>
          </div>
        </div>
        
        <div className="flex flex-col items-start md:items-end gap-3 max-w-sm">
          <div className="space-y-1.5 text-left md:text-right">
            <h4 className="text-sm font-semibold text-foreground font-serif">Have questions?</h4>
            <p className="text-muted-foreground text-sm leading-relaxed">
              We're here to help. Reach out to learn more about how we handle feedback to drive product improvements.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="font-medium text-xs rounded-lg border-border hover:bg-muted text-foreground transition-all shadow-none mt-1"
            onClick={openSupportWidget}
            aria-haspopup="dialog"
          >
            Ask a Question
          </Button>
        </div>
      </div>
    </footer>
  );
}
