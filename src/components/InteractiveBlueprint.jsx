'use client';
import { useState, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { X, ArrowRight, Sparkles, ChevronLeft, ChevronRight, ZoomOut } from 'lucide-react';

// ---------------------------------------------------------------------------
// Blueprint data — one real image per category
// ---------------------------------------------------------------------------
const blueprints = {
  dresses: {
    label: 'Dresses',
    image: '/dresses.png',
    hotspots: [
      {
        id: 'dress-sizing',
        title: 'Inconsistent Sizing',
        desc: 'Dress waist measurements vary by up to 2 inches (5 cm) across brands for the same size tag.',
        promptText: 'What exact waist-to-hip proportions should brands adopt to make sizing fit you perfectly?',
        category: 'dresses',
        issue: 'sizing',
        x: '50%',
        y: '32%',
      },
      {
        id: 'dress-fabric',
        title: 'Thin & See-through',
        desc: 'Lightweight fabrics are often unlined, requiring customers to buy separate undergarments.',
        promptText: 'What fabric thickness or lining weight do you want brands to include as standard?',
        category: 'dresses',
        issue: 'transparency',
        x: '50%',
        y: '55%',
      },
      {
        id: 'dress-pockets',
        title: 'Tiny / Missing Pockets',
        desc: 'Dress pockets are decorative at best — too shallow to hold even a lip balm.',
        promptText: 'What pocket depth or placement do you want as standard in all dresses?',
        category: 'dresses',
        issue: 'pockets',
        x: '72%',
        y: '52%',
      },
      {
        id: 'dress-length',
        title: 'Inconsistent Hem Length',
        desc: 'The same dress size varies wildly in hem length between brands and even between batches.',
        promptText: 'What minimum hem length standard do you expect for midi and maxi dresses?',
        category: 'dresses',
        issue: 'length',
        x: '50%',
        y: '82%',
      },
    ],
  },

  tops: {
    label: 'Tops',
    image: '/tops.png',
    hotspots: [
      {
        id: 'tops-transparency',
        title: 'See-Through Fabrics',
        desc: 'Blouses and work shirts are made paper-thin, revealing underwear unless layered.',
        promptText: 'What fabric GSM or weave density do you need for single-layer opacity?',
        category: 'western_tops',
        issue: 'transparency',
        x: '50%',
        y: '42%',
      },
      {
        id: 'tops-gaping',
        title: 'Bust Button Gaping',
        desc: 'Standard button placements gap open at the chest, causing exposure risk when moving.',
        promptText: 'Would you prefer hidden security buttons, inner snaps, or revised placement intervals?',
        category: 'western_tops',
        issue: 'buttons',
        x: '50%',
        y: '32%',
      },
      {
        id: 'tops-armholes',
        title: 'Tight Armholes & Shoulders',
        desc: 'Rigid woven shirts restrict shoulder mobility, making reaching or driving uncomfortable.',
        promptText: 'How can cuts be redesigned (e.g. action backs, gussets) to improve comfort?',
        category: 'western_tops',
        issue: 'fit',
        x: '22%',
        y: '25%',
      },
      {
        id: 'tops-length',
        title: 'Excessive Cropping',
        desc: 'Standard tops are cropped too short, riding up and exposing the waist under normal movement.',
        promptText: 'What minimum hem length (in inches or cm) do you want for basic tops?',
        category: 'western_tops',
        issue: 'length',
        x: '50%',
        y: '68%',
      },
    ],
  },

  shirts: {
    label: 'Shirts',
    image: '/shirts.png',
    hotspots: [
      {
        id: 'shirts-collar',
        title: 'Stiff Collar Fit',
        desc: 'Shirt collars cut into the neck and sit awkwardly on women\'s body proportions.',
        promptText: 'What collar cut or softness level do you want for a comfortable all-day shirt?',
        category: 'western_tops',
        issue: 'fit',
        x: '50%',
        y: '18%',
      },
      {
        id: 'shirts-chest',
        title: 'Chest Pull Lines',
        desc: 'Shirts are cut straight across, pulling at the chest and creating horizontal tension lines.',
        promptText: 'Should brands add a women-specific chest dart or stretch panel as standard?',
        category: 'western_tops',
        issue: 'sizing',
        x: '50%',
        y: '34%',
      },
      {
        id: 'shirts-back',
        title: 'Boxy Back Fit',
        desc: 'Excess fabric bunches at the back because men\'s-style shirts ignore women\'s waist curves.',
        promptText: 'Do you want side-tie options, back darts, or stretch inserts to fix the boxy back?',
        category: 'western_tops',
        issue: 'fabric',
        x: '75%',
        y: '45%',
      },
      {
        id: 'shirts-transparency',
        title: 'Sheer Shirt Fabric',
        desc: 'White and pastel shirts are frequently translucent, requiring a camisole underneath.',
        promptText: 'What minimum GSM weave do you expect for an opaque everyday shirt?',
        category: 'western_tops',
        issue: 'transparency',
        x: '50%',
        y: '55%',
      },
    ],
  },

  jeans: {
    label: 'Jeans',
    image: '/jeans.png',
    hotspots: [
      {
        id: 'jeans-waist-gap',
        title: 'Waistband Gap',
        desc: 'Jeans fit the hips perfectly but leave a large gap at the waistband in the back.',
        promptText: 'What cut changes or stretch waistband materials do you want to eliminate the gap?',
        category: 'jeans',
        issue: 'waist',
        x: '50%',
        y: '22%',
      },
      {
        id: 'jeans-pockets',
        title: 'Tiny Front Pockets',
        desc: 'Front pockets are cut extremely shallow (under 3 inches), dropping keys and phones instantly.',
        promptText: 'Exactly what pocket length or shape do you want to hold everyday carry securely?',
        category: 'jeans',
        issue: 'pockets',
        x: '28%',
        y: '38%',
      },
      {
        id: 'jeans-thigh',
        title: 'Inner Thigh Friction',
        desc: 'Fabric thins, pills, and tears quickly at the inner thighs due to walking friction.',
        promptText: 'What fabric reinforcement or stitch pattern do you want brands to use to stop inner thigh rips?',
        category: 'jeans',
        issue: 'thigh_wear',
        x: '50%',
        y: '58%',
      },
      {
        id: 'jeans-stretch',
        title: 'Sagging Knee Stretch',
        desc: 'Denim stretches out rapidly and bags at the knees, losing shape after a single wear.',
        promptText: 'What cotton-to-stretch ratio or shape retention standard do you want for all-day wear?',
        category: 'jeans',
        issue: 'stretch',
        x: '50%',
        y: '76%',
      },
    ],
  },

  pants: {
    label: 'Pants & Trousers',
    image: '/pants.png',
    hotspots: [
      {
        id: 'pants-rise',
        title: 'Low Rise Exposure',
        desc: 'Trouser waistbands sit too low, exposing the lower back when sitting or bending.',
        promptText: 'What rise height (low / mid / high) should be the baseline for everyday trousers?',
        category: 'jeans',
        issue: 'waist',
        x: '50%',
        y: '22%',
      },
      {
        id: 'pants-pockets',
        title: 'Fake Pocket Seams',
        desc: 'Many trousers show pocket stitching but have no actual opening — purely decorative.',
        promptText: 'Should functional side pockets be mandatory on all women\'s trousers?',
        category: 'jeans',
        issue: 'pockets',
        x: '72%',
        y: '38%',
      },
      {
        id: 'pants-thigh',
        title: 'Thigh-to-Waist Proportion',
        desc: 'Trousers that fit the thighs are too big at the waist and vice versa — no in-between.',
        promptText: 'Should brands offer separate waist and hip sizing like men\'s trousers?',
        category: 'jeans',
        issue: 'sizing',
        x: '50%',
        y: '55%',
      },
      {
        id: 'pants-length',
        title: 'One-Size Inseam',
        desc: 'Trouser inseam is offered in one length only, leaving petite and tall women to hem constantly.',
        promptText: 'Which inseam lengths (petite / regular / tall) should every trouser come in?',
        category: 'jeans',
        issue: 'length',
        x: '50%',
        y: '82%',
      },
    ],
  },

  kurtis: {
    label: 'Kurtis',
    image: '/kurtis.png',
    hotspots: [
      {
        id: 'kurtis-bust-fit',
        title: 'Restrictive Bust / Shoulder Sizing',
        desc: 'Straight cuts fail to account for curves, creating pull lines across the chest.',
        promptText: 'What fit adjustments or side panels do you want to ensure comfort across sizes?',
        category: 'kurtis',
        issue: 'sizing',
        x: '50%',
        y: '28%',
      },
      {
        id: 'kurtis-pockets',
        title: 'Absent Side Pockets',
        desc: 'Kurtis rarely have pockets, leaving women carrying bags for minor items.',
        promptText: 'How deep and on which side do you want functional pockets integrated into kurtis?',
        category: 'kurtis',
        issue: 'utility',
        x: '70%',
        y: '52%',
      },
      {
        id: 'kurtis-stitching',
        title: 'Weak Side Slits',
        desc: 'Stitching unravels at the top of the side slits during ordinary sitting or movement.',
        promptText: 'What reinforced stitches or bar-tack details do you want brands to apply to side slits?',
        category: 'kurtis',
        issue: 'durability',
        x: '30%',
        y: '72%',
      },
      {
        id: 'kurtis-bleeding',
        title: 'Vibrant Dye Bleeding',
        desc: 'Dyes bleed heavily in cold washes, staining other clothing and fading the pattern rapidly.',
        promptText: 'What fastness standards or pre-washed fabric guarantees do you demand from brands?',
        category: 'kurtis',
        issue: 'bleeding',
        x: '50%',
        y: '85%',
      },
    ],
  },

  salwar_kameez: {
    label: 'Salwar Kameez',
    image: '/salwar_kameez_top.png',
    hotspots: [
      {
        id: 'salwar-embroidery',
        title: 'Abrasive Neck Embroidery',
        desc: 'Rough backing thread and sequins scratch and irritate sensitive neck skin.',
        promptText: 'What soft inner backing patch or lining do you want standard under embroidery?',
        category: 'salwar_kameez',
        issue: 'embroidery',
        x: '50%',
        y: '18%',
      },
      {
        id: 'salwar-dupatta',
        title: 'Short Dupatta Length',
        desc: 'Dupattas are cut too short or narrow to drape properly, sliding off shoulders constantly.',
        promptText: 'What exact dupatta length or width do you want standard in sets?',
        category: 'salwar_kameez',
        issue: 'dupatta',
        x: '28%',
        y: '32%',
      },
      {
        id: 'salwar-transparency',
        title: 'Transparent Salwar Fabric',
        desc: 'Bottom fabrics are frequently sheer and require separate linings to be wearable.',
        promptText: 'What fabric weight or lining thickness do you expect for salwar bottoms?',
        category: 'salwar_kameez',
        issue: 'transparency',
        x: '50%',
        y: '62%',
      },
      {
        id: 'salwar-stitching',
        title: 'Weak Seam Tailoring',
        desc: 'Seams pull apart easily at the armpits and side vents under standard stress.',
        promptText: 'What stitch count or thread reinforcement should brands use to secure vents?',
        category: 'salwar_kameez',
        issue: 'stitching',
        x: '72%',
        y: '42%',
      },
    ],
  },

  ethnic_fusion: {
    label: 'Ethnic Fusion',
    image: '/ethnic_fusion.png',
    hotspots: [
      {
        id: 'fusion-drape',
        title: 'Loose Pre-Stitched Drapes',
        desc: 'Pre-draped pleats and cowls sag or look asymmetrical due to weak snap fasteners.',
        promptText: 'What built-in pins, secure hooks, or adjustable ties do you want to keep drapes clean?',
        category: 'ethnic_fusion',
        issue: 'attachment',
        x: '50%',
        y: '28%',
      },
      {
        id: 'fusion-sequins',
        title: 'Sequined Fabric Chafing',
        desc: 'Border sequins scratch and chafe against the arms and thighs when moving.',
        promptText: 'What border linings or soft satin backings do you want to keep sequined edges comfortable?',
        category: 'ethnic_fusion',
        issue: 'comfort',
        x: '72%',
        y: '48%',
      },
      {
        id: 'fusion-weight',
        title: 'Uncomfortable Outfit Weight',
        desc: 'Heavy fusion skirts drag the waistband down, putting pressure on hips.',
        promptText: 'What inner support bands, adjustable drawstrings, or straps do you want to distribute weight?',
        category: 'ethnic_fusion',
        issue: 'weight',
        x: '50%',
        y: '62%',
      },
      {
        id: 'fusion-hardware',
        title: 'Fragile Skirt Zippers',
        desc: 'Weak plastic zippers split or break under the tension of heavy skirts.',
        promptText: 'Should heavy-duty metal zippers or safety clasp locks be standard on fusion skirts?',
        category: 'ethnic_fusion',
        issue: 'pricing',
        x: '30%',
        y: '78%',
      },
    ],
  },

  activewear: {
    label: 'Activewear',
    image: '/activewear.png',
    hotspots: [
      {
        id: 'active-waist',
        title: 'Rolling Waistband',
        desc: 'Legging waistbands roll down or slip during squats, running, or bending.',
        promptText: 'What waistband height or interior grip lining do you want to keep activewear secure?',
        category: 'activewear',
        issue: 'elastic',
        x: '50%',
        y: '30%',
      },
      {
        id: 'active-squat',
        title: 'Sheer Under Tension',
        desc: 'Leggings stretch thin and become transparent at the hips and glutes during squats.',
        promptText: 'What weave thickness or test standards do you demand for activewear opacity?',
        category: 'activewear',
        issue: 'transparency',
        x: '35%',
        y: '55%',
      },
      {
        id: 'active-pockets',
        title: 'No Secure Pockets',
        desc: 'No pockets or tiny key pockets that cannot hold a phone during outdoor runs.',
        promptText: 'Where do you want phone pockets placed on activewear (side, back waistband)?',
        category: 'activewear',
        issue: 'pockets',
        x: '68%',
        y: '48%',
      },
      {
        id: 'active-seams',
        title: 'Chafing Flatlock Seams',
        desc: 'Abrasive thread or poor seam routing causes skin irritation during high-intensity training.',
        promptText: 'What thread softness or flatlock stitch routes do you want for irritation-free exercise?',
        category: 'activewear',
        issue: 'durability',
        x: '50%',
        y: '72%',
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function InteractiveBlueprint() {
  const [activeTab, setActiveTab] = useState('dresses');
  const [selectedSpotId, setSelectedSpotId] = useState(null);

  const activeBlueprint = blueprints[activeTab];
  const hotspots = activeBlueprint.hotspots;
  const selectedIndex = hotspots.findIndex((s) => s.id === selectedSpotId);
  const selectedSpot = selectedIndex >= 0 ? hotspots[selectedIndex] : null;

  // Switch tab → reset selection
  const handleTabChange = useCallback((key) => {
    setActiveTab(key);
    setSelectedSpotId(null);
  }, []);

  // Click dot → zoom in (or zoom out if same dot)
  const handleSpotClick = useCallback((spot) => {
    setSelectedSpotId((prev) => (prev === spot.id ? null : spot.id));
  }, []);

  // Arrow navigation — wraps around
  const navigate = useCallback((dir) => {
    setSelectedSpotId((prev) => {
      const list = blueprints[activeTab].hotspots;
      const idx = list.findIndex((s) => s.id === prev);
      const next = (idx + dir + list.length) % list.length;
      return list[next].id;
    });
  }, [activeTab]);

  // Zoom out
  const zoomOut = useCallback(() => setSelectedSpotId(null), []);

  // Cinematic pan and zoom transition using translate + scale to prevent origin jumping glitches
  const zoomStyle = selectedSpot
    ? (() => {
        const S = 1.9;
        const px = parseFloat(selectedSpot.x) / 100;
        const py = parseFloat(selectedSpot.y) / 100;
        
        // Calculate translation relative to image dimensions (0.5 centers horizontally, 0.32 vertically)
        let tx = (0.5 - S * px) * 100;
        let ty = (0.32 - S * py) * 100;
        
        // Clamp translations so we never show background at image edges
        const maxScroll = (1 - S) * 100; // -90%
        tx = Math.max(maxScroll, Math.min(0, tx));
        ty = Math.max(maxScroll, Math.min(0, ty));
        
        return {
          transform: `translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%) scale(${S})`,
          transformOrigin: '0 0',
          transition: 'transform 0.75s cubic-bezier(0.65, 0, 0.35, 1)', // Smooth ease-in-out deceleration
        };
      })()
    : {
        transform: 'translate(0%, 0%) scale(1)',
        transformOrigin: '0 0',
        transition: 'transform 0.6s cubic-bezier(0.65, 0, 0.35, 1)',
      };

  return (
    <div className="relative w-full max-w-sm md:max-w-none rounded-2xl overflow-hidden border border-border/60 shadow-lg bg-card hover:shadow-xl transition-shadow duration-500 flex flex-col">

      {/* ── Category Tabs ───────────────────────────────────────── */}
      <div className="bg-accent/40 border-b border-border/40 p-3 flex gap-2 overflow-x-auto scrollbar-none shrink-0">
        {Object.entries(blueprints).map(([key, data]) => (
          <button
            key={key}
            onClick={() => handleTabChange(key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === key
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-background border border-border/50 text-muted-foreground hover:text-foreground hover:bg-accent'
            }`}
          >
            {data.label}
          </button>
        ))}
      </div>

      {/* ── Image Viewport ──────────────────────────────────────── */}
      {/* aspect-[9/16] perfectly matches the 941×1672 px user images */}
      <div className="aspect-[9/16] relative bg-accent select-none shrink-0 overflow-hidden">

        {/* Zoomable layer */}
        <div className="w-full h-full relative" style={zoomStyle}>
          <img
            src={activeBlueprint.image}
            alt={`${activeBlueprint.label} illustration`}
            className="object-cover w-full h-full"
            draggable={false}
          />

          {/* Pulsing hotspot dots */}
          {hotspots.map((spot) => {
            const isActive = spot.id === selectedSpotId;
            return (
              <button
                key={spot.id}
                className="absolute w-11 h-11 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full group/spot z-20"
                style={{ left: spot.x, top: spot.y }}
                onClick={() => handleSpotClick(spot)}
                aria-label={`Explore issue: ${spot.title}`}
                aria-pressed={isActive}
              >
                {/* Ping ring — suppressed when this dot is active (already zoomed in) */}
                {!isActive && (
                  <span className="absolute w-6 h-6 rounded-full bg-primary/30 animate-ping" />
                )}
                {/* Core dot */}
                <span
                  className={`relative z-10 rounded-full border-2 border-background shadow-lg transition-all duration-300 ${
                    isActive
                      ? 'w-5 h-5 bg-primary scale-125 ring-2 ring-primary/40'
                      : 'w-3.5 h-3.5 bg-primary/80 group-hover/spot:bg-primary group-hover/spot:scale-110'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* ── Zoom-out & Edge Navigation overlay controls (only while zoomed) ─────── */}
        {selectedSpot && (
          <>
            {/* Zoom-out pill — top right */}
            <button
              onClick={zoomOut}
              className="absolute top-3 right-3 flex items-center gap-1.5 bg-background/90 dark:bg-background/80 backdrop-blur-sm border border-border/60 text-foreground text-[10px] font-semibold px-2.5 py-1.5 rounded-full shadow-lg hover:bg-accent transition-all duration-200 active:scale-95 z-30 pointer-events-auto"
              aria-label="Zoom out to full view"
            >
              <ZoomOut className="w-3 h-3" />
              Full view
            </button>

            {/* Arrow navigation — prev / next — centred on left & right edges */}
            <button
              onClick={() => navigate(-1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-background/90 dark:bg-background/80 backdrop-blur-sm border border-border/50 rounded-full shadow-md hover:bg-accent transition-all duration-200 active:scale-95 z-30 pointer-events-auto"
              aria-label="Previous issue"
            >
              <ChevronLeft className="w-4 h-4 text-foreground" />
            </button>
            <button
              onClick={() => navigate(1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-background/90 dark:bg-background/80 backdrop-blur-sm border border-border/50 rounded-full shadow-md hover:bg-accent transition-all duration-200 active:scale-95 z-30 pointer-events-auto"
              aria-label="Next issue"
            >
              <ChevronRight className="w-4 h-4 text-foreground" />
            </button>
          </>
        )}

        {/* ── Detail Card Overlay ────────────────────────────────────── */}
        {selectedSpot ? (
          <div className="absolute bottom-2.5 sm:bottom-3 left-2.5 sm:left-3 right-2.5 sm:right-3 z-40 bg-background/95 dark:bg-background/90 backdrop-blur-md p-3 sm:p-4 rounded-xl border border-border/60 shadow-lg pointer-events-auto">
            <div key={selectedSpot.id} className="flex flex-col gap-2 sm:gap-3 animate-in fade-in duration-300">
              {/* Header row */}
              <div className="flex justify-between items-start">
                <div className="flex-1 min-w-0 pr-2">
                  <span className="text-[9px] uppercase tracking-wider font-semibold text-primary block">
                    Frustration Highlighted · {selectedIndex + 1} of {hotspots.length}
                  </span>
                  <span className="text-sm text-foreground font-serif font-bold block mt-0.5 leading-snug">
                    {selectedSpot.title}
                  </span>
                </div>
                {/* Close / zoom-out */}
                <button
                  onClick={zoomOut}
                  className="text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-accent transition-colors shrink-0 -mt-1 -mr-1"
                  aria-label="Zoom out to full view"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Description */}
              <p className="text-[11px] text-muted-foreground leading-normal font-sans -mt-1 line-clamp-3 sm:line-clamp-none">
                {selectedSpot.desc}
              </p>

              {/* Empowerment prompt */}
              <div className="bg-accent/40 border-l-2 border-primary/40 px-2 py-1.5 rounded-r">
                <span className="text-[9px] font-bold text-foreground block font-sans">
                  💡 How can we make this problem go away?
                </span>
                <span className="text-[10px] text-muted-foreground leading-snug block mt-0.5">
                  {selectedSpot.promptText}
                </span>
              </div>

              {/* Arrow nav row (Navigation) */}
              <div className="flex items-center justify-center gap-4 py-0.5">
                <button
                  onClick={() => navigate(-1)}
                  className="w-7 h-7 flex items-center justify-center rounded-full border border-border hover:bg-accent transition-colors shrink-0"
                  aria-label="Previous issue"
                >
                  <ChevronLeft className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
                
                {/* Dot indicators in card */}
                <div className="flex items-center gap-1.5 mx-1">
                  {hotspots.map((spot, i) => (
                    <button
                      key={spot.id}
                      onClick={() => setSelectedSpotId(spot.id)}
                      aria-label={`Go to issue ${i + 1}`}
                      className={`rounded-full transition-all duration-300 ${
                        spot.id === selectedSpotId
                          ? 'w-3.5 h-1.5 bg-primary'
                          : 'w-1.5 h-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/60'
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => navigate(1)}
                  className="w-7 h-7 flex items-center justify-center rounded-full border border-border hover:bg-accent transition-colors shrink-0"
                  aria-label="Next issue"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>

              {/* CTAs row */}
              <div className="flex gap-2 w-full justify-center">
                <Button
                  asChild
                  size="sm"
                  className="rounded-lg text-xs h-9 bg-primary text-primary-foreground hover:bg-primary/90 flex-1 md:flex-initial md:w-auto md:px-6 whitespace-nowrap"
                >
                  <Link href={`/submit?category=${selectedSpot.category}&issue=${selectedSpot.issue}`} className="flex items-center justify-center gap-1.5">
                    Report This
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="rounded-lg text-xs h-9 border-border hover:bg-accent text-foreground flex-1 md:flex-initial md:w-auto md:px-6 whitespace-nowrap"
                >
                  <Link href={`/feed?category=${selectedSpot.category}`} className="flex items-center justify-center">
                    See Feed
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
