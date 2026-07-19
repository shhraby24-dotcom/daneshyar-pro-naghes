/**
 * دانش‌یار پرو - ثابت‌ها و تنظیمات پیش‌فرض آزمون
 * @module ui/views/quiz/utils/constants
 */

export const QUESTION_TYPE_INFO = {
  mc: { 
    icon: '📝', 
    label: 'چندگزینه‌ای', 
    color: 'primary',
    description: 'انتخاب از بین گزینه‌ها'
  },
  fill: { 
    icon: '✏️', 
    label: 'جاخالی', 
    color: 'accent',
    description: 'پر کردن جای خالی'
  },
  tf: { 
    icon: '✅', 
    label: 'درست/غلط', 
    color: 'green',
    description: 'تشخیص صحت جمله'
  }
};

export const PHASE_NAMES = {
  setup: 'setup',
  quiz: 'quiz',
  results: 'results'
};

export const PERFORMANCE_LEVELS = {
  excellent: {
    minScore: 90,
    icon: '🏆',
    title: 'عالی!',
    message: 'تسلط شما فوق‌العاده است',
    color: 'green'
  },
  good: {
    minScore: 70,
    icon: '🎉',
    title: 'خوب!',
    message: 'عملکرد قابل قبولی داشتید',
    color: 'primary'
  },
  average: {
    minScore: 50,
    icon: '📊',
    title: 'قابل بهبود',
    message: 'نیاز به مرور بیشتر دارید',
    color: 'accent'
  },
  poor: {
    minScore: 0,
    icon: '💪',
    title: 'تلاش بیشتری لازم است',
    message: 'ناامید نشوید، با تمرین بهتر می‌شوید',
    color: 'red'
  }
};

export const DEFAULT_QUIZ_SETTINGS = {
  count: 10,
  types: ['mc', 'fill', 'tf'],
  forExam: false,
  timeLimit: 0,
  negativeMarking: false,
  minCount: 3,
  maxCount: 30,
  minTime: 0,
  maxTime: 60,
  timeStep: 5
};

export const TOAST_MESSAGES = {
  noNotesSelected: 'لطفاً حداقل یک یادداشت انتخاب کنید',
  insufficientContent: 'محتوای یادداشت‌های انتخاب شده برای ساخت آزمون کافی نیست (حداقل ۱۰۰ کلمه)',
  quizGenerationFailed: 'نتوانستیم از این متن سوال بسازیم. متن بیشتری اضافه کنید.',
  quizReady: 'سوال آماده شد',
  quizStarted: 'آزمون شروع شد',
  timeWarning1Min: 'فقط ۱ دقیقه تا پایان آزمون!',
  timeExpired: 'زمان آزمون به پایان رسید',
  confirmFinish: 'آیا از پایان آزمون مطمئن هستید؟',
  unansweredWarning: 'سوال بدون پاسخ مانده است.'
};

export const QUIZ_EVENTS = {
  STARTED: 'quiz:started',
  COMPLETED: 'quiz:completed',
  CANCELLED: 'quiz:cancelled',
  QUESTION_ANSWERED: 'quiz:question:answered'
};

export const STORAGE_KEYS = {
  QUIZ_SETTINGS: 'daneshyar_quiz_settings',
  LAST_QUIZ: 'daneshyar_last_quiz'
};

export const LIMITS = {
  MIN_WORDS_FOR_QUIZ: 100,
  MAX_QUESTIONS: 30,
  MIN_QUESTIONS: 3,
  DEFAULT_TIME_PER_QUESTION: 10,
  CONFIRMATION_THRESHOLD: 0.5
};

export const PERSIAN_LETTERS = ['الف', 'ب', 'ج', 'د', 'ه', 'و'];

export const STATUS_ICONS = {
  correct: '✅',
  wrong: '❌',
  unanswered: '⭕',
  time: '⏱️',
  target: '🎯',
  star: '⭐',
  book: '📚',
  rocket: '🚀',
  home: '🏠',
  refresh: '🔄',
  flashcard: '🃏',
  warning: '⚠️',
  info: 'ℹ️'
};

export default {
  QUESTION_TYPE_INFO,
  PHASE_NAMES,
  PERFORMANCE_LEVELS,
  DEFAULT_QUIZ_SETTINGS,
  TOAST_MESSAGES,
  QUIZ_EVENTS,
  STORAGE_KEYS,
  LIMITS,
  PERSIAN_LETTERS,
  STATUS_ICONS
};