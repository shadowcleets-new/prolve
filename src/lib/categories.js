// Product category + issue type taxonomy for Prolve
export const CATEGORIES = {
  kurtis: {
    label: 'Kurtis',
    marker: '●',
    color: '#F20042', // Vibrant Crimson
    issues: {
      fit: 'Fit & Sizing Issues',
      fabric: 'Fabric Quality',
      utility: 'Lack of Utility (pockets, etc.)',
      durability: 'Durability & Wear',
      design: 'Design & Style',
      sizing: 'Inconsistent Sizing',
      pricing: 'Pricing Issues',
      comfort: 'Comfort Problems',
      other: 'Other'
    }
  },
  salwar_kameez: {
    label: 'Salwar Kameez',
    marker: '●',
    color: '#D4003A', // Darker Crimson
    issues: {
      fit: 'Fit & Sizing Issues',
      fabric: 'Fabric Quality',
      stitching: 'Stitching & Tailoring',
      dupatta: 'Dupatta Issues',
      design: 'Design & Style',
      durability: 'Durability & Wear',
      sizing: 'Inconsistent Sizing',
      pricing: 'Pricing Issues',
      other: 'Other'
    }
  },
  jeans: {
    label: 'Jeans',
    marker: '●',
    color: '#34367A', // Lighter Indigo
    issues: {
      fit: 'Fit & Sizing Issues',
      fabric: 'Fabric Quality',
      fading: 'Color Fading',
      stretch: 'Stretch & Shape Retention',
      pockets: 'Pocket Issues',
      waist: 'Waistband Problems',
      length: 'Length Issues',
      pricing: 'Pricing Issues',
      other: 'Other'
    }
  },
  tshirts: {
    label: 'T-Shirts',
    marker: '●',
    color: '#1A1B41', // Deep Indigo
    issues: {
      fit: 'Fit & Sizing Issues',
      fabric: 'Fabric Quality',
      shrinkage: 'Shrinkage After Wash',
      neckline: 'Neckline Issues',
      print: 'Print/Design Durability',
      transparency: 'Transparency Issues',
      pricing: 'Pricing Issues',
      other: 'Other'
    }
  },
  innerwear: {
    label: 'Innerwear',
    marker: '●',
    color: '#B20031', // Dark Crimson
    issues: {
      fit: 'Fit & Sizing Issues',
      fabric: 'Fabric Quality',
      comfort: 'Comfort & Support',
      elastic: 'Elastic & Band Issues',
      durability: 'Durability & Wear',
      sizing: 'Inconsistent Sizing',
      availability: 'Size Availability',
      pricing: 'Pricing Issues',
      other: 'Other'
    }
  },
  activewear: {
    label: 'Activewear',
    marker: '●',
    color: '#4C4FAD', // Soft Indigo
    issues: {
      fit: 'Fit & Sizing Issues',
      fabric: 'Fabric Quality',
      moisture: 'Moisture Wicking',
      support: 'Support Issues',
      transparency: 'Transparency When Stretched',
      pockets: 'Lack of Pockets',
      durability: 'Durability & Wear',
      pricing: 'Pricing Issues',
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
