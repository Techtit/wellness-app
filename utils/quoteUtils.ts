import { DailyQuote, DayPhase } from '@/types';

// Morning quotes
const MORNING_QUOTES = [
  {
    text: "With the new day comes new strength and new thoughts.",
    author: "Eleanor Roosevelt"
  },
  {
    text: "Each morning we are born again. What we do today is what matters most.",
    author: "Buddha"
  },
  {
    text: "The breeze at dawn has secrets to tell you. Don't go back to sleep.",
    author: "Rumi"
  },
  {
    text: "Morning is an important time of day, because how you spend your morning can often tell you what kind of day you are going to have.",
    author: "Lemony Snicket"
  },
  {
    text: "I have always been delighted at the prospect of a new day, a fresh try, one more start, with perhaps a bit of magic waiting somewhere behind the morning.",
    author: "J.B. Priestley"
  },
  {
    text: "Every morning is a beautiful morning.",
    author: "Terri Guillemets"
  },
  {
    text: "An early-morning walk is a blessing for the whole day.",
    author: "Henry David Thoreau"
  },
  {
    text: "When you arise in the morning, think of what a precious privilege it is to be alive - to breathe, to think, to enjoy, to love.",
    author: "Marcus Aurelius"
  },
  {
    text: "The sun is new each day.",
    author: "Heraclitus"
  },
  {
    text: "Write it on your heart that every day is the best day in the year.",
    author: "Ralph Waldo Emerson"
  }
];

// Work quotes
const WORK_QUOTES = [
  {
    text: "The secret of getting ahead is getting started.",
    author: "Mark Twain"
  },
  {
    text: "Don't watch the clock; do what it does. Keep going.",
    author: "Sam Levenson"
  },
  {
    text: "The way to get started is to quit talking and begin doing.",
    author: "Walt Disney"
  },
  {
    text: "It always seems impossible until it's done.",
    author: "Nelson Mandela"
  },
  {
    text: "Success is not final, failure is not fatal: It is the courage to continue that counts.",
    author: "Winston Churchill"
  },
  {
    text: "Productivity is never an accident. It is always the result of a commitment to excellence, intelligent planning, and focused effort.",
    author: "Paul J. Meyer"
  },
  {
    text: "The only way to do great work is to love what you do.",
    author: "Steve Jobs"
  },
  {
    text: "Focus on being productive instead of busy.",
    author: "Tim Ferriss"
  },
  {
    text: "The difference between successful people and very successful people is that very successful people say 'no' to almost everything.",
    author: "Warren Buffett"
  },
  {
    text: "You don't have to see the whole staircase, just take the first step.",
    author: "Martin Luther King Jr."
  }
];

// Evening quotes
const EVENING_QUOTES = [
  {
    text: "Each night, when I go to sleep, I die. And the next morning, when I wake up, I am reborn.",
    author: "Mahatma Gandhi"
  },
  {
    text: "The day is over, the night is drawing nigh, let all that is good and true pass on to eternity.",
    author: "Lailah Gifty Akita"
  },
  {
    text: "The time to relax is when you don't have time for it.",
    author: "Sydney J. Harris"
  },
  {
    text: "Rest is not idleness, and to lie sometimes on the grass under trees on a summer's day, listening to the murmur of the water, or watching the clouds float across the sky, is by no means a waste of time.",
    author: "John Lubbock"
  },
  {
    text: "Almost everything will work again if you unplug it for a few minutes, including you.",
    author: "Anne Lamott"
  },
  {
    text: "Evenings are the beautifully sweet spot between the harsh light of the day and the dead darkness of night.",
    author: "Anonymous"
  },
  {
    text: "The evening is a time of real experiential magic - a time of transmutation when the familiar is made strange by darkness.",
    author: "Verlyn Klinkenborg"
  },
  {
    text: "Learn to enjoy every minute of your life. Be happy now. Don't wait for something outside of yourself to make you happy in the future.",
    author: "Earl Nightingale"
  },
  {
    text: "There is a time for many words, and there is also a time for sleep.",
    author: "Homer"
  },
  {
    text: "The evening sings in a voice of amber, the dawn is surely coming.",
    author: "Al Stewart"
  }
];

// Night quotes
const NIGHT_QUOTES = [
  {
    text: "Night is the wonderful opportunity to take rest, to forgive, to smile, to get ready for all the battles that you have to fight tomorrow.",
    author: "Allen Ginsberg"
  },
  {
    text: "The night is more alive and more richly colored than the day.",
    author: "Vincent Van Gogh"
  },
  {
    text: "Stars are the daisies that begem the blue fields of night.",
    author: "David Macbeth Moir"
  },
  {
    text: "For the night shows stars and women in a better light.",
    author: "Lord Byron"
  },
  {
    text: "The darker the night, the brighter the stars.",
    author: "Fyodor Dostoevsky"
  },
  {
    text: "Sleep is the best meditation.",
    author: "Dalai Lama"
  },
  {
    text: "A good laugh and a long sleep are the best cures in the doctor's book.",
    author: "Irish Proverb"
  },
  {
    text: "Sleep is that golden chain that ties health and our bodies together.",
    author: "Thomas Dekker"
  },
  {
    text: "Each night, when I go to sleep, I die. And the next morning, when I wake up, I am reborn.",
    author: "Mahatma Gandhi"
  },
  {
    text: "The night is the hardest time to be alive and 4 a.m. knows all my secrets.",
    author: "Poppy Z. Brite"
  }
];

// Leisure quotes
const LEISURE_QUOTES = [
  {
    text: "The art of being happy lies in the power of extracting happiness from common things.",
    author: "Henry Ward Beecher"
  },
  {
    text: "Time you enjoy wasting is not wasted time.",
    author: "Marthe Troly-Curtin"
  },
  {
    text: "Life is either a daring adventure or nothing at all.",
    author: "Helen Keller"
  },
  {
    text: "Happiness is not something ready-made. It comes from your own actions.",
    author: "Dalai Lama"
  },
  {
    text: "The most wasted of days is one without laughter.",
    author: "E.E. Cummings"
  },
  {
    text: "The purpose of life is to live it, to taste experience to the utmost, to reach out eagerly and without fear for newer and richer experience.",
    author: "Eleanor Roosevelt"
  },
  {
    text: "Life is what happens when you're busy making other plans.",
    author: "John Lennon"
  },
  {
    text: "The best way to predict your future is to create it.",
    author: "Abraham Lincoln"
  },
  {
    text: "Twenty years from now you will be more disappointed by the things you didn't do than by the ones you did do.",
    author: "Mark Twain"
  },
  {
    text: "The biggest adventure you can take is to live the life of your dreams.",
    author: "Oprah Winfrey"
  }
];

export const getQuoteOfTheDay = (): DailyQuote => {
  // Combine all quotes
  const allQuotes = [...MORNING_QUOTES, ...WORK_QUOTES, ...EVENING_QUOTES, ...LEISURE_QUOTES, ...NIGHT_QUOTES];
  
  // Get a random quote and add category
  const randomIndex = Math.floor(Math.random() * allQuotes.length);
  return {
    ...allQuotes[randomIndex],
    category: 'daily'
  };
};

export const getPhaseAppropriateQuote = (phase: DayPhase): DailyQuote => {
  let quotes: { text: string; author: string; }[] = [];
  let category = '';
  
  switch (phase) {
    case 'morning':
      quotes = MORNING_QUOTES;
      category = 'morning';
      break;
    case 'work':
      quotes = WORK_QUOTES;
      category = 'work';
      break;
    case 'evening':
      quotes = EVENING_QUOTES;
      category = 'evening';
      break;
    case 'night':
      quotes = NIGHT_QUOTES;
      category = 'night';
      break;
    case 'noon':
      quotes = LEISURE_QUOTES;
      category = 'leisure';
      break;
    default:
      quotes = MORNING_QUOTES;
      category = 'morning';
  }
  
  // Get a random quote and add category
  const randomIndex = Math.floor(Math.random() * quotes.length);
  return {
    ...quotes[randomIndex],
    category
  };
};
