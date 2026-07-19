/**
 * دانش‌یار پرو - QuizView Coordinator (با Lazy Loading)
 * @module ui/views/QuizView
 */

import state from '../../core/State.js';
import LoggerModule from '../../core/Logger.js';

const logger = LoggerModule.getInstance().module('QuizView');

// ============================================================
// State سراسری آزمون
// ============================================================
export const quizState = {
  phase: 'setup',
  selectedNoteIds: [],
  settings: {
    count: 10,
    types: ['mc', 'fill', 'tf'],
    forExam: false,
    timeLimit: 0,
    negativeMarking: false
  },
  quiz: null,
  answers: {},
  currentQuestion: 0,
  startTime: null,
  timer: null,
  timeLeft: 0,
  analysis: null,
  container: null,
  uiUpdateFn: null
};

// ============================================================
// Cache برای فازهای لود شده
// ============================================================
const phaseCache = {
  setup: null,
  quiz: null,
  results: null
};

// ============================================================
// Lazy Import فازها
// ============================================================
async function loadPhase(phaseName) {
  if (phaseCache[phaseName]) {
    return phaseCache[phaseName];
  }

  try {
    let module;
    switch (phaseName) {
      case 'setup':
        module = await import('./quiz/phases/SetupPhase.js');
        break;
      case 'quiz':
        module = await import('./quiz/phases/PlayPhase.js');
        break;
      case 'results':
        module = await import('./quiz/phases/ResultsPhase.js');
        break;
      default:
        throw new Error(`Unknown phase: ${phaseName}`);
    }

    phaseCache[phaseName] = module;
    logger.info(`Phase loaded: ${phaseName}`);
    return module;
  } catch (error) {
    logger.error(`Failed to load phase: ${phaseName}`, error);
    throw error;
  }
}

// ============================================================
// رندر فاز فعلی (با انیمیشن transition)
// ============================================================
async function renderCurrentPhase(animate = true) {
  const container = quizState.container;
  if (!container) return;

  // اگر محتوا موجود است، با انیمیشن خارجش کن
  if (animate && container.children.length > 0) {
    const currentContent = container.firstElementChild;
    if (currentContent) {
      currentContent.classList.add('quiz-phase-exit');
      await new Promise(resolve => setTimeout(resolve, 250));
    }
  }

  // Skeleton Screen به جای spinner ساده
  container.innerHTML = `
    <div class="max-w-5xl mx-auto p-4 space-y-6">
      <div class="quiz-skeleton quiz-skeleton-header"></div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="quiz-skeleton quiz-skeleton-card"></div>
        <div class="quiz-skeleton quiz-skeleton-card"></div>
      </div>
      <div class="quiz-skeleton quiz-skeleton-button"></div>
      <div class="text-center mt-8">
        <div class="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <p class="text-slate-400 text-sm mt-4">در حال بارگذاری...</p>
      </div>
    </div>
  `;

  try {
    const phaseModule = await loadPhase(quizState.phase);
    
    // رندر فاز جدید
    container.innerHTML = '';
    const phaseElement = phaseModule.default();
    
    // اعمال انیمیشن ورود
    if (animate) {
      phaseElement.classList.add('quiz-phase-enter');
    }
    
    container.appendChild(phaseElement);
    
    logger.info(`Phase rendered: ${quizState.phase}`);
  } catch (error) {
    logger.error('Error rendering phase', error);
    container.innerHTML = `
      <div class="flex items-center justify-center py-12">
        <div class="text-center max-w-md">
          <div class="text-6xl mb-4">⚠️</div>
          <h2 class="text-2xl font-bold text-slate-100 mb-2">خطا در بارگذاری</h2>
          <p class="text-slate-400 mb-4">${error.message}</p>
          <button onclick="location.reload()" class="btn-interactive bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg transition-colors">
            تلاش مجدد
          </button>
        </div>
      </div>
    `;
  }
}

// ============================================================
// تغییر فاز (از فازها فراخوانی می‌شود)
// ============================================================
export function changePhase(newPhase, options = {}) {
  const { animate = true } = options;
  logger.info(`Changing phase: ${quizState.phase} → ${newPhase}`);
  quizState.phase = newPhase;
  renderCurrentPhase(animate);
}

// ============================================================
// ساخت View اصلی
// ============================================================
export function createQuizView() {
  logger.info('Creating QuizView (Coordinator)');

  const container = document.createElement('div');
  container.className = 'fade-in max-w-5xl mx-auto p-2 md:p-4';
  quizState.container = container;
  quizState.uiUpdateFn = renderCurrentPhase;

  // بارگذاری تنظیمات از state برنامه
  const appSettings = state.get('settings');
  quizState.settings.count = appSettings.defaultQuizCount || 10;
  quizState.settings.negativeMarking = appSettings.negativeMarking || false;

  // رندر فاز اولیه
  renderCurrentPhase();

  // Cleanup هنگام خروج از view
  container.addEventListener('DOMNodeRemoved', () => {
    if (quizState.timer) {
      clearInterval(quizState.timer);
      quizState.timer = null;
    }
    quizState.uiUpdateFn = null;
  }, { once: true });

  return container;
}

export default createQuizView;