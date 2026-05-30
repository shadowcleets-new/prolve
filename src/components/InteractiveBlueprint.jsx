'use client';
import { useState, useCallback, useRef, useEffect } from 'react';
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
        id: 'dress-zipper',
        title: 'Hard-to-reach Zipper',
        desc: 'Invisible side or back zippers are placed in awkward angles, making it nearly impossible to dress or undress without assistance, and they frequently snag on the lining.',
        promptText: 'Would you pay more for a dress if it featured a smooth, side-placed zipper or a flexible stretch panel instead of a back-zip?',
        category: 'dresses',
        issue: 'zipper',
        x: '38%',
        y: '38%',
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
        title: 'Shallow Side Pockets',
        desc: 'Side pockets are too shallow to hold a smartphone safely, and keys easily tear the thin inner lining.',
        promptText: 'What pocket depth and lining durability standards do you expect for coats?',
        category: 'western_tops',
        issue: 'fabric',
        x: '37%',
        y: '54%',
      },
      {
        id: 'tops-gaping',
        title: 'Slipping Waist Belt',
        desc: 'The waist belt lacks secure loops and frequently slips loose, causing the coat to open up while walking.',
        promptText: 'Would you prefer a double-loop buckle or inner button anchors to keep the belt secure?',
        category: 'western_tops',
        issue: 'buttons',
        x: '52%',
        y: '38%',
      },
      {
        id: 'tops-armholes',
        title: 'Restricted Shoulder Movement',
        desc: 'Tight armholes and stiff shoulder cuts restrict arm movement, especially when worn over sweaters or layers.',
        promptText: 'What shoulder cut adjustments or gussets would you like to see for layered outerwear?',
        category: 'western_tops',
        issue: 'fit',
        x: '32%',
        y: '25%',
      },
      {
        id: 'tops-length',
        title: 'Excessive Coat Length',
        desc: 'The coat hem is cut too long, causing it to drag on stairs and collect dirt under ordinary movement.',
        promptText: 'What length choices (e.g. mid-thigh, knee, calf) should brands offer for outerwear?',
        category: 'western_tops',
        issue: 'length',
        x: '50%',
        y: '83%',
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
        y: '25%',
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
        title: 'Boxy Waist Fit',
        desc: 'Excess fabric bunches at the back because men\'s-style shirts ignore women\'s waist curves.',
        promptText: 'Do you want side-tie options, back darts, or stretch inserts to fix the boxy back?',
        category: 'western_tops',
        issue: 'fabric',
        x: '72%',
        y: '60%',
      },
      {
        id: 'shirts-transparency',
        title: 'Thin / Sheer Fabric',
        desc: 'Even solid-colored linen and cotton shirts are often woven too thin, making them translucent under sunlight and showing undergarment outlines.',
        promptText: 'What minimum fabric weight (GSM) do you expect for a standard opaque button-down?',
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
        x: '38%',
        y: '18%',
      },
      {
        id: 'jeans-pockets',
        title: 'Tiny Front Pockets',
        desc: 'Front pockets are cut extremely shallow (under 3 inches), dropping keys and phones instantly.',
        promptText: 'Exactly what pocket length or shape do you want to hold everyday carry securely?',
        category: 'jeans',
        issue: 'pockets',
        x: '38%',
        y: '21%',
      },
      {
        id: 'jeans-thigh',
        title: 'Inner Thigh Friction',
        desc: 'Fabric thins, pills, and tears quickly at the inner thighs due to walking friction.',
        promptText: 'What fabric reinforcement or stitch pattern do you want brands to use to stop inner thigh rips?',
        category: 'jeans',
        issue: 'thigh_wear',
        x: '45%',
        y: '35%',
      },
      {
        id: 'jeans-stretch',
        title: 'Sagging Knee Stretch',
        desc: 'Denim stretches out rapidly and bags at the knees, losing shape after a single wear.',
        promptText: 'What cotton-to-stretch ratio or shape retention standard do you want for all-day wear?',
        category: 'jeans',
        issue: 'stretch',
        x: '38%',
        y: '54%',
      },
    ],
  },

  pants: {
    label: 'Pants & Trousers',
    image: '/pants.png',
    hotspots: [
      {
        id: 'pants-rise',
        title: 'Waistband Digging',
        desc: 'High-waisted trousers fit perfectly while standing but dig painfully into the stomach and ribs when sitting.',
        promptText: 'Would you prefer elasticated back panels or contoured waistbands to prevent sitting discomfort?',
        category: 'bottomwear',
        issue: 'waist',
        x: '50%',
        y: '19%',
      },
      {
        id: 'pants-pockets',
        title: 'Fake Pocket Seams',
        desc: 'Many trousers show pocket stitching but have no actual opening — purely decorative.',
        promptText: 'Should functional side pockets be mandatory on all women\'s trousers?',
        category: 'bottomwear',
        issue: 'pockets',
        x: '71%',
        y: '25%',
      },
      {
        id: 'pants-thigh',
        title: 'Thigh-to-Waist Proportion',
        desc: 'Trousers that fit the thighs are too big at the waist and vice versa — no in-between.',
        promptText: 'Should brands offer separate waist and hip sizing like men\'s trousers?',
        category: 'bottomwear',
        issue: 'fit',
        x: '59%',
        y: '45%',
      },
      {
        id: 'pants-length',
        title: 'One-Size Inseam',
        desc: 'Trouser inseam is offered in one length only, leaving petite and tall women to hem constantly.',
        promptText: 'Which inseam lengths (petite / regular / tall) should every trouser come in?',
        category: 'bottomwear',
        issue: 'length',
        x: '59%',
        y: '81%',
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
        x: '63%',
        y: '48%',
      },
      {
        id: 'kurtis-stitching',
        title: 'Weak Side Seams',
        desc: 'Stitching unravels along the side seams under standard movement or sitting, leading to fabric splitting.',
        promptText: 'What reinforced stitches or bar-tack details do you want brands to apply to side seams?',
        category: 'kurtis',
        issue: 'durability',
        x: '31%',
        y: '58%',
      },
      {
        id: 'kurtis-bleeding',
        title: 'Vibrant Dye Bleeding',
        desc: 'Dyes bleed heavily in cold washes, staining other clothing and fading the pattern rapidly.',
        promptText: 'What fastness standards or pre-washed fabric guarantees do you demand from brands?',
        category: 'kurtis',
        issue: 'bleeding',
        x: '50%',
        y: '84%',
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
        title: 'Tight Contrast Sleeves',
        desc: 'The contrast sleeves are cut extremely narrow compared to the main body, restricting elbow and arm movement when bent.',
        promptText: 'Should brands adopt a standard arm-circumference ratio for sleeve sizing?',
        category: 'salwar_kameez',
        issue: 'dupatta',
        x: '32%',
        y: '32%',
      },
      {
        id: 'salwar-transparency',
        title: 'Unlined Body Fabric',
        desc: 'The lightweight fabric of the kameez is semi-sheer and unlined, showing outlines unless worn with a full camisole.',
        promptText: 'What fabric thickness or lining weight do you want brands to include as standard?',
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
        x: '65%',
        y: '30%',
      },
    ],
  },

  ethnic_fusion: {
    label: 'Ethnic Fusion',
    image: '/ethnic_fusion.png',
    hotspots: [
      {
        id: 'fusion-drape',
        title: 'Tight Mandarin Collar',
        desc: 'The stiff embroidered collar is cut too tight, pressing against the throat when fully closed.',
        promptText: 'What neck circumference standards or collar height should brands adopt for comfort?',
        category: 'ethnic_fusion',
        issue: 'attachment',
        x: '50%',
        y: '16%',
      },
      {
        id: 'fusion-sequins',
        title: 'Sequined Fabric Chafing',
        desc: 'Border sequins and embroidery scratch and chafe against the arms and wrists when moving.',
        promptText: 'What border linings or soft satin backings do you want to keep embroidered edges comfortable?',
        category: 'ethnic_fusion',
        issue: 'comfort',
        x: '71%',
        y: '44%',
      },
      {
        id: 'fusion-weight',
        title: 'Uncomfortable Outfit Weight',
        desc: 'Heavy fusion skirts or jackets drag the waistband down, putting pressure on hips and shoulders.',
        promptText: 'What inner support bands, adjustable drawstrings, or straps do you want to distribute weight?',
        category: 'ethnic_fusion',
        issue: 'weight',
        x: '38%',
        y: '58%',
      },
      {
        id: 'fusion-hardware',
        title: 'Weak Front Closures',
        desc: 'The front metal loops and buttons are poorly attached, easily popping open under chest tension.',
        promptText: 'Should heavy-duty snap buttons or concealed zipper closures be standard on fusion shirts?',
        category: 'ethnic_fusion',
        issue: 'pricing',
        x: '50%',
        y: '28%',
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
        x: '67%',
        y: '21%',
      },
      {
        id: 'active-squat',
        title: 'Sheer Under Tension',
        desc: 'Leggings stretch thin and become transparent at the hips and glutes during squats.',
        promptText: 'What weave thickness or test standards do you demand for activewear opacity?',
        category: 'activewear',
        issue: 'transparency',
        x: '58%',
        y: '33%',
      },
      {
        id: 'active-pockets',
        title: 'Bouncing Side Pockets',
        desc: 'Side pockets are too shallow or loose, causing smartphones to bounce heavily or slip out during runs.',
        promptText: 'Do you prefer zipper closures or compression elastic bands to lock phones in side pockets?',
        category: 'activewear',
        issue: 'pockets',
        x: '80%',
        y: '35%',
      },
      {
        id: 'active-seams',
        title: 'Chafing Flatlock Seams',
        desc: 'Abrasive thread or poor flatlock seam routing on sports bras and leggings causes skin irritation during high-intensity training.',
        promptText: 'What thread softness or flatlock stitch routes do you want for irritation-free exercise?',
        category: 'activewear',
        issue: 'durability',
        x: '22%',
        y: '31%',
      },
    ],
  },

  sarees: {
    label: 'Sarees & Blouses',
    image: '/sarees.png',
    hotspots: [
      {
        id: 'sarees-back-gaping',
        title: 'Back Neck Gaping',
        desc: 'Blouse shoulders fall off constantly and the back neck gapes due to poor neck-width proportions.',
        promptText: 'Should readymade blouses feature elastic drawstrings or strap anchors to prevent shoulder slippage?',
        category: 'sarees',
        issue: 'back_gaping',
        x: '74%',
        y: '52%',
      },
      {
        id: 'sarees-cups',
        title: 'Built-in Cup Positioning',
        desc: 'Built-in chest padding is stitched in rigid, standardized heights that rarely align with real body curves.',
        promptText: 'Would you prefer blouses with removable cups or custom cup-height options?',
        category: 'sarees',
        issue: 'cups',
        x: '75%',
        y: '29%',
      },
      {
        id: 'sarees-drape',
        title: 'Drape Slippage',
        desc: 'Pre-stitched pleats use weak hook fasteners that slip loose under walking movement, causing drape sagging.',
        promptText: 'Do you want inner waistband belt locks or zipper pleat panels to secure pre-stitched sarees?',
        category: 'sarees',
        issue: 'drape',
        x: '25%',
        y: '55%',
      },
      {
        id: 'sarees-fabric',
        title: 'Itchy Fall Fabric',
        desc: 'The synthetic cotton-polyester fall fabric is rough, causing skin chafing and uneven pleat drapes.',
        promptText: 'Should falls be made from organic pre-washed cotton or satin for premium draping?',
        category: 'sarees',
        issue: 'fabric',
        x: '30%',
        y: '83%',
      },
    ],
  },

  maternity: {
    label: 'Maternity',
    image: '/maternity.png',
    hotspots: [
      {
        id: 'maternity-belly',
        title: 'Belly Support Digging',
        desc: 'Over-belly waistbands are often made with cheap elastic that rolls down or digs into the ribs.',
        promptText: 'Should brands use soft micromodal or adjustable button elastic tabs in maternity waistbands?',
        category: 'maternity',
        issue: 'belly',
        x: '44%',
        y: '45%',
      },
      {
        id: 'maternity-nursing',
        title: 'Nursing Access Angle',
        desc: 'Invisible zippers for nursing are often placed too low or are too short, making feeding access difficult.',
        promptText: 'Do you prefer front vertical double-zip openings or horizontal wrap folds for nursing access?',
        category: 'maternity',
        issue: 'nursing',
        x: '53%',
        y: '31%',
      },
      {
        id: 'maternity-seams',
        title: 'Itchy & Rigid Seams',
        desc: 'While fabric is stretchy, the thread and stitching around seams do not stretch, causing itching and digging.',
        promptText: 'Should brands mandate flatlock stitching with nylon wooly threads for all maternity seams?',
        category: 'maternity',
        issue: 'seams',
        x: '43%',
        y: '63%',
      },
      {
        id: 'maternity-fit',
        title: 'Tight Sleeves',
        desc: 'Outerwear and sleeve cuffs lack stretch, ignoring arm swelling during pregnancy.',
        promptText: 'What type of sleeve cuffs (e.g. rib knit, loose elastic, wide cuffs) do you prefer?',
        category: 'maternity',
        issue: 'fit',
        x: '73%',
        y: '40%',
      },
    ],
  },

  lingerie: {
    label: 'Lingerie',
    image: '/lingerie.png',
    hotspots: [
      {
        id: 'lingerie-straps',
        title: 'Strap Digging',
        desc: 'Narrow shoulder straps concentrate the weight of the chest, creating deep, painful shoulder grooves.',
        promptText: 'Should wider, padded straps be standard for D-cup sizes and above?',
        category: 'lingerie',
        issue: 'straps',
        x: '30%',
        y: '22%',
      },
      {
        id: 'lingerie-wire',
        title: 'Underwire Poking',
        desc: 'Standard steel wire casings tear open within a few washes, causing the metal to poke directly into the ribs.',
        promptText: 'Should brands replace steel underwires with flexible resin channels or seamless padding?',
        category: 'lingerie',
        issue: 'wire',
        x: '29%',
        y: '42%',
      },
      {
        id: 'lingerie-elastic',
        title: 'Waistband Rolling',
        desc: 'Lower band elastic stretches out of shape or rolls up, losing cup support completely.',
        promptText: 'What width and fabric composition should support bands have to prevent roll-up?',
        category: 'lingerie',
        issue: 'elastic',
        x: '50%',
        y: '44%',
      },
      {
        id: 'lingerie-sizing',
        title: 'Standard Cup Mismatch',
        desc: 'S/M/L sizing in bralettes fails to accommodate different band-to-cup ratios, creating cup gaping.',
        promptText: 'Should brands offer cup-specific sizes (like 32DD) instead of generic S/M/L sizing?',
        category: 'lingerie',
        issue: 'sizing',
        x: '27%',
        y: '32%',
      },
    ],
  },

  sleepwear: {
    label: 'Sleepwear',
    image: '/sleepwear.png',
    hotspots: [
      {
        id: 'sleepwear-seams',
        title: 'Seam Irritation',
        desc: 'Overlocked synthetic seams rub against the skin, causing redness and sleep disruption.',
        promptText: 'Should sleepwear utilize seamless bonding or flat-felled organic seams as standard?',
        category: 'sleepwear',
        issue: 'seams',
        x: '50%',
        y: '12%',
      },
      {
        id: 'sleepwear-breathability',
        title: 'Fabric Overheating',
        desc: 'Polyester-blend satin looks beautiful but traps body heat, causing nighttime sweating.',
        promptText: 'Should brands prioritize 100% bamboo, Tencel, or organic cotton for sleepwear lines?',
        category: 'sleepwear',
        issue: 'breathability',
        x: '50%',
        y: '24%',
      },
      {
        id: 'sleepwear-waistband',
        title: 'Constricting Waistband',
        desc: 'Heavy elastic in pajamas is stitched down too tight, leaving deep red marks on the skin by morning.',
        promptText: 'Do you prefer wide, soft elastic bands or adjustable drawstring ribbons for pajama waistbands?',
        category: 'sleepwear',
        issue: 'waistband',
        x: '50%',
        y: '38%',
      },
      {
        id: 'sleepwear-pockets',
        title: 'No Pockets',
        desc: 'Loungewear pants have zero pockets, leaving no place to carry a phone or keys at home.',
        promptText: 'Should deep side-seam pockets be included in all loungewear trousers?',
        category: 'sleepwear',
        issue: 'pockets',
        x: '63%',
        y: '48%',
      },
    ],
  },

  winterwear: {
    label: 'Winterwear',
    image: '/winterwear.png',
    hotspots: [
      {
        id: 'winterwear-pilling',
        title: 'Knit Pilling',
        desc: 'Wool and synthetic blends pill heavily at the underarms and chest after just one or two wears.',
        promptText: 'What fiber blend or tight-knit standard should brands follow to prevent pilling?',
        category: 'winterwear',
        issue: 'pilling',
        x: '50%',
        y: '40%',
      },
      {
        id: 'winterwear-itchiness',
        title: 'Wool Itchiness',
        desc: 'Direct skin contact with wool collars or turtlenecks causes severe itching and skin irritation.',
        promptText: 'Should winter sweaters feature brushed cotton or modal lining inside collars?',
        category: 'winterwear',
        issue: 'itchiness',
        x: '50%',
        y: '20%',
      },
      {
        id: 'winterwear-shape',
        title: 'Lost Cuff Elasticity',
        desc: 'Ribbed cuffs lose their shape after a few stretches, letting cold air flow up the sleeves.',
        promptText: 'Would you support adding elastane-reinforced ribbing to keep sleeve cuffs snug?',
        category: 'winterwear',
        issue: 'shape',
        x: '14%',
        y: '70%',
      },
      {
        id: 'winterwear-pockets',
        title: 'Lack of Pockets',
        desc: 'Winter sweaters either completely lack functional pockets, or the knitted pockets stretch and sag under the weight of a phone, dragging down the entire hem.',
        promptText: 'Should winter sweaters feature reinforced double-knit pockets or secure zipper closures?',
        category: 'winterwear',
        issue: 'pockets',
        x: '30%',
        y: '52%',
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function InteractiveBlueprint() {
  const [activeTab, setActiveTab] = useState('dresses');
  const [displayTab, setDisplayTab] = useState('dresses');
  const [isChanging, setIsChanging] = useState(false);
  const [selectedSpotId, setSelectedSpotId] = useState(null);
  const [tabCoords, setTabCoords] = useState({ left: 0, width: 0 });
  const containerRef = useRef(null);

  // Horizontal scroll via mouse wheel
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const onWheel = (e) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        container.scrollLeft += e.deltaY * 0.8;
      }
    };
    container.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', onWheel);
    };
  }, []);

  useEffect(() => {
    const updateCoords = () => {
      if (!containerRef.current) return;
      const activeEl = containerRef.current.querySelector('[data-active="true"]');
      if (activeEl) {
        setTabCoords({
          left: activeEl.offsetLeft,
          width: activeEl.offsetWidth,
        });
      }
    };

    updateCoords();
    window.addEventListener('resize', updateCoords);
    
    // Smoothly scroll the active tab into center view of the tab list on mobile
    if (containerRef.current) {
      const activeEl = containerRef.current.querySelector('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }

    return () => {
      window.removeEventListener('resize', updateCoords);
    };
  }, [activeTab]);

  const activeBlueprint = blueprints[displayTab];
  const hotspots = activeBlueprint.hotspots;
  const selectedIndex = hotspots.findIndex((s) => s.id === selectedSpotId);
  const selectedSpot = selectedIndex >= 0 ? hotspots[selectedIndex] : null;

  // Switch tab → reset selection
  const handleTabChange = useCallback((key) => {
    if (key === activeTab) return;
    setIsChanging(true);
    setSelectedSpotId(null);
    setActiveTab(key);
    
    setTimeout(() => {
      setDisplayTab(key);
      setIsChanging(false);
    }, 200);
  }, [activeTab]);

  // Click dot → zoom in (or zoom out if same dot)
  const handleSpotClick = useCallback((spot) => {
    setSelectedSpotId((prev) => (prev === spot.id ? null : spot.id));
  }, []);

  // Arrow navigation — wraps around
  const navigate = useCallback((dir) => {
    setSelectedSpotId((prev) => {
      const list = blueprints[displayTab].hotspots;
      const idx = list.findIndex((s) => s.id === prev);
      const next = (idx + dir + list.length) % list.length;
      return list[next].id;
    });
  }, [displayTab]);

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
      <div 
        ref={containerRef}
        className="bg-accent/40 border-b border-border/40 p-3 flex gap-2 overflow-x-auto scrollbar-sleek shrink-0 relative"
      >
        {/* Sliding active backdrop */}
        {tabCoords.width > 0 && (
          <div 
            className="absolute top-3 bottom-3 bg-primary rounded-lg transition-all duration-300 ease-out-cubic pointer-events-none shadow-sm z-0"
            style={{
              left: `${tabCoords.left}px`,
              width: `${tabCoords.width}px`
            }}
          />
        )}
        {Object.entries(blueprints).map(([key, data]) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              data-active={isActive}
              onClick={() => handleTabChange(key)}
              className={`relative z-10 px-3.5 py-2 sm:px-3 sm:py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-300 ${
                isActive
                  ? 'text-primary-foreground'
                  : 'bg-transparent border border-transparent text-muted-foreground hover:text-foreground hover:bg-accent/40'
              }`}
            >
              {data.label}
            </button>
          );
        })}
      </div>

      {/* ── Image Viewport ──────────────────────────────────────── */}
      {/* aspect-[9/16] perfectly matches the 941×1672 px user images */}
      <div className="aspect-[9/16] relative bg-accent select-none shrink-0 overflow-hidden">

        {/* Zoomable layer */}
        <div 
          className={`w-full h-full relative transition-all duration-200 ease-out-cubic ${
            isChanging ? 'opacity-0 scale-[0.98] blur-[2px]' : 'opacity-100 scale-100 blur-0'
          }`}
          style={zoomStyle}
        >
          {Object.entries(blueprints).map(([key, data]) => {
            const isTabActive = displayTab === key;
            return (
              <img
                key={key}
                src={data.image}
                alt={`${data.label} illustration`}
                className={`absolute inset-0 object-cover w-full h-full transition-opacity duration-300 ${
                  isTabActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                draggable={false}
              />
            );
          })}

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
                  <span 
                    className="absolute w-6 h-6 rounded-full animate-ping" 
                    style={{ backgroundColor: 'var(--hotspot-glow)' }}
                  />
                )}
                {/* Outer rotating glow ring for active hotspot */}
                {isActive && (
                  <span 
                    className="absolute inset-1.5 rounded-full border border-dashed animate-spin [animation-duration:8s] scale-150 z-0" 
                    style={{ borderColor: 'var(--hotspot-border)' }}
                  />
                )}
                {/* Core dot */}
                <span
                  className={`relative z-10 rounded-full border-2 border-background shadow-lg transition-all duration-300 ${
                    isActive ? 'w-5 h-5 scale-125' : 'w-3.5 h-3.5 group-hover/spot:scale-110'
                  }`}
                  style={{
                    backgroundColor: 'var(--hotspot)',
                    boxShadow: isActive ? '0 0 0 3px var(--hotspot-glow)' : 'none'
                  }}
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
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-background/90 dark:bg-background/80 backdrop-blur-sm border border-border/50 rounded-full shadow-md hover:bg-accent transition-all duration-200 active:scale-95 z-30 pointer-events-auto after:absolute after:inset-[-6px] after:content-['']"
              aria-label="Previous issue"
            >
              <ChevronLeft className="w-4 h-4 text-foreground" />
            </button>
            <button
              onClick={() => navigate(1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-background/90 dark:bg-background/80 backdrop-blur-sm border border-border/50 rounded-full shadow-md hover:bg-accent transition-all duration-200 active:scale-95 z-30 pointer-events-auto after:absolute after:inset-[-6px] after:content-['']"
              aria-label="Next issue"
            >
              <ChevronRight className="w-4 h-4 text-foreground" />
            </button>
          </>
        )}

        {/* ── Detail Card Overlay ────────────────────────────────────── */}
        {selectedSpot ? (
          <div className="absolute bottom-2.5 sm:bottom-3 left-2.5 sm:left-3 right-2.5 sm:right-3 z-40 bg-background/95 dark:bg-background/90 backdrop-blur-md p-3 sm:p-4 rounded-xl border border-border/60 shadow-lg pointer-events-auto animate-in fade-in slide-in-from-bottom-5 duration-500 ease-out-cubic">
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
                  className="relative text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-accent transition-colors shrink-0 -mt-1 -mr-1 after:absolute after:inset-[-8px] after:content-['']"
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
                  className="relative w-7 h-7 flex items-center justify-center rounded-full border border-border hover:bg-accent transition-colors shrink-0 after:absolute after:inset-[-8px] after:content-['']"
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
                  className="relative w-7 h-7 flex items-center justify-center rounded-full border border-border hover:bg-accent transition-colors shrink-0 after:absolute after:inset-[-8px] after:content-['']"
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
                  className="rounded-lg text-xs h-11 md:h-9 bg-primary text-primary-foreground hover:bg-primary/90 flex-1 md:flex-initial md:w-auto md:px-6 whitespace-nowrap"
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
                  className="rounded-lg text-xs h-11 md:h-9 border-border hover:bg-accent text-foreground flex-1 md:flex-initial md:w-auto md:px-6 whitespace-nowrap"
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
