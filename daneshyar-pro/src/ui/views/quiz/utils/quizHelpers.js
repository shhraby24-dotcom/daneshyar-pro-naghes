/**
 * دانش‌یار پرو - توابع کمکی برای آزمون‌ساز
 * @module ui/views/quiz/utils/quizHelpers
 */

import { 
  PERFORMANCE_LEVELS, 
  PERSIAN_LETTERS,
  LIMITS 
} from './constants.js';

export function escapeHtml(text) {
  if (text === null || text === undefined) return '';
  if (typeof text === 'number') return String(text);
  
  const div = document.createElement('div');
  div.textContent = String(text);
  return div.innerHTML;
}

export function escapeAttribute(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function formatTime(totalSeconds) {
  if (totalSeconds < 0) totalSeconds = 0;
  
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatTimePersian(seconds) {
  if (seconds === 0) return 'نامحدود';
  
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  if (minutes === 0) {
    return `${remainingSeconds} ثانیه`;
  }
  
  if (remainingSeconds === 0) {
    return `${minutes} دقیقه`;
  }
  
  return `${minutes} دقیقه و ${remainingSeconds} ثانیه`;
}

export function calculateTimeSpent(startTime) {
  if (!startTime) return 0;
  return Math.floor((Date.now() - startTime) / 1000);
}

export function calculateProgress(current, total) {
  if (total === 0) return 0;
  return Math.min(100, Math.max(0, (current / total) * 100));
}

export function formatPercentage(percentage) {
  if (percentage === null || percentage === undefined) return '0';
  return `${Math.round(percentage).toLocaleString('fa-IR')}٪`;
}

export function getPerformanceLevel(percentage) {
  const levels = Object.values(PERFORMANCE_LEVELS)
    .sort((a, b) => b.minScore - a.minScore);
  
  for (const level of levels) {
    if (percentage >= level.minScore) {
      return level;
    }
  }
  
  return PERFORMANCE_LEVELS.poor;
}

export function getScoreColor(percentage) {
  if (percentage >= 70) return 'text-green-400';
  if (percentage >= 50) return 'text-accent-400';
  return 'text-red-400';
}

export function getScoreBgColor(percentage) {
  if (percentage >= 70) return 'bg-green-500/20 border-green-500/30';
  if (percentage >= 50) return 'bg-accent-500/20 border-accent-500/30';
  return 'bg-red-500/20 border-red-500/30';
}

export function getPersianLetter(index) {
  return PERSIAN_LETTERS[index] || String(index + 1);
}

export function renderDifficultyStars(level, maxLevel = 4) {
  const safeLevel = Math.max(1, Math.min(maxLevel, level || 2));
  let html = '';
  
  for (let i = 1; i <= maxLevel; i++) {
    html += `<span class="${i <= safeLevel ? 'text-accent-400' : 'text-slate-600'}">★</span>`;
  }
  
  return html;
}

export function isAnswerCorrect(question, userAnswer) {
  if (userAnswer === undefined || userAnswer === null) return false;
  
  switch (question.type) {
    case 'mc':
    case 'tf':
      return userAnswer === question.correctIndex;
      
    case 'fill': {
      if (typeof userAnswer !== 'string') return false;
      const normalized = userAnswer.trim().toLowerCase();
      const acceptable = question.acceptableAnswers || [question.answer];
      return acceptable.some(ans => {
        const normAns = String(ans).trim().toLowerCase();
        return normAns === normalized || 
               normAns.replace(/\s+/g, '') === normalized.replace(/\s+/g, '');
      });
    }
      
    default:
      return false;
  }
}

export function getCorrectAnswerText(question) {
  if (question.options && question.correctIndex !== undefined) {
    return question.options[question.correctIndex];
  }
  return question.answer || '';
}

export function validateQuizSettings(settings) {
  const errors = [];
  
  if (settings.count < LIMITS.MIN_QUESTIONS) {
    errors.push(`تعداد سوالات باید حداقل ${LIMITS.MIN_QUESTIONS} باشد`);
  }
  
  if (settings.count > LIMITS.MAX_QUESTIONS) {
    errors.push(`تعداد سوالات نباید بیشتر از ${LIMITS.MAX_QUESTIONS} باشد`);
  }
  
  if (!settings.types || settings.types.length === 0) {
    errors.push('حداقل یک نوع سوال باید انتخاب شود');
  }
  
  if (settings.timeLimit < 0) {
    errors.push('زمان آزمون نمی‌تواند منفی باشد');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

export function validateNotesContent(notes) {
  const totalWords = notes.reduce((sum, n) => sum + (n.wordCount || 0), 0);
  const sufficient = totalWords >= LIMITS.MIN_WORDS_FOR_QUIZ;
  
  return {
    sufficient,
    totalWords,
    required: LIMITS.MIN_WORDS_FOR_QUIZ,
    error: sufficient ? null : `حداقل ${LIMITS.MIN_WORDS_FOR_QUIZ} کلمه لازم است (فعلی: ${totalWords})`
  };
}

export function calculateAverageScore(history) {
  if (!history || history.length === 0) return 0;
  
  const total = history.reduce((sum, q) => sum + (q.percentage || 0), 0);
  return Math.round(total / history.length);
}

export function calculateCompletionRate(answered, total) {
  if (total === 0) return 100;
  return Math.round((answered / total) * 100);
}

export function estimateRemainingTime(remainingQuestions, avgTimePerQuestion = 30) {
  const seconds = remainingQuestions * avgTimePerQuestion;
  return formatTimePersian(seconds);
}

export function generateQuizId() {
  return `quiz_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function generateQuizTitle(notes) {
  const date = new Date().toLocaleDateString('fa-IR');
  
  if (notes.length === 1) {
    return `آزمون: ${notes[0].title || 'بدون عنوان'}`;
  }
  
  if (notes.length <= 3) {
    const titles = notes.map(n => n.title || 'بدون عنوان').join('، ');
    return `آزمون: ${titles}`;
  }
  
  return `آزمون ${date} (${notes.length} یادداشت)`;
}

export function buildQueryString(params) {
  const entries = Object.entries(params).filter(([_, v]) => v !== undefined && v !== null);
  if (entries.length === 0) return '';
  
  return '?' + entries
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
}

export function parseQueryString(queryString) {
  if (!queryString || queryString === '?') return {};
  
  const query = queryString.startsWith('?') ? queryString.slice(1) : queryString;
  const params = {};
  
  query.split('&').forEach(pair => {
    const [key, value] = pair.split('=');
    if (key) {
      params[decodeURIComponent(key)] = value ? decodeURIComponent(value) : '';
    }
  });
  
  return params;
}

export function debugQuizState(label, state) {
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    console.group(`📝 [Quiz] ${label}`);
    console.log('Phase:', state.phase);
    console.log('Current Question:', state.currentQuestion);
    console.log('Answered:', Object.keys(state.answers).length);
    console.log('Time Left:', state.timeLeft);
    console.groupEnd();
  }
}

export default {
  escapeHtml,
  escapeAttribute,
  formatTime,
  formatTimePersian,
  calculateTimeSpent,
  calculateProgress,
  formatPercentage,
  getPerformanceLevel,
  getScoreColor,
  getScoreBgColor,
  getPersianLetter,
  renderDifficultyStars,
  isAnswerCorrect,
  getCorrectAnswerText,
  validateQuizSettings,
  validateNotesContent,
  calculateAverageScore,
  calculateCompletionRate,
  estimateRemainingTime,
  generateQuizId,
  generateQuizTitle,
  buildQueryString,
  parseQueryString,
  debugQuizState
};