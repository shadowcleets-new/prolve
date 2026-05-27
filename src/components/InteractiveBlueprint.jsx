'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { X, ArrowRight, Sparkles } from 'lucide-react';

const blueprints = {
  dresses: {
    label: 'Dresses & Coats',
    image: '/hero_fashion_sketch.png',
    hotspots: [
      {
        id: 'dress-sizing',
        title: 'Inconsistent Sizing',
        desc: 'Dress waist measurements vary by up to 2 inches (5cm) across brands for the same size tag.',
        promptText: 'What exact waist-to-hip proportions should brands adopt to make sizing fit you perfectly?',
        category: 'dresses',
        issue: 'sizing',
        x: '25%',
        y: '34%',
      },
      {
        id: 'dress-fabric',
        title: 'Thin & See-through',
        desc: 'Lightweight fabrics are often unlined, requiring customers to buy separate undergarments.',
        promptText: 'What fabric thickness or lining weight do you want brands to include standard?',
        category: 'dresses',
        issue: 'transparency',
        x: '24%',
        y: '58%',
      },
      {
        id: 'coat-shoulders',
        title: 'Restrictive Shoulder Fit',
        desc: 'Tight armholes and rigid shoulder seams restrict natural arm movement and layering.',
        promptText: 'How much extra armhole clearance or fabric stretch do you want for outer layer mobility?',
        category: 'western_tops',
        issue: 'fabric',
        x: '74%',
        y: '22%',
      },
      {
        id: 'coat-pockets',
        title: 'Tiny/Missing Pockets',
        desc: 'Outerwear pockets are frequently sewn shut or too small to securely hold a standard 6.5-inch phone.',
        promptText: 'What pocket depth or utility layout do you need standard in all dresses and jackets?',
        category: 'jeans',
        issue: 'pockets',
        x: '64%',
        y: '50%',
      },
      {
        id: 'coat-durability',
        title: 'Color Fading & Bleeding',
        desc: 'Rigid fabrics lose color vibrancy and experience structural wear after just a few washes.',
        promptText: 'What wash-durability or dye standard should brands commit to for long-lasting wear?',
        category: 'jeans',
        issue: 'fading',
        x: '78%',
        y: '75%',
      }
    ]
  },
  jeans: {
    label: 'Jeans & Denims',
    image: '/jeans_blueprint.png',
    hotspots: [
      {
        id: 'jeans-waist-gap',
        title: 'Waistband Gap',
        desc: 'Jeans fit hips perfectly but leave a massive gap at the waistband in the back.',
        promptText: 'What cut changes or stretch waistband materials do you want to eliminate the gap?',
        category: 'jeans',
        issue: 'waist',
        x: '46%',
        y: '26%',
      },
      {
        id: 'jeans-pockets',
        title: 'Tiny Front Pockets',
        desc: 'Front pockets are cut extremely shallow (under 3 inches), dropping keys and phones instantly.',
        promptText: 'Exactly what pocket length or shape do you want to hold your everyday carry securely?',
        category: 'jeans',
        issue: 'pockets',
        x: '25%',
        y: '40%',
      },
      {
        id: 'jeans-thigh',
        title: 'Inner Thigh Friction',
        desc: 'Fabric thins out, pills, and tears quickly at the inner thighs due to walking friction.',
        promptText: 'What fabric reinforcement or stitch pattern do you want brands to use to stop inner thigh rips?',
        category: 'jeans',
        issue: 'thigh_wear',
        x: '48%',
        y: '58%',
      },
      {
        id: 'jeans-stretch',
        title: 'Sagging Knee Stretch',
        desc: 'Denim stretches out rapidly and bags at the knees, losing shape after a single wear.',
        promptText: 'What cotton-to-stretch ratio or shape retention standard do you want for all-day wear?',
        category: 'jeans',
        issue: 'stretch',
        x: '68%',
        y: '72%',
      }
    ]
  },
  kurtis: {
    label: 'Kurtis & Tunics',
    image: '/kurti_blueprint.png',
    hotspots: [
      {
        id: 'kurtis-bust-fit',
        title: 'Restrictive Bust/Shoulder Sizing',
        desc: 'Straight cuts fail to account for curves, creating pull lines across the chest and restricting movement.',
        promptText: 'What fit adjustments or side panels do you want to ensure comfort across sizes?',
        category: 'kurtis',
        issue: 'sizing',
        x: '50%',
        y: '32%',
      },
      {
        id: 'kurtis-pockets',
        title: 'Absent Side Pockets',
        desc: 'Kurtas rarely contain pockets, leaving women with no choice but to carry a bag for minor items.',
        promptText: 'How deep and on which side do you want functional pockets integrated into tunics?',
        category: 'kurtis',
        issue: 'utility',
        x: '65%',
        y: '54%',
      },
      {
        id: 'kurtis-stitching',
        title: 'Weak Side Slits',
        desc: 'Stitching unravels and tears at the top of the side slits during ordinary sitting or movement.',
        promptText: 'What reinforced stitches or bar-tack details do you want brands to apply to side slits?',
        category: 'kurtis',
        issue: 'durability',
        x: '32%',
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
        y: '82%',
      }
    ]
  },
  salwar_kameez: {
    label: 'Salwar Kameez Sets',
    image: '/salwar_blueprint.png',
    hotspots: [
      {
        id: 'salwar-dupatta',
        title: 'Short Dupatta Length',
        desc: 'Dupattas are cut too short or narrow to drape properly, sliding off shoulders constantly.',
        promptText: 'What exact dupatta length or width do you want standard in sets?',
        category: 'salwar_kameez',
        issue: 'dupatta',
        x: '50%',
        y: '25%',
      },
      {
        id: 'salwar-transparency',
        title: 'Transparent Salwar Pants',
        desc: 'Bottom fabrics are frequently sheer and require separate linings to be wearable.',
        promptText: 'What fabric weight or lining thickness do you expect for salwar bottoms?',
        category: 'salwar_kameez',
        issue: 'transparency',
        x: '38%',
        y: '50%',
      },
      {
        id: 'salwar-embroidery',
        title: 'Abrasive Neck Embroidery',
        desc: 'Rough backing thread and sequins scratch and irritate sensitive neck skin.',
        promptText: 'What soft inner backing patch or lining do you want standard under embroidery?',
        category: 'salwar_kameez',
        issue: 'embroidery',
        x: '50%',
        y: '36%',
      },
      {
        id: 'salwar-stitching',
        title: 'Weak Seam Tailoring',
        desc: 'Seams pull apart easily at the armpits and side vents under standard stress.',
        promptText: 'What stitch count or thread reinforcement should brands use to secure vents?',
        category: 'salwar_kameez',
        issue: 'stitching',
        x: '64%',
        y: '68%',
      }
    ]
  },
  ethnic_fusion: {
    label: 'Ethnic Fusion / Indo-Western',
    image: '/fusion_blueprint.png',
    hotspots: [
      {
        id: 'fusion-drape',
        title: 'Loose Pre-Stitched Drapes',
        desc: 'Pre-draped pleats and cowls sag or look asymmetrical due to weak snap fasteners.',
        promptText: 'What built-in pins, secure hooks, or adjustable ties do you want to keep drapes clean?',
        category: 'ethnic_fusion',
        issue: 'attachment',
        x: '46%',
        y: '32%',
      },
      {
        id: 'fusion-sequins',
        title: 'Sequined Fabric Chafing',
        desc: 'Border sequins scratch and chafe against the arms and thighs when moving.',
        promptText: 'What border linings or soft satin backings do you want to keep sequined edges comfortable?',
        category: 'ethnic_fusion',
        issue: 'comfort',
        x: '50%',
        y: '48%',
      },
      {
        id: 'fusion-weight',
        title: 'Uncomfortable Outfit Weight',
        desc: 'Heavy fusion skirts drag the waistband down, putting pressure on hips.',
        promptText: 'What inner support bands, adjustable drawstrings, or straps do you want to distribute weight?',
        category: 'ethnic_fusion',
        issue: 'weight',
        x: '62%',
        y: '64%',
      },
      {
        id: 'fusion-hardware',
        title: 'Fragile Skirt Zippers',
        desc: 'Weak plastic zippers split or break under the tension of heavy skirts.',
        promptText: 'Should heavy-duty metal zippers or safety clasp locks be standard on fusion skirts?',
        category: 'ethnic_fusion',
        issue: 'pricing',
        x: '50%',
        y: '80%',
      }
    ]
  },
  tops: {
    label: 'Tops & Shirts',
    image: '/top_blueprint.png',
    hotspots: [
      {
        id: 'tops-transparency',
        title: 'See-Through Fabrics',
        desc: 'Blouses and work shirts are made paper-thin, revealing underwear lines unless layered with a camisole.',
        promptText: 'What fabric GSM or weave density are you demanding to ensure single-layer opacity?',
        category: 'western_tops',
        issue: 'transparency',
        x: '48%',
        y: '45%',
      },
      {
        id: 'tops-gaping',
        title: 'Bust Button Gaping',
        desc: 'Standard button placements gap open at the chest, causing exposure risk when moving.',
        promptText: 'Would you prefer hidden security buttons, inner snaps, or revised placement intervals?',
        category: 'western_tops',
        issue: 'buttons',
        x: '50%',
        y: '36%',
      },
      {
        id: 'tops-armholes',
        title: 'Tight Armholes & Shoulders',
        desc: 'Rigid woven shirts restrict shoulder mobility, making reaching or driving uncomfortable.',
        promptText: 'How can cuts be redesigned (e.g. action backs, gussets) to improve comfort?',
        category: 'western_tops',
        issue: 'fit',
        x: '25%',
        y: '22%',
      },
      {
        id: 'tops-length',
        title: 'Excessive Cropping',
        desc: 'Standard tops are cropped too short, riding up and exposing the waist under normal movement.',
        promptText: 'What minimum hem length (in inches or cm) do you want for basic tops?',
        category: 'western_tops',
        issue: 'length',
        x: '48%',
        y: '70%',
      }
    ]
  },
  activewear: {
    label: 'Activewear & Gym',
    image: '/activewear_blueprint.png',
    hotspots: [
      {
        id: 'active-waist',
        title: 'Rolling Waistband',
        desc: 'Legging waistbands roll down or slip down during squats, running, or bending.',
        promptText: 'What waistband height or interior grip lining do you want to keep activewear secure?',
        category: 'activewear',
        issue: 'elastic',
        x: '50%',
        y: '35%',
      },
      {
        id: 'active-squat',
        title: 'Sheer Under Tension',
        desc: 'Leggings stretch out thin and become transparent at the hips and glutes during squat motions.',
        promptText: 'What weave thickness or test standards do you demand for activewear opacity?',
        category: 'activewear',
        issue: 'transparency',
        x: '38%',
        y: '58%',
      },
      {
        id: 'active-pockets',
        title: 'Lack of secure pockets',
        desc: 'No pockets or small key pockets that cannot hold a phone or card case during outdoor runs.',
        promptText: 'Where do you want phone pockets placed on activewear (side, back waistband)?',
        category: 'activewear',
        issue: 'pockets',
        x: '64%',
        y: '52%',
      },
      {
        id: 'active-seams',
        title: 'Chafing Flatlock Seams',
        desc: 'Abrasive thread choice or poor seam routing causes skin irritation and redness during high-intensity training.',
        promptText: 'What thread softness or flatlock stitch routes do you want for irritation-free exercise?',
        category: 'activewear',
        issue: 'durability',
        x: '50%',
        y: '75%',
      }
    ]
  }
};

export default function InteractiveBlueprint() {
  const [activeTab, setActiveTab] = useState('dresses');
  const [selectedSpot, setSelectedSpot] = useState(null);

  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
    setSelectedSpot(null);
  };

  const handleSpotClick = (spot) => {
    // If clicking already selected spot, zoom out/deselect
    if (selectedSpot?.id === spot.id) {
      setSelectedSpot(null);
    } else {
      setSelectedSpot(spot);
    }
  };

  const activeBlueprint = blueprints[activeTab];

  // Dynamic zoom style based on selected hotspot
  const zoomStyle = selectedSpot
    ? {
        transform: 'scale(1.85)',
        transformOrigin: `${selectedSpot.x} ${selectedSpot.y}`,
      }
    : {
        transform: 'scale(1)',
        transformOrigin: 'center center',
      };

  return (
    <div className="relative w-full max-w-sm md:max-w-none rounded-2xl overflow-hidden border border-border/60 shadow-lg bg-card group hover:shadow-xl transition-all duration-500 flex flex-col">
      {/* Scrollable Blueprint Tabs Selection */}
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

      {/* Blueprint Drawing Viewport (overflow hidden to crop zoomed image) */}
      <div className="aspect-[4/5] relative bg-accent select-none shrink-0 overflow-hidden">
        <div 
          className="w-full h-full relative transition-all duration-500 ease-in-out"
          style={zoomStyle}
        >
          <img 
            src={activeBlueprint.image} 
            alt={`${activeBlueprint.label} design blueprint illustration`}
            className="object-cover w-full h-full opacity-90"
          />

          {/* Hotspots Overlay */}
          {activeBlueprint.hotspots.map((spot) => (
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
      </div>

      {/* Dynamic Detail Overlay Card / Callout */}
      <div className="relative min-h-[156px] bg-background border-t border-border/40 p-4 flex flex-col justify-between shrink-0">
        {selectedSpot ? (
          <div className="h-full flex flex-col justify-between animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[9px] uppercase tracking-wider font-semibold text-primary block">
                    Frustration Highlighted
                  </span>
                  <span className="text-sm text-foreground font-serif font-bold block mt-0.5">
                    {selectedSpot.title}
                  </span>
                </div>
                <button 
                  onClick={() => setSelectedSpot(null)}
                  className="text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-accent transition-colors -mt-1 -mr-1"
                  aria-label="Close details"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[11px] text-muted-foreground mt-1 leading-normal font-sans">
                {selectedSpot.desc}
              </p>
              
              {/* Interactive Empowerment Message */}
              <div className="mt-2 bg-accent/40 border-l-2 border-primary/40 px-2 py-1.5 rounded-r">
                <span className="text-[9px] font-bold text-foreground block font-sans">
                  💡 How can we make this problem go away?
                </span>
                <span className="text-[10px] text-muted-foreground leading-snug block mt-0.5">
                  {selectedSpot.promptText}
                </span>
              </div>
            </div>
            
            <div className="flex gap-2 mt-3">
              <Button asChild size="sm" className="rounded-lg text-[11px] h-8 px-3 bg-primary text-primary-foreground hover:bg-primary/90 flex-1">
                <Link href={`/submit?category=${selectedSpot.category}&issue=${selectedSpot.issue}`}>
                  Report What You Want
                  <ArrowRight className="w-3 h-3 ml-1" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="rounded-lg text-[11px] h-8 px-3 border-border hover:bg-accent text-foreground flex-1">
                <Link href={`/feed?category=${selectedSpot.category}`}>
                  Explore Feed
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col justify-center items-center text-center py-2 space-y-2 animate-in fade-in duration-300">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-medium tracking-wide text-primary bg-primary/5 rounded-full border border-primary/10">
              <Sparkles className="w-3 h-3 text-primary animate-pulse" />
              <span>We know about these issues & hundreds more</span>
            </div>
            <p className="text-xs text-foreground font-serif font-semibold leading-snug max-w-[280px]">
              Select an apparel blueprint tab and click any pulsing point to tell us what you want brands to change.
            </p>
            <p className="text-[10px] text-muted-foreground leading-normal max-w-[260px] font-sans">
              We look up to your voice to demand the exact pocket sizes, fabrics, and measurement bounds you need.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
