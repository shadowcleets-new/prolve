'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { X, ArrowRight, Sparkles } from 'lucide-react';

const hotspots = [
  {
    id: 'dress-sizing',
    title: 'Inconsistent Sizing',
    desc: 'Dress waist measurements vary by up to 2 inches (5cm) across brands for the same size tag.',
    category: 'kurtis',
    issue: 'sizing',
    x: '25%',
    y: '34%',
  },
  {
    id: 'dress-fabric',
    title: 'Thin & See-through',
    desc: 'Lightweight fabrics are often unlined, requiring customers to buy separate undergarments.',
    category: 'western_tops',
    issue: 'transparency',
    x: '24%',
    y: '58%',
  },
  {
    id: 'coat-shoulders',
    title: 'Restrictive Fit',
    desc: 'Tight armholes and rigid shoulder seams restrict natural arm movement and layering.',
    category: 'western_tops',
    issue: 'fabric',
    x: '74%',
    y: '22%',
  },
  {
    id: 'coat-pockets',
    title: 'Tiny/Missing Pockets',
    desc: 'Outerwear pockets are frequently sewn shut or too small to securely hold a standard 6.5-inch phone.',
    category: 'jeans',
    issue: 'pockets',
    x: '64%',
    y: '50%',
  },
  {
    id: 'coat-durability',
    title: 'Color Fading & Bleeding',
    desc: 'Rigid fabrics lose color vibrancy and experience structural wear after just a few washes.',
    category: 'jeans',
    issue: 'fading',
    x: '78%',
    y: '75%',
  }
];

export default function InteractiveBlueprint() {
  const [selectedSpot, setSelectedSpot] = useState(null);

  const handleSpotClick = (spot) => {
    setSelectedSpot(spot);
  };

  return (
    <div className="relative w-full max-w-sm md:max-w-none rounded-2xl overflow-hidden border border-border/60 shadow-lg bg-card group hover:shadow-xl transition-all duration-500">
      <div className="aspect-[4/5] relative bg-accent select-none">
        <img 
          src="/hero_fashion_sketch.png" 
          alt="Minimalist fashion sketch illustration representing design measurements and quality indicators"
          className="object-cover w-full h-full opacity-90 transition-transform duration-700 ease-out"
        />

        {/* Hotspots Overlay */}
        {hotspots.map((spot) => (
          <button
            key={spot.id}
            className="absolute w-11 h-11 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full group/spot z-20"
            style={{ left: spot.x, top: spot.y }}
            onClick={() => handleSpotClick(spot)}
            aria-label={`Explore ${spot.title}`}
          >
            {/* Pulsing expanding ring */}
            <span className="absolute w-6 h-6 rounded-full bg-primary/30 animate-ping group-hover/spot:scale-125 transition-all duration-300" />
            
            {/* Inner visible dot */}
            <span className={`w-3.5 h-3.5 rounded-full border border-background shadow-md transition-all duration-300 ${
              selectedSpot?.id === spot.id ? 'bg-primary scale-125' : 'bg-primary/80 group-hover/spot:bg-primary group-hover/spot:scale-110'
            }`} />
          </button>
        ))}
      </div>

      {/* Dynamic Detail Overlay Card */}
      {selectedSpot ? (
        <div className="absolute bottom-4 left-4 right-4 bg-background/95 dark:bg-background/90 backdrop-blur-md p-4 rounded-xl border border-primary/20 shadow-md text-left transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 z-30">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] uppercase tracking-wider font-semibold text-primary block">Frustration Highlighted</span>
              <span className="text-sm text-foreground font-serif font-bold block mt-0.5">{selectedSpot.title}</span>
            </div>
            <button 
              onClick={() => setSelectedSpot(null)}
              className="text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-accent transition-colors"
              aria-label="Close details"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 leading-relaxed font-sans">
            {selectedSpot.desc}
          </p>
          <div className="flex gap-2 mt-3.5">
            <Button asChild size="sm" className="rounded-lg text-[11px] h-8 px-3 bg-primary text-primary-foreground hover:bg-primary/90 flex-1">
              <Link href={`/submit?category=${selectedSpot.category}&issue=${selectedSpot.issue}`}>
                Report This
                <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="rounded-lg text-[11px] h-8 px-3 border-border hover:bg-accent text-foreground flex-1">
              <Link href={`/feed?category=${selectedSpot.category}`}>
                See Feed
              </Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="absolute bottom-4 left-4 right-4 bg-background/85 backdrop-blur-sm p-3 rounded-xl border border-border/40 text-center shadow-sm z-30 pointer-events-none">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-primary block">Prolve Blueprint</span>
          <span className="text-xs text-foreground font-sans block mt-0.5 font-medium">Click any point to explore frustrations</span>
        </div>
      )}
    </div>
  );
}
