// Product category + issue type taxonomy for Prolve
export const CATEGORIES = {
  kurtis: {
    label: 'Kurtis & Tunics',
    marker: '●',
    color: '#F20042',
    issues: {
      fit: 'Fit & Sizing Issues',
      fabric: 'Fabric Quality',
      utility: 'Lack of Pockets',
      durability: 'Stitching/Seam Failure',
      design: 'Design & Style',
      sizing: 'Inconsistent Sizing',
      pricing: 'Pricing Issues',
      comfort: 'Comfort Problems',
      bleeding: 'Color Bleeding',
      shrinkage: 'Wash Shrinkage',
      buttons: 'Button/Fastener Quality',
      other: 'Other'
    }
  },
  salwar_kameez: {
    label: 'Salwar Kameez Sets',
    marker: '●',
    color: '#D4003A',
    issues: {
      fit: 'Fit & Sizing Issues',
      fabric: 'Fabric Quality',
      stitching: 'Tailoring/Stitching',
      dupatta: 'Dupatta Length/Quality',
      design: 'Design & Style',
      durability: 'Durability & Wear',
      sizing: 'Inconsistent Sizing',
      pricing: 'Pricing Issues',
      transparency: 'Transparency Issues',
      embroidery: 'Embroidery Quality',
      other: 'Other'
    }
  },
  jeans: {
    label: 'Jeans & Denims',
    marker: '●',
    color: '#34367A',
    issues: {
      fit: 'Fit & Sizing Issues',
      fabric: 'Fabric Quality',
      fading: 'Premature Fading',
      stretch: 'Stretch Retention/Baggy Knee',
      pockets: 'Pocket Size/Utility',
      waist: 'Gap at Waistband',
      length: 'Inconsistent Length',
      pricing: 'Pricing Issues',
      hardware: 'Zipper/Button Quality',
      thigh_wear: 'Inner Thigh Wear',
      other: 'Other'
    }
  },
  western_tops: {
    label: 'Western Tops & Shirts',
    marker: '●',
    color: '#FF4D4D',
    issues: {
      fit: 'Bust/Shoulder Fit',
      transparency: 'Transparency Issues',
      length: 'Too Short/Long',
      buttons: 'Button Gaping',
      fabric: 'Fabric Quality',
      neckline: 'Neckline Gaping',
      sleeves: 'Sleeve Length/Fit',
      wrinkling: 'Excessive Wrinkling',
      other: 'Other'
    }
  },
  bottomwear: {
    label: 'Bottomwear (Pants, Leggings, Palazzos)',
    marker: '●',
    color: '#2C3E50',
    issues: {
      waist: 'Waistband Comfort',
      length: 'Length Issues',
      pockets: 'Lack of Pockets',
      pilling: 'Fabric Pilling',
      transparency: 'Transparency Issues',
      zipper: 'Hardware Quality',
      lining: 'Lack of Lining',
      fit: 'Hip/Thigh Fit',
      chafing: 'Inner Thigh Chafing',
      elastic: 'Waistband Rolling/Tightness',
      crotch: 'Crotch Slippage/Sagging',
      other: 'Other'
    }
  },
  dresses: {
    label: 'Western Dresses',
    marker: '●',
    color: '#C70039',
    issues: {
      length: 'Inconsistent Length',
      zipper: 'Zip/Fastener Quality',
      lining: 'Lining Issues',
      transparency: 'Transparency Issues',
      armhole: 'Armhole Fit',
      straps: 'Strap Durability',
      neckline: 'Neckline Gaping',
      fabric: 'Fabric Feel/Quality',
      creasing: 'Excessive Creasing',
      sizing: 'Sizing Inconsistency',
      other: 'Other'
    }
  },
  activewear: {
    label: 'Activewear & Gym',
    marker: '●',
    color: '#4C4FAD',
    issues: {
      fit: 'Fit & Sizing Issues',
      fabric: 'Sweat Stains/Breathability',
      moisture: 'Moisture Wicking Failure',
      support: 'Inadequate Support',
      transparency: 'Squat-Proof Issues',
      pockets: 'Lack of Phone Pockets',
      durability: 'Seam Failure During Exercise',
      pricing: 'Pricing Issues',
      elastic: 'Waistband Rolling Down',
      other: 'Other'
    }
  },
  ethnic_fusion: {
    label: 'Ethnic Fusion/Indo-Western',
    marker: '●',
    color: '#8E44AD',
    issues: {
      fit: 'Complex Fit Issues',
      fabric: 'Fabric Quality',
      attachment: 'Hardware/Drape Attachment',
      weight: 'Excessive Weight',
      comfort: 'Skin Irritation (Sequins/Work)',
      versatility: 'Lack of Styling Options',
      pricing: 'High Price vs Quality',
      other: 'Other'
    }
  },
  sarees: {
    label: 'Sarees & Blouses',
    marker: '●',
    color: '#E0115F',
    issues: {
      armhole: 'Armhole/Sleeve Bunching',
      cups: 'Uncomfortable Built-in Cups',
      fabric: 'Itchy/Rigid Fall Fabric',
      back_gaping: 'Back Neck Gaping',
      petticoat: 'Petticoat Waistband Bruising',
      drape: 'Pre-stitched Drape Slippage',
      length: 'Saree/Pleat Length Mismatch',
      pricing: 'Overpriced Readymade Blouses',
      hardware: 'Loose Hooks/Zipper Quality',
      chafing: 'Underarm/Seam Chafing',
      other: 'Other'
    }
  },
  maternity: {
    label: 'Maternity Wear',
    marker: '●',
    color: '#FFC300',
    issues: {
      belly: 'Belly Support/Comfort',
      nursing: 'Nursing Access Utility',
      stretch: 'Fabric Stretchability',
      growth: 'Post-Pregnancy Utility',
      seams: 'Itchy/Uncomfortable Seams',
      breathability: 'Fabric Breathability',
      style: 'Outdated Styles',
      fit: 'Sizing Confusion',
      other: 'Other'
    }
  },
  lingerie: {
    label: 'Lingerie & Shapewear',
    marker: '●',
    color: '#900C3F',
    issues: {
      straps: 'Strap Digging/Slipping',
      wire: 'Underwire Discomfort',
      support: 'Inadequate Support',
      elastic: 'Elastic Longevity',
      visibility: 'Visible Seam Lines',
      breathability: 'Fabric Breathability',
      hooks: 'Hook/Clasp Durability',
      sizing: 'Lack of Size Inclusivity',
      other: 'Other'
    }
  },
  sleepwear: {
    label: 'Sleep & Loungewear',
    marker: '●',
    color: '#17A589',
    issues: {
      softness: 'Fabric Softness',
      waistband: 'Waistband Comfort',
      seams: 'Seam Irritation',
      breathability: 'Overheating at Night',
      shrinkage: 'Wash Shrinkage',
      durability: 'Fabric Thinning',
      transparency: 'Transparency Issues',
      pockets: 'Lack of Pockets',
      other: 'Other'
    }
  },
  winterwear: {
    label: 'Winterwear & Knits',
    marker: '●',
    color: '#2E86C1',
    issues: {
      pilling: 'Pilling & Fuzzing',
      itchiness: 'Wool/Fabric Itchiness',
      shape: 'Shape Retention (Stretch)',
      warmth: 'Inadequate Warmth',
      hardware: 'Heavy Zipper/Buttons',
      pockets: 'Lack of Pockets',
      shrinkage: 'Wash Shrinkage',
      weight: 'Excessive Weight',
      bulk: 'Too Bulky/Unflattering',
      other: 'Other'
    }
  }
};

export const CATEGORY_LIST = Object.entries(CATEGORIES).map(([key, val]) => ({
  id: key,
  ...val
}));

export const SEVERITY_LEVELS = {
  high: { label: 'High', color: '#F20042', weight: 3 },
  medium: { label: 'Medium', color: '#D4003A', weight: 2 },
  low: { label: 'Low', color: '#4C4FAD', weight: 1 }
};
