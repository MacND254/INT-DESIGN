export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  colors: {
    black: string;
    gold: string;
    goldLight: string;
    goldDark: string;
    white: string;
    cream: string;
  };
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'luxury-gold',
    name: 'Luxury Gold & Onyx (Default)',
    description: 'Signature obsidian black, architectural gold, and warm alabaster cream.',
    colors: {
      black: '#0A0A0A',
      gold: '#D4AF37',
      goldLight: '#E6C968',
      goldDark: '#B38F22',
      white: '#FFFFFF',
      cream: '#F5F2EB',
    },
  },
  {
    id: 'champagne-ivory',
    name: 'Champagne & Espresso',
    description: 'Deep espresso charcoal paired with soft champagne bronze and ivory.',
    colors: {
      black: '#1A1412',
      gold: '#C8A27A',
      goldLight: '#DFC1A0',
      goldDark: '#9D7750',
      white: '#FFFFFF',
      cream: '#F7F3EE',
    },
  },
  {
    id: 'emerald-brass',
    name: 'Emerald & Brushed Brass',
    description: 'Rich architectural forest obsidian with warm antique brass accents.',
    colors: {
      black: '#0B1914',
      gold: '#C9A44B',
      goldLight: '#E2C374',
      goldDark: '#9C7B2E',
      white: '#FFFFFF',
      cream: '#F1F5F2',
    },
  },
  {
    id: 'obsidian-rosegold',
    name: 'Obsidian & Rose Gold',
    description: 'Velvet noir backdrop graded with luminous copper rose gold.',
    colors: {
      black: '#110D10',
      gold: '#D48C70',
      goldLight: '#E8AD96',
      goldDark: '#AC6950',
      white: '#FFFFFF',
      cream: '#F8F2F0',
    },
  },
  {
    id: 'sapphire-platinum',
    name: 'Midnight Sapphire & Platinum',
    description: 'Deep midnight navy slate with crisp platinum silver-gold highlights.',
    colors: {
      black: '#0B1220',
      gold: '#94B3D8',
      goldLight: '#B8CFE9',
      goldDark: '#6A8CB6',
      white: '#FFFFFF',
      cream: '#F1F4F9',
    },
  },
];

export function hexToRgbChannels(hex: string): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return '10 10 10';
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r} ${g} ${b}`;
}

export function getThemePreset(id?: string | null): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) || THEME_PRESETS[0];
}
