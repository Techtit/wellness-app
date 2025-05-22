import { AIInsight, WeatherData, DayPhase } from '@/types';
import { getTodayISODate, getTimeOfDay } from './dateUtils';

// Sample affirmations
const AFFIRMATIONS = {
  morning: [
    "I am ready to embrace all the possibilities this day has to offer.",
    "Today I choose joy and positivity in everything I do.",
    "I have the power to create a beautiful day ahead.",
    "I am grateful for this new morning and the opportunities it brings.",
    "My mind is clear, focused, and ready for the day ahead.",
    "I welcome this new day with an open heart and mind.",
    "I set positive intentions for the hours ahead.",
    "My morning routine sets me up for success and wellbeing.",
    "I approach this day with curiosity and enthusiasm.",
    "I am ready to receive the gifts this day has to offer."
  ],
  work: [
    "I trust in my ability to handle whatever comes my way today.",
    "I am worthy of success and capable of overcoming all challenges.",
    "My focus and productivity flow naturally and effortlessly.",
    "I am in control of my time and energy.",
    "Each task I complete brings me closer to my goals.",
    "I approach my work with purpose and dedication.",
    "I am capable of solving complex problems with ease.",
    "My contributions are valuable and meaningful.",
    "I balance ambition with well-being in my professional life.",
    "I communicate my ideas clearly and confidently."
  ],
  evening: [
    "I release the stress of today and welcome peaceful relaxation.",
    "I honor my accomplishments today, no matter how small.",
    "I give myself permission to rest and recharge.",
    "My mind and body deserve this time to unwind and recover.",
    "I am grateful for the experiences of today and ready for restful sleep.",
    "I release the day's tensions and welcome peaceful rest.",
    "I honor my body's need for restoration and sleep.",
    "I transition from doing to being with ease and grace.",
    "I reflect on today's experiences with kindness and wisdom.",
    "I prepare my mind and body for restorative sleep."
  ],
  night: [
    "I embrace the quiet of the night as a time for deep restoration.",
    "My mind and body prepare for rejuvenating sleep.",
    "I release all worries and welcome peaceful dreams.",
    "The stillness of night brings clarity to my thoughts.",
    "I find wisdom in the quiet moments before sleep.",
    "I honor the natural rhythm of rest and activity.",
    "My subconscious mind works on solutions while I sleep.",
    "I trust in my body's ability to restore itself through sleep.",
    "Each breath brings me closer to peaceful slumber.",
    "I welcome the healing power of deep, restful sleep."
  ],
  noon: [
    "I embrace this time of leisure and freedom.",
    "I deserve to enjoy my free time without guilt or pressure.",
    "I am present in this moment, savoring the joy of today.",
    "My time is valuable, and I choose to spend it in ways that fulfill me.",
    "I find balance between activity and rest, creating a perfect weekend.",
    "I give myself permission to fully enjoy my free time.",
    "I embrace the joy of unstructured time and spontaneity.",
    "I deserve to rest and recharge without guilt.",
    "I am present in each moment of leisure and relaxation.",
    "I find balance between productivity and enjoyment."
  ]
};

// Sample focus tips
const FOCUS_TIPS = {
  morning: [
    "Set your 3 most important tasks for today before checking emails.",
    "Stay hydrated throughout the day to maintain mental clarity.",
    "Take a 2-minute breathing break whenever you feel overwhelmed.",
    "Start your day with a quick 5-minute meditation to center yourself.",
    "Review your calendar first thing to mentally prepare for the day ahead."
  ],
  work: [
    "Break your day into 25-minute focused work sessions with short breaks.",
    "Batch similar tasks together to minimize context switching.",
    "Use the 'two-minute rule' - if it takes less than two minutes, do it now.",
    "Schedule your most challenging tasks during your peak energy hours.",
    "Clear your workspace of distractions before starting focused work."
  ],
  evening: [
    "Reflect on three accomplishments from today, no matter how small.",
    "Prepare your workspace for tomorrow to start fresh.",
    "Write down any lingering thoughts or tasks to clear your mind.",
    "Avoid screens at least 30 minutes before bedtime.",
    "Practice gratitude for three things that went well today."
  ],
  night: [
    "Write down any lingering thoughts to clear your mind before sleep.",
    "Set your phone to Do Not Disturb mode to protect your sleep.",
    "Dim the lights to signal to your brain it's time for rest.",
    "Prepare anything you need for tomorrow to ease morning stress.",
    "Practice a brief body scan meditation to release physical tension."
  ],
  noon: [
    "Fully disconnect from work emails and notifications to be present.",
    "Try the 'no-plan plan' - leave some time unscheduled for spontaneity.",
    "Balance social activities with personal recharge time.",
    "Use this time to explore a hobby or interest you've been curious about.",
    "Practice mindful leisure - fully engage in activities without multitasking."
  ]
};

// Sample quotes
const QUOTES = {
  morning: [
    "The morning wind spreads its fresh smell. We must get up and take that in, that wind that lets us live. Breathe before it's gone. — Rumi",
    "With the new day comes new strength and new thoughts. — Eleanor Roosevelt",
    "Each morning we are born again. What we do today is what matters most. — Buddha",
    "The breeze at dawn has secrets to tell you. Don't go back to sleep. — Rumi",
    "Every morning is a beautiful morning. — Terri Guillemets"
  ],
  work: [
    "The secret of getting ahead is getting started. — Mark Twain",
    "Don't watch the clock; do what it does. Keep going. — Sam Levenson",
    "The way to get started is to quit talking and begin doing. — Walt Disney",
    "It always seems impossible until it's done. — Nelson Mandela",
    "Success is not final, failure is not fatal: It is the courage to continue that counts. — Winston Churchill"
  ],
  evening: [
    "Each night, when I go to sleep, I die. And the next morning, when I wake up, I am reborn. — Mahatma Gandhi",
    "The day is over, the night is drawing nigh, let all that is good and true pass on to eternity. — Lailah Gifty Akita",
    "The time to relax is when you don't have time for it. — Sydney J. Harris",
    "Rest is not idleness, and to lie sometimes on the grass under trees on a summer's day, listening to the murmur of the water, or watching the clouds float across the sky, is by no means a waste of time. — John Lubbock",
    "Almost everything will work again if you unplug it for a few minutes, including you. — Anne Lamott"
  ],
  night: [
    "Night is the wonderful opportunity to take rest, to forgive, to smile, to get ready for all the battles that you have to fight tomorrow. — Allen Ginsberg",
    "The night is more alive and more richly colored than the day. — Vincent Van Gogh",
    "Stars are the daisies that begem the blue fields of night. — David Macbeth Moir",
    "For the night shows stars and women in a better light. — Lord Byron",
    "The darker the night, the brighter the stars. — Fyodor Dostoevsky"
  ],
  noon: [
    "The art of being happy lies in the power of extracting happiness from common things. — Henry Ward Beecher",
    "Time you enjoy wasting is not wasted time. — Marthe Troly-Curtin",
    "Life is either a daring adventure or nothing at all. — Helen Keller",
    "Happiness is not something ready-made. It comes from your own actions. — Dalai Lama",
    "The most wasted of days is one without laughter. — E.E. Cummings"
  ]
};

// Sample leisure insights
const LEISURE_INSIGHTS = [
  "Research shows that engaging in leisure activities can reduce stress hormones and boost your immune system.",
  "Trying new experiences on your days off can create more memorable weekends that feel longer and more fulfilling.",
  "Alternating between active leisure (like hiking) and passive leisure (like reading) creates the most restorative experience.",
  "Planning a few anchor activities for your free time while leaving room for spontaneity creates the perfect balance.",
  "Studies show that anticipating leisure activities can be as enjoyable as the activities themselves - plan something to look forward to!",
  "The most satisfying leisure time often involves a state of 'flow' - when you're so engaged in an activity that you lose track of time.",
  "Sharing leisure experiences with others strengthens social bonds and enhances the positive emotions from the activity.",
  "Disconnecting from digital devices during leisure time improves mental recovery and helps you be more present.",
  "Spending time in nature during your free time has been shown to reduce mental fatigue and restore attention.",
  "Leisure activities that challenge you in enjoyable ways help build new neural connections and keep your mind sharp."
];

// Work productivity tips
const WORK_PRODUCTIVITY_TIPS = [
  "Use the 1-3-5 rule: plan to accomplish 1 big thing, 3 medium things, and 5 small things each day.",
  "Try the 'touch it once' principle - when you open an email or document, take action on it immediately rather than returning to it later.",
  "Block distracting websites during your focused work periods using browser extensions.",
  "Set a timer for 52 minutes of focused work followed by a 17-minute break - research shows this is an optimal work-rest ratio.",
  "Use the 'if-then' planning technique: 'If situation X arises, then I will do Y' to prepare for potential disruptions.",
  "Implement a 'no meeting day' in your week to ensure you have uninterrupted time for deep work.",
  "Practice the 'one tab' rule - only keep one browser tab open at a time to maintain focus.",
  "Use the 'Swiss cheese' method for large projects - poke small holes in big tasks by working on them in 5-10 minute increments.",
  "Try 'timeboxing' - allocate a fixed time period to each task and move on when time is up, regardless of completion.",
  "Implement a personal kanban board with 'To Do', 'Doing', and 'Done' columns to visualize your workflow."
];

// Night insights
const NIGHT_INSIGHTS = [
  "The brain consolidates memories during deep sleep, making bedtime an ideal time to review important information.",
  "Blue light from screens can suppress melatonin production for up to 3 hours, affecting sleep quality.",
  "A cool bedroom temperature (around 65°F/18°C) promotes better sleep quality.",
  "Reading fiction before bed can reduce stress by up to 68% according to research.",
  "The 4-7-8 breathing technique (inhale for 4, hold for 7, exhale for 8) can help induce sleep faster.",
  "Keeping a consistent sleep schedule strengthens your circadian rhythm and improves sleep quality.",
  "Journaling before bed can help clear your mind of racing thoughts that might keep you awake.",
  "Exposure to natural morning light helps regulate your sleep-wake cycle for better sleep the following night.",
  "Certain foods like cherries, kiwi, and almonds contain natural sleep-promoting compounds.",
  "The 'night shift' feature on devices reduces blue light emission, but avoiding screens entirely is still preferable."
];

export const generateInsight = (
  type: AIInsight['type'],
  weatherData: WeatherData | null,
  phase: DayPhase = 'morning'
): AIInsight => {
  let text = '';
  
  switch (type) {
    case 'affirmation':
      text = AFFIRMATIONS[phase][Math.floor(Math.random() * AFFIRMATIONS[phase].length)];
      break;
    case 'tip':
      if (phase === 'work') {
        text = WORK_PRODUCTIVITY_TIPS[Math.floor(Math.random() * WORK_PRODUCTIVITY_TIPS.length)];
      } else if (phase === 'night') {
        text = NIGHT_INSIGHTS[Math.floor(Math.random() * NIGHT_INSIGHTS.length)];
      } else {
        text = FOCUS_TIPS[phase][Math.floor(Math.random() * FOCUS_TIPS[phase].length)];
      }
      break;
    case 'quote':
      text = QUOTES[phase][Math.floor(Math.random() * QUOTES[phase].length)];
      break;
    case 'weather':
      if (weatherData) {
        const { condition, temperature } = weatherData;
        
        if (phase === 'morning') {
          if (condition.includes('Rain')) {
            text = "Rainy morning ahead. Consider indoor activities and grab an umbrella.";
          } else if (condition.includes('Sun')) {
            text = "The sun is shining! Let its energy fuel your morning motivation.";
          } else if (temperature > 25) {
            text = "It's going to be warm today. Dress lightly and stay hydrated.";
          } else if (temperature < 15) {
            text = "Chilly morning ahead. Layer up and consider a warm beverage.";
          } else {
            text = "The weather looks pleasant today. Try to spend a few minutes outdoors if you can.";
          }
        } else if (phase === 'work') {
          if (condition.includes('Rain')) {
            text = "Rainy conditions outside. Perfect weather for focused indoor work.";
          } else if (condition.includes('Sun')) {
            text = "Sunny outside! Consider a short walk during your break to refresh your mind.";
          } else if (temperature > 25) {
            text = "It's quite warm. Keep your workspace cool and stay hydrated while working.";
          } else if (temperature < 15) {
            text = "It's cool outside. Ensure your workspace is comfortable for optimal productivity.";
          } else {
            text = "Pleasant weather conditions. A short outdoor break could boost your productivity.";
          }
        } else if (phase === 'noon') {
          if (condition.includes('Rain')) {
            text = "Rainy day ahead. Perfect for cozy indoor leisure activities like reading or board games.";
          } else if (condition.includes('Sun')) {
            text = "Beautiful sunny day! Ideal for outdoor adventures and soaking up some vitamin D.";
          } else if (temperature > 25) {
            text = "It's quite warm today. Consider water activities or finding a shady spot to relax.";
          } else if (temperature < 15) {
            text = "Cool temperatures today. A brisk walk or hike could be invigorating.";
          } else {
            text = "Perfect weather for almost any outdoor activity. Make the most of this beautiful day!";
          }
        } else if (phase === 'night') {
          if (condition.includes('Rain')) {
            text = "Rainy night ahead. The sound of rain can enhance sleep quality - consider leaving a window cracked.";
          } else if (condition.includes('Clear')) {
            text = "Clear night sky. Perfect for stargazing before bed to calm your mind.";
          } else if (temperature > 25) {
            text = "Warm night ahead. Consider using a fan or lighter bedding for comfortable sleep.";
          } else if (temperature < 15) {
            text = "Cool night temperatures. Ideal for deep sleep - consider a warm bath before bed.";
          } else {
            text = "Pleasant night conditions. Consider leaving a window open for fresh air while you sleep.";
          }
        } else { // evening
          if (condition.includes('Rain')) {
            text = "Rainy evening ahead. Perfect for cozy indoor relaxation.";
          } else if (condition.includes('Clear') && condition.includes('Night')) {
            text = "Clear night sky. Consider stargazing as part of your evening wind-down.";
          } else if (temperature > 25) {
            text = "Warm evening ahead. Consider lighter bedding for comfortable sleep.";
          } else if (temperature < 15) {
            text = "Cool evening temperatures. Perfect for a warm bath before bed.";
          } else {
            text = "Pleasant evening conditions. Consider a short evening stroll to wind down.";
          }
        }
      } else {
        text = "Whatever the weather, your inner balance can adapt to any conditions.";
      }
      break;
    case 'focus':
      if (phase === 'work') {
        text = WORK_PRODUCTIVITY_TIPS[Math.floor(Math.random() * WORK_PRODUCTIVITY_TIPS.length)];
      } else if (phase === 'night') {
        text = NIGHT_INSIGHTS[Math.floor(Math.random() * NIGHT_INSIGHTS.length)];
      } else {
        text = FOCUS_TIPS[phase][Math.floor(Math.random() * FOCUS_TIPS[phase].length)];
      }
      break;
    case 'leisure':
      text = LEISURE_INSIGHTS[Math.floor(Math.random() * LEISURE_INSIGHTS.length)];
      break;
    default:
      text = "Have a wonderful day ahead!";
  }
  
  return {
    id: Math.random().toString(36).substring(2, 9),
    text,
    type,
    createdAt: new Date().toISOString(),
    phase
  };
};

export const generateDailyInsights = (weatherData: WeatherData | null, phase: DayPhase = 'morning'): AIInsight[] => {
  const insights: AIInsight[] = [];
  
  // Always include an affirmation
  insights.push(generateInsight('affirmation', weatherData, phase));
  
  // Add a weather insight if we have weather data
  if (weatherData) {
    insights.push(generateInsight('weather', weatherData, phase));
  }
  
  // Add phase-specific insights
  if (phase === 'morning') {
    insights.push(generateInsight('focus', weatherData, phase));
    insights.push(generateInsight('quote', weatherData, phase));
  } else if (phase === 'work') {
    insights.push(generateInsight('focus', weatherData, phase));
    insights.push(generateInsight('tip', weatherData, phase));
  } else if (phase === 'noon') {
    insights.push(generateInsight('leisure', weatherData, phase));
    insights.push(generateInsight('quote', weatherData, phase));
  } else if (phase === 'night') {
    insights.push(generateInsight('tip', weatherData, phase));
    insights.push(generateInsight('quote', weatherData, phase));
  } else { // evening
    insights.push(generateInsight('quote', weatherData, phase));
    insights.push(generateInsight('tip', weatherData, phase));
  }
  
  return insights;
};

// Function to generate AI-powered work productivity insights
export const generateWorkProductivityInsights = (weatherData: WeatherData | null): AIInsight[] => {
  const insights: AIInsight[] = [];
  
  // Add work-specific productivity tips
  for (let i = 0; i < 3; i++) {
    insights.push(generateInsight('focus', weatherData, 'work'));
  }
  
  // Add a motivational quote
  insights.push(generateInsight('quote', weatherData, 'work'));
  
  // Add a weather-related productivity tip if we have weather data
  if (weatherData) {
    insights.push(generateInsight('weather', weatherData, 'work'));
  }
  
  return insights;
};

// Function to generate AI-powered decluttering tips
export const generateDeclutteringTips = (): string[] => {
  const declutteringTips = [
    "Apply the 'one in, one out' rule - for every new item you bring in, remove one item.",
    "Set a timer for 10 minutes and declutter as much as you can in that time - small sessions add up.",
    "Use the four-box method: keep, donate, trash, and relocate.",
    "Ask yourself: 'Have I used this in the past year?' If not, it might be time to let it go.",
    "Digitize paper documents and photos to reduce physical clutter.",
    "Create designated homes for frequently used items to prevent them from cluttering surfaces.",
    "Tackle one category at a time (clothes, books, papers) rather than one room at a time.",
    "Schedule regular 'maintenance decluttering' sessions to prevent buildup.",
    "Use the 80/20 rule: we typically use 20% of our possessions 80% of the time.",
    "Practice mindful consumption - pause before purchasing and ask if you truly need the item.",
    "Use clear storage containers to easily see what's inside without having to open them.",
    "Implement the 'touch it once' principle - deal with mail and papers immediately.",
    "Create a donation box and add to it whenever you come across items you no longer need.",
    "Take before and after photos to see your progress and stay motivated.",
    "Follow the 'OHIO' rule - Only Handle It Once - for incoming items and paperwork."
  ];
  
  // Shuffle the array to get random tips
  return declutteringTips.sort(() => Math.random() - 0.5).slice(0, 5);
};

// Function to generate AI-powered mental decluttering tips
export const generateMentalDeclutteringTips = (): string[] => {
  const mentalDeclutteringTips = [
    "Practice a 'brain dump' by writing down all your thoughts and tasks to clear mental space.",
    "Set aside 'worry time' - a specific time each day to address concerns, then let them go.",
    "Use a digital or physical planner to organize tasks and reduce mental load.",
    "Practice mindfulness meditation to bring awareness to the present moment.",
    "Limit information intake by setting boundaries around news and social media consumption.",
    "Create a 'done list' to acknowledge what you've accomplished rather than focusing only on what's left to do.",
    "Practice single-tasking instead of multitasking to reduce mental fragmentation.",
    "Schedule regular digital detoxes to reset your attention span and mental clarity.",
    "Use the 'two-minute rule' - if a task takes less than two minutes, do it immediately.",
    "Implement a consistent evening routine to help your brain wind down before sleep.",
    "Practice saying 'no' to commitments that don't align with your priorities.",
    "Use visualization techniques to mentally rehearse and prepare for upcoming events.",
    "Delegate or outsource tasks that drain your mental energy when possible.",
    "Create clear boundaries between work and personal time to allow your mind to fully rest.",
    "Practice gratitude to shift focus from what's lacking to what's present in your life."
  ];
  
  // Shuffle the array to get random tips
  return mentalDeclutteringTips.sort(() => Math.random() - 0.5).slice(0, 5);
};
