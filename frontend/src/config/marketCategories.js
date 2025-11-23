// Market Categories and Types Configuration

export const MARKET_CATEGORIES = [
  {
    id: 'crypto',
    name: 'Cryptocurrency',
    icon: '₿',
    color: 'from-orange-500 to-yellow-500',
    description: 'Bitcoin, Ethereum, and crypto market predictions'
  },
  {
    id: 'sports',
    name: 'Sports',
    icon: '⚽',
    color: 'from-green-500 to-emerald-500',
    description: 'Football, basketball, and other sports events'
  },
  {
    id: 'politics',
    name: 'Politics',
    icon: '🏛️',
    color: 'from-blue-500 to-indigo-500',
    description: 'Elections, policy decisions, and political events'
  },
  {
    id: 'entertainment',
    name: 'Entertainment',
    icon: '🎬',
    color: 'from-pink-500 to-rose-500',
    description: 'Movies, TV shows, awards, and celebrity events'
  },
  {
    id: 'technology',
    name: 'Technology',
    icon: '💻',
    color: 'from-purple-500 to-violet-500',
    description: 'Tech releases, AI developments, and innovation'
  },
  {
    id: 'finance',
    name: 'Finance',
    icon: '📈',
    color: 'from-cyan-500 to-blue-500',
    description: 'Stock markets, economic indicators, and finance'
  },
  {
    id: 'science',
    name: 'Science',
    icon: '🔬',
    color: 'from-teal-500 to-green-500',
    description: 'Scientific discoveries and research outcomes'
  },
  {
    id: 'weather',
    name: 'Weather',
    icon: '🌤️',
    color: 'from-sky-500 to-blue-400',
    description: 'Climate predictions and weather events'
  },
  {
    id: 'other',
    name: 'Other',
    icon: '🎲',
    color: 'from-gray-500 to-slate-500',
    description: 'Miscellaneous predictions'
  }
]

export const MARKET_TYPES = [
  {
    id: 'binary',
    name: 'Yes/No',
    description: 'Binary outcome - Yes or No',
    icon: '✓/✗',
    defaultOptions: ['Yes', 'No'],
    minOptions: 2,
    maxOptions: 2
  },
  {
    id: 'multiple',
    name: 'Multiple Choice',
    description: 'Choose from multiple options',
    icon: '📋',
    defaultOptions: ['Option 1', 'Option 2', 'Option 3'],
    minOptions: 2,
    maxOptions: 10
  },
  {
    id: 'scalar',
    name: 'Scalar',
    description: 'Predict a numerical value within a range',
    icon: '📊',
    defaultOptions: ['< 50', '50-100', '100-150', '> 150'],
    minOptions: 3,
    maxOptions: 10
  },
  {
    id: 'categorical',
    name: 'Categorical',
    description: 'Select from predefined categories',
    icon: '🏷️',
    defaultOptions: ['Category A', 'Category B', 'Category C'],
    minOptions: 2,
    maxOptions: 10
  }
]

export const POPULAR_TEMPLATES = [
  {
    category: 'crypto',
    type: 'binary',
    question: 'Will Bitcoin reach $100,000 by end of 2024?',
    options: ['Yes', 'No'],
    duration: 365
  },
  {
    category: 'crypto',
    type: 'scalar',
    question: 'What will be Ethereum price on Dec 31, 2024?',
    options: ['< $2,000', '$2,000-$3,000', '$3,000-$4,000', '> $4,000'],
    duration: 365
  },
  {
    category: 'sports',
    type: 'multiple',
    question: 'Who will win the 2024 NBA Championship?',
    options: ['Lakers', 'Celtics', 'Warriors', 'Bucks', 'Other'],
    duration: 180
  },
  {
    category: 'politics',
    type: 'binary',
    question: 'Will there be a US presidential election in 2024?',
    options: ['Yes', 'No'],
    duration: 365
  },
  {
    category: 'technology',
    type: 'binary',
    question: 'Will Apple release a foldable iPhone in 2024?',
    options: ['Yes', 'No'],
    duration: 365
  },
  {
    category: 'entertainment',
    type: 'multiple',
    question: 'Which movie will win Best Picture at 2025 Oscars?',
    options: ['Movie A', 'Movie B', 'Movie C', 'Movie D', 'Other'],
    duration: 180
  },
  {
    category: 'finance',
    type: 'scalar',
    question: 'What will be the S&P 500 index value on Dec 31, 2024?',
    options: ['< 4,000', '4,000-4,500', '4,500-5,000', '> 5,000'],
    duration: 365
  },
  {
    category: 'science',
    type: 'binary',
    question: 'Will a new COVID variant emerge in 2024?',
    options: ['Yes', 'No'],
    duration: 365
  }
]

export const TIME_DURATIONS = [
  { label: '1 Day', value: 1 },
  { label: '3 Days', value: 3 },
  { label: '1 Week', value: 7 },
  { label: '2 Weeks', value: 14 },
  { label: '1 Month', value: 30 },
  { label: '3 Months', value: 90 },
  { label: '6 Months', value: 180 },
  { label: '1 Year', value: 365 }
]

export function getCategoryById(id) {
  return MARKET_CATEGORIES.find(cat => cat.id === id)
}

export function getTypeById(id) {
  return MARKET_TYPES.find(type => type.id === id)
}

export function getTemplatesByCategory(categoryId) {
  return POPULAR_TEMPLATES.filter(t => t.category === categoryId)
}
