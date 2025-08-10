// Define the app's color palette
export const Colors = {
  light: {
    primary: '#FF9D7D', // Coral
    secondary: '#7FDBDA', // Teal
    tertiary: '#B39CD0', // Lavender
    background: '#FFFFFF',
    card: '#FFFFFF',
    text: '#333333',
    subtext: '#666666',
    border: '#EEEEEE',
    notification: '#FF3B30',
    success: '#4CD964',
    warning: '#FFCC00',
    error: '#FF3B30',
    inactive: '#C7C7CC',
    
    // Phase-specific colors
    morning: {
      primary: '#FF9D7D', // Coral
      secondary: '#FFE5B4', // Light peach
      accent: '#FFC8A2', // Soft peach
      background: '#FFFAF5', // Warm white
    },
    work: {
      primary: '#5B8AF9', // Professional blue
      secondary: '#A5E1AD', // Mint
      accent: '#E0F5E8', // Light mint
      background: '#F5FAFF', // Cool blue-white
    },
    evening: {
      primary: '#9370DB', // Medium Purple - more vibrant than previous
      secondary: '#B39CD0', // Lavender
      accent: '#C9A9E9', // Bright lavender - new accent color
      background: '#F8F5FF', // Soft purple white - slightly brighter
      text: '#2E2A3A', // Deep purple-black for better contrast
      card: '#FFFFFF', // White cards for better contrast
      border: '#E5DEFF', // Light purple border
    },
    night: {
      primary: '#6A5ACD', // Slate Blue
      secondary: '#483D8B', // Dark Slate Blue
      accent: '#7B68EE', // Medium Slate Blue
      background: '#1A1A2E', // Deep blue-black
      text: '#E0E0E0', // Light gray text
      card: '#252541', // Slightly lighter card background
      border: '#3D3D5C', // Visible border
    },
    noon: {
      primary: '#FFB347', // Pastel orange
      secondary: '#FFDF8C', // Light yellow
      accent: '#FFF1C1', // Cream
      background: '#FFFCF2', // Warm cream white
    },
    // Period tracking colors
    period: {
      menstrual: '#FF84B7', // Pink
      follicular: '#FFB6C1', // Light pink
      ovulatory: '#87CEFA', // Light blue
      luteal: '#DDA0DD', // Plum
      background: '#FFF5F8', // Very light pink
      text: '#4A2B39', // Deep mauve
      card: '#FFFFFF',
      border: '#FFD6E5',
    }
  },
  dark: {
    primary: '#FF9D7D', // Coral
    secondary: '#7FDBDA', // Teal
    tertiary: '#B39CD0', // Lavender
    background: '#121212',
    card: '#1E1E1E',
    text: '#F2F2F7',
    subtext: '#AEAEB2',
    border: '#2C2C2E',
    notification: '#FF453A',
    success: '#32D74B',
    warning: '#FFD60A',
    error: '#FF453A',
    inactive: '#3A3A3C',
    
    // Phase-specific colors
    morning: {
      primary: '#FF9D7D', // Coral
      secondary: '#D88770', // Darker coral
      accent: '#A66A5B', // Muted coral
      background: '#1A1814', // Warm dark
    },
    work: {
      primary: '#5B8AF9', // Professional blue
      secondary: '#4A70CC', // Darker blue
      accent: '#3D5A9E', // Muted blue
      background: '#141A24', // Cool dark blue
    },
    evening: {
      primary: '#9370DB', // Medium Purple - more vibrant
      secondary: '#B39CD0', // Lavender
      accent: '#C9A9E9', // Bright lavender - new accent color
      background: '#1E1A2E', // Deep purple-blue background - more visible
      text: '#E8E0FF', // Light purple text for better contrast
      card: '#2A2438', // Slightly lighter card background
      border: '#3D3450', // Visible border for better definition
    },
    night: {
      primary: '#6A5ACD', // Slate Blue
      secondary: '#483D8B', // Dark Slate Blue
      accent: '#7B68EE', // Medium Slate Blue
      background: '#0F0F1A', // Very dark blue-black
      text: '#E0E0E0', // Light gray text
      card: '#1A1A2E', // Slightly lighter card background
      border: '#2E2E45', // Visible border
    },
    noon: {
      primary: '#FFB347', // Pastel orange
      secondary: '#D99A3D', // Darker orange
      accent: '#A67830', // Muted orange
      background: '#1A1712', // Warm dark
    },
    // Period tracking colors
    period: {
      menstrual: '#FF84B7', // Pink
      follicular: '#D16E98', // Darker pink
      ovulatory: '#5A8EAF', // Darker blue
      luteal: '#9C6B9C', // Darker plum
      background: '#1E1A1C', // Very dark pink-purple
      text: '#F8E0EB', // Light pink text
      card: '#2A1F24', // Dark mauve card
      border: '#4A2B39', // Deep mauve border
    }
  },
  gradients: {
    morning: ['#FFE5B4', '#FCA996', '#FFFFFF'] as readonly [string, string, string], // Back to original coral
    work: ['#D1E1FF', '#18477A', '#FFFFFF'] as readonly [string, string, string], // Back to original blue
    evening: ['#9370DB', '#4B3B60', '#F8F5FF'] as readonly [string, string, string], // Back to original purple
    night: ['#2C3E50', '#2C2436', '#121212'] as readonly [string, string, string], // Back to original night
    noon: ['#FFDF8C', '#FFB347', '#FFFFFF'] as readonly [string, string, string], // Unchanged
    period: ['#FFD6E5', '#FF84B7', '#FFF5F8'] as readonly [string, string, string], // Unchanged
  },
  
  // Phase-based card background colors - Original colors for white text contrast
  phaseCardColors: {
    morning: '#FCA996', // Original coral-peach - provides good contrast with white text
    work: '#18477A', // Original blue - professional with white text
    evening: '#4B3B60', // Original purple - evening mood with white text
    night: '#2C2436', // Original deep purple - night ambiance with white text
    noon: '#FFB347', // Noon orange (unchanged)
  },
};

// Utility function to get the phase-appropriate card background color
export const getPhaseCardColor = (phase: 'morning' | 'work' | 'evening' | 'night' | 'noon' = 'morning') => {
  return Colors.phaseCardColors[phase] || Colors.light.card;
};

// Utility function to get the phase-appropriate text color for cards - White font everywhere
export const getPhaseCardTextColor = (phase: 'morning' | 'work' | 'evening' | 'night' | 'noon' = 'morning') => {
  // White text across ALL phases for consistent readability and modern aesthetic
  return '#FFFFFF';
};

// Add default export
export default Colors;
