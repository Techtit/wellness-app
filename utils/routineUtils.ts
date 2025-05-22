import { DailyRoutine, RoutineItem, WeatherData, DayPhase } from '@/types';
import { getTodayISODate } from './dateUtils';

// Sample routine items by phase
const ROUTINE_ITEMS: Record<DayPhase, RoutineItem[]> = {
  morning: [
    {
      id: 'm1',
      title: 'Drink a glass of water',
      duration: 2,
      completed: false,
      category: 'wellness',
      phase: 'morning'
    },
    {
      id: 'm2',
      title: 'Meditate for 5 minutes',
      duration: 5,
      completed: false,
      category: 'wellness',
      phase: 'morning'
    },
    {
      id: 'm3',
      title: 'Stretch for 5 minutes',
      duration: 5,
      completed: false,
      category: 'wellness',
      phase: 'morning'
    },
    {
      id: 'm4',
      title: 'Write in gratitude journal',
      duration: 5,
      completed: false,
      category: 'selfcare',
      phase: 'morning'
    },
    {
      id: 'm5',
      title: 'Make your bed',
      duration: 3,
      completed: false,
      category: 'productivity',
      phase: 'morning'
    },
    {
      id: 'm6',
      title: 'Prepare a healthy breakfast',
      duration: 15,
      completed: false,
      category: 'nutrition',
      phase: 'morning'
    },
    {
      id: 'm7',
      title: 'Review your goals for the day',
      duration: 5,
      completed: false,
      category: 'productivity',
      phase: 'morning'
    },
    {
      id: 'm8',
      title: 'Take a short walk outside',
      duration: 10,
      completed: false,
      category: 'wellness',
      weatherDependent: true,
      phase: 'morning'
    },
    {
      id: 'm9',
      title: 'Read a few pages of a book',
      duration: 10,
      completed: false,
      category: 'selfcare',
      phase: 'morning'
    },
    {
      id: 'm10',
      title: 'Do a quick morning workout',
      duration: 15,
      completed: false,
      category: 'wellness',
      phase: 'morning'
    },
  ],
  work: [
    {
      id: 'w1',
      title: 'Plan your work day',
      duration: 10,
      completed: false,
      category: 'productivity',
      phase: 'work'
    },
    {
      id: 'w2',
      title: 'Clear email inbox',
      duration: 15,
      completed: false,
      category: 'productivity',
      phase: 'work'
    },
    {
      id: 'w3',
      title: 'Focus session on priority task',
      duration: 25,
      completed: false,
      category: 'productivity',
      phase: 'work'
    },
    {
      id: 'w4',
      title: 'Take a short break',
      duration: 5,
      completed: false,
      category: 'wellness',
      phase: 'work'
    },
    {
      id: 'w5',
      title: 'Refill water bottle',
      duration: 2,
      completed: false,
      category: 'wellness',
      phase: 'work'
    },
    {
      id: 'w6',
      title: 'Stand up and stretch',
      duration: 3,
      completed: false,
      category: 'wellness',
      phase: 'work'
    },
    {
      id: 'w7',
      title: 'Review progress on daily goals',
      duration: 5,
      completed: false,
      category: 'productivity',
      phase: 'work'
    },
    {
      id: 'w8',
      title: 'Prepare for upcoming meeting',
      duration: 15,
      completed: false,
      category: 'productivity',
      phase: 'work'
    },
    {
      id: 'w9',
      title: 'Take a walking break',
      duration: 10,
      completed: false,
      category: 'wellness',
      weatherDependent: true,
      phase: 'work'
    },
    {
      id: 'w10',
      title: 'Eat a healthy lunch',
      duration: 30,
      completed: false,
      category: 'nutrition',
      phase: 'work'
    },
  ],
  evening: [
    {
      id: 'e1',
      title: 'Reflect on the day',
      duration: 5,
      completed: false,
      category: 'selfcare',
      phase: 'evening'
    },
    {
      id: 'e2',
      title: 'Prepare for tomorrow',
      duration: 10,
      completed: false,
      category: 'productivity',
      phase: 'evening'
    },
    {
      id: 'e3',
      title: 'Light stretching or yoga',
      duration: 15,
      completed: false,
      category: 'wellness',
      phase: 'evening'
    },
    {
      id: 'e4',
      title: 'Read a book',
      duration: 20,
      completed: false,
      category: 'selfcare',
      phase: 'evening'
    },
    {
      id: 'e5',
      title: 'Prepare a healthy dinner',
      duration: 30,
      completed: false,
      category: 'nutrition',
      phase: 'evening'
    },
    {
      id: 'e6',
      title: 'Evening walk',
      duration: 15,
      completed: false,
      category: 'wellness',
      weatherDependent: true,
      phase: 'evening'
    },
    {
      id: 'e7',
      title: 'Digital detox (no screens)',
      duration: 30,
      completed: false,
      category: 'selfcare',
      phase: 'evening'
    },
    {
      id: 'e8',
      title: 'Prepare for sleep',
      duration: 15,
      completed: false,
      category: 'wellness',
      phase: 'evening'
    },
    {
      id: 'e9',
      title: 'Evening meditation',
      duration: 10,
      completed: false,
      category: 'wellness',
      phase: 'evening'
    },
    {
      id: 'e10',
      title: 'Write in journal',
      duration: 10,
      completed: false,
      category: 'selfcare',
      phase: 'evening'
    },
  ],
  night: [
    {
      id: 'n1',
      title: 'Dim the lights',
      duration: 1,
      completed: false,
      category: 'wellness',
      phase: 'night'
    },
    {
      id: 'n2',
      title: 'Set phone to Do Not Disturb',
      duration: 1,
      completed: false,
      category: 'wellness',
      phase: 'night'
    },
    {
      id: 'n3',
      title: 'Prepare tomorrow\'s clothes',
      duration: 5,
      completed: false,
      category: 'productivity',
      phase: 'night'
    },
    {
      id: 'n4',
      title: 'Read fiction before bed',
      duration: 15,
      completed: false,
      category: 'selfcare',
      phase: 'night'
    },
    {
      id: 'n5',
      title: 'Practice deep breathing',
      duration: 5,
      completed: false,
      category: 'wellness',
      phase: 'night'
    },
    {
      id: 'n6',
      title: 'Write down tomorrow\'s priorities',
      duration: 5,
      completed: false,
      category: 'productivity',
      phase: 'night'
    },
    {
      id: 'n7',
      title: 'Drink herbal tea',
      duration: 10,
      completed: false,
      category: 'wellness',
      phase: 'night'
    },
    {
      id: 'n8',
      title: 'Body scan meditation',
      duration: 10,
      completed: false,
      category: 'wellness',
      phase: 'night'
    },
    {
      id: 'n9',
      title: 'Set optimal room temperature',
      duration: 2,
      completed: false,
      category: 'wellness',
      phase: 'night'
    },
    {
      id: 'n10',
      title: 'Journal any lingering thoughts',
      duration: 5,
      completed: false,
      category: 'selfcare',
      phase: 'night'
    },
  ],
  noon: [
    {
      id: 'n1',
      title: 'Plan your leisure day',
      duration: 5,
      completed: false,
      category: 'leisure',
      phase: 'noon'
    },
    {
      id: 'n2',
      title: 'Go for a scenic walk',
      duration: 30,
      completed: false,
      category: 'leisure',
      weatherDependent: true,
      phase: 'noon'
    },
    {
      id: 'n3',
      title: 'Visit a local café',
      duration: 45,
      completed: false,
      category: 'social',
      phase: 'noon'
    },
    {
      id: 'n4',
      title: 'Read in the park',
      duration: 30,
      completed: false,
      category: 'leisure',
      weatherDependent: true,
      phase: 'noon'
    },
    {
      id: 'n5',
      title: 'Try a new hobby',
      duration: 60,
      completed: false,
      category: 'creative',
      phase: 'noon'
    },
    {
      id: 'n6',
      title: 'Call a friend or family member',
      duration: 20,
      completed: false,
      category: 'social',
      phase: 'noon'
    },
    {
      id: 'n7',
      title: 'Visit a museum or gallery',
      duration: 90,
      completed: false,
      category: 'leisure',
      phase: 'noon'
    },
    {
      id: 'n8',
      title: 'Try a new recipe',
      duration: 60,
      completed: false,
      category: 'creative',
      phase: 'noon'
    },
    {
      id: 'n9',
      title: 'Picnic in the park',
      duration: 60,
      completed: false,
      category: 'social',
      weatherDependent: true,
      phase: 'noon'
    },
    {
      id: 'n10',
      title: 'Take photos of nature',
      duration: 30,
      completed: false,
      category: 'creative',
      weatherDependent: true,
      phase: 'noon'
    },
    {
      id: 'n11',
      title: 'Explore a new neighborhood',
      duration: 60,
      completed: false,
      category: 'leisure',
      weatherDependent: true,
      phase: 'noon'
    },
    {
      id: 'n12',
      title: 'Attend a local event',
      duration: 120,
      completed: false,
      category: 'social',
      phase: 'noon'
    },
    {
      id: 'n13',
      title: 'Practice mindfulness outdoors',
      duration: 15,
      completed: false,
      category: 'wellness',
      weatherDependent: true,
      phase: 'noon'
    },
    {
      id: 'n14',
      title: 'Visit a farmers market',
      duration: 45,
      completed: false,
      category: 'leisure',
      phase: 'noon'
    },
    {
      id: 'n15',
      title: 'Bike ride',
      duration: 45,
      completed: false,
      category: 'leisure',
      weatherDependent: true,
      phase: 'noon'
    },
  ]
};

export const generateRoutine = (
  availableMinutes: number,
  weatherData: WeatherData | null,
  phase: DayPhase = 'morning'
): DailyRoutine => {
  let availableItems = [...ROUTINE_ITEMS[phase]];
  
  // Filter out weather-dependent items if weather is bad
  if (weatherData && (weatherData.condition.includes('Rain') || weatherData.condition.includes('Storm'))) {
    availableItems = availableItems.filter(item => !item.weatherDependent);
  }
  
  // Shuffle items for variety
  availableItems.sort(() => Math.random() - 0.5);
  
  // Always include first essential item for each phase
  let firstItem: RoutineItem | undefined;
  
  if (phase === 'morning') {
    firstItem = ROUTINE_ITEMS.morning.find(item => item.title.includes('water'));
  } else if (phase === 'work') {
    firstItem = ROUTINE_ITEMS.work.find(item => item.title.includes('Plan your work day'));
  } else if (phase === 'evening') {
    firstItem = ROUTINE_ITEMS.evening.find(item => item.title.includes('Reflect on the day'));
  } else if (phase === 'night') {
    firstItem = ROUTINE_ITEMS.night.find(item => item.title.includes('Dim the lights'));
  } else {
    firstItem = ROUTINE_ITEMS.noon.find(item => item.title.includes('Plan your leisure day'));
  }
  
  const selectedItems: RoutineItem[] = firstItem ? [{ ...firstItem, completed: false }] : [];
  
  let totalDuration = selectedItems.reduce((sum, item) => sum + item.duration, 0);
  
  // Add items until we reach the available time
  for (const item of availableItems) {
    if (selectedItems.some(selected => selected.id === item.id)) continue;
    
    if (totalDuration + item.duration <= availableMinutes) {
      selectedItems.push({ ...item, completed: false });
      totalDuration += item.duration;
    }
    
    if (totalDuration >= availableMinutes) break;
  }
  
  return {
    date: getTodayISODate(),
    items: selectedItems,
    totalDuration,
    completedItems: 0,
  };
};
