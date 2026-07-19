/**
 * دانش‌یار پرو - فاز انجام آزمون
 * @module ui/views/quiz/phases/PlayPhase
 */

import { quizState } from '../../QuizView.js';
import toast from '../../../components/Toast.js';
import LoggerModule from '../../../../core/Logger.js';

// Import کامپوننت‌ها
import { QuestionCard, bindQuestionCardEvents } from '../components/QuestionCard.js';
import { QuestionNavigator } from '../components/QuestionNavigator.js';
import { QuizProgressBar } from '../components/QuizProgressBar.js';

// Import Hook ها
import { useQuizState } from '../hooks/useQuizState.js';
import { useQuizTimer } from '../hooks/useQuizTimer.js';
import { useQuizNavigation } from '../hooks/useQuizNavigation.js';

// Import helpers
import { escapeHtml } from '../utils/quizHelpers.js';

const logger = LoggerModule.getInstance().module('PlayPhase');

/**
 * ساخت فاز آزمون (Main Entry Point)
 */
export default function PlayPhase() {
  logger.info('Rendering Play Phase', {
    currentQuestion: quizState.currentQuestion,
    totalQuestions: quizState.quiz?.questions.length
  });

  // ============================================
  // راه‌اندازی Hook ها
  // ============================================
  const quizLogic = useQuizState();
  const navigation = useQuizNavigation();
  const timer = useQuizTimer(() => {
    quizLogic.finishQuiz(true);
  });

  // شروع تایمر (فقط بار اول)
  if (quizState.settings.timeLimit > 0 && !quizState.timer) {
    timer.startTimer();
  }

  // ============================================
  // ساخت wrapper اصلی
  // ============================================
  const wrapper = document.createElement('div');
  wrapper.className = 'space-y-4 fade-in';

  // Top Bar با progress و timer
  wrapper.appendChild(createTopBar(timer, quizLogic));
  
  // کارت سوال
  wrapper.appendChild(createQuestionSection(quizLogic, navigation));
  
  // دکمه‌های ناوبری
  wrapper.appendChild(createNavigationButtons(navigation, quizLogic));
  
  // Question Navigator
  wrapper.appendChild(createNavigatorSection(navigation));

  return wrapper;
}

/**
 * Top Bar با progress، timer و دکمه پایان
 */
function createTopBar(timer, quizLogic) {
  const total = quizState.quiz.questions.length;
  const answered = quizLogic.getAnsweredCount();

  const bar = document.createElement('div');
  bar.className = 'bg-slate-800 border border-slate-700 rounded-xl p-4 stagger-item';
  
  bar.innerHTML = `
    <div class="flex items-center justify-between mb-3">
      <div class="flex items-center gap-3">
        <span class="text-2xl">📝</span>
        <div>
          <div class="font-bold text-slate-100">${escapeHtml(quizState.quiz.title)}</div>
          <div class="text-xs text-slate-400" id="progress-text">${answered} از ${total} سوال پاسخ داده شده</div>
        </div>
      </div>
      
      <div class="flex items-center gap-3">
        ${quizState.settings.timeLimit > 0 ? `
          <div id="timer-badge" class="flex items-center gap-2 bg-accent-500/10 border border-accent-500/30 px-3 py-1.5 rounded-lg transition-colors">
            <span class="text-lg">⏱️</span>
            <span id="quiz-timer" class="font-bold text-accent-400 tabular-nums">
              ${timer.formatTime()}
            </span>
          </div>
        ` : `
          <div class="flex items-center gap-2 bg-slate-700/50 px-3 py-1.5 rounded-lg">
            <span class="text-lg">∞</span>
            <span class="text-sm text-slate-400">نامحدود</span>
          </div>
        `}
        <button id="finish-quiz-btn" class="btn-interactive bg-red-500/20 hover:bg-red-500/30 text-red-300 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors">
          🏁 پایان
        </button>
      </div>
    </div>
    
    <div id="progress-bar-container"></div>
  `;

  // اضافه کردن progress bar
  const progressBarContainer = bar.querySelector('#progress-bar-container');
  progressBarContainer.appendChild(
    QuizProgressBar({ current: answered, total })
  );

  setTimeout(() => {
    // دکمه پایان
    document.getElementById('finish-quiz-btn')?.addEventListener('click', async () => {
      const nav = useQuizNavigation();
      await nav.confirmFinish(() => {
        quizLogic.finishQuiz(false);
      });
    });

    // شروع timer update loop
    if (quizState.settings.timeLimit > 0) {
      startTimerUpdateLoop(timer, quizLogic);
    }
  }, 0);

  return bar;
}

/**
 * حلقه به‌روزرسانی timer UI
 */
function startTimerUpdateLoop(timer, quizLogic) {
  const updateTimer = () => {
    const timerEl = document.getElementById('quiz-timer');
    const timerBadge = document.getElementById('timer-badge');
    const progressText = document.getElementById('progress-text');
    
    if (timerEl) {
      timerEl.textContent = timer.formatTime();
    }
    
    // تغییر رنگ در زمان کم
    if (timer.isLowTime() && timerBadge) {
      timerBadge.classList.remove('bg-accent-500/10', 'border-accent-500/30');
      timerBadge.classList.add('bg-red-500/20', 'border-red-500/40');
    }
    
    // به‌روزرسانی progress text
    if (progressText) {
      const total = quizState.quiz.questions.length;
      const answered = quizLogic.getAnsweredCount();
      progressText.textContent = `${answered} از ${total} سوال پاسخ داده شده`;
    }
    
    // به‌روزرسانی document title
    document.title = `${timer.formatTime()} - آزمون | دانش‌یار پرو`;
    
    // ادامه حلقه
    if (quizState.phase === 'quiz' && quizState.timer) {
      requestAnimationFrame(updateTimer);
    }
  };
  
  requestAnimationFrame(updateTimer);
}

/**
 * بخش سوال (QuestionCard)
 */
function createQuestionSection(quizLogic, navigation) {
  const question = navigation.getCurrentQuestion();
  const currentIndex = navigation.getCurrentIndex();
  const totalQuestions = navigation.getTotalQuestions();
  const currentAnswer = quizLogic.getAnswer(currentIndex);

  const section = document.createElement('div');
  section.className = 'stagger-item';

  // ساخت QuestionCard
  const card = QuestionCard({
    question,
    questionIndex: currentIndex,
    totalQuestions,
    currentAnswer,
    onAnswer: (answer) => {
      logger.debug('Answer received', { 
        questionIndex: currentIndex, 
        answer,
        type: question.type 
      });
      
      quizLogic.saveAnswer(currentIndex, answer);
      updateAnswerUI(quizLogic);
    }
  });

  section.appendChild(card);

  // Bind events بعد از render
  bindQuestionCardEvents({
    question,
    currentAnswer,
    onAnswer: (answer) => {
      quizLogic.saveAnswer(currentIndex, answer);
      updateAnswerUI(quizLogic);
    }
  });

  return section;
}

/**
 * به‌روزرسانی UI پاسخ بدون re-render کامل
 */
function updateAnswerUI(quizLogic) {
  // به‌روزرسانی progress bar و counter
  const progressText = document.getElementById('progress-text');
  const progressBarContainer = document.getElementById('progress-bar-container');
  
  if (progressText) {
    const total = quizState.quiz.questions.length;
    const answered = quizLogic.getAnsweredCount();
    progressText.textContent = `${answered} از ${total} سوال پاسخ داده شده`;
  }
  
  if (progressBarContainer) {
    progressBarContainer.innerHTML = '';
    progressBarContainer.appendChild(
      QuizProgressBar({ 
        current: quizLogic.getAnsweredCount(), 
        total: quizState.quiz.questions.length 
      })
    );
  }

  // به‌روزرسانی navigator
  const navigatorSection = document.getElementById('navigator-section');
  if (navigatorSection) {
    const nav = useQuizNavigation();
    navigatorSection.innerHTML = '';
    navigatorSection.appendChild(createNavigatorSection(nav));
  }
}

/**
 * دکمه‌های ناوبری (قبلی/بعدی)
 */
function createNavigationButtons(navigation, quizLogic) {
  const nav = document.createElement('div');
  nav.className = 'flex items-center justify-between gap-3 stagger-item';
  
  const isFirst = navigation.isFirstQuestion();
  const isLast = navigation.isLastQuestion();
  
  nav.innerHTML = `
    <button id="prev-btn" class="btn-interactive bg-slate-700 hover:bg-slate-600 text-slate-100 px-5 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed" ${isFirst ? 'disabled' : ''}>
      ← قبلی
    </button>
    
    <div class="text-sm text-slate-400 font-mono">
      ${navigation.getCurrentIndex() + 1} / ${navigation.getTotalQuestions()}
    </div>
    
    <button id="next-btn" class="btn-interactive bg-primary-600 hover:bg-primary-700 text-white px-5 py-3 rounded-lg font-medium transition-colors">
      ${isLast ? '🏁 پایان' : 'بعدی →'}
    </button>
  `;

  setTimeout(() => {
    document.getElementById('prev-btn')?.addEventListener('click', () => {
      navigation.goToPrev();
    });

    document.getElementById('next-btn')?.addEventListener('click', () => {
      if (isLast) {
        navigation.confirmFinish(() => {
          quizLogic.finishQuiz(false);
        });
      } else {
        navigation.goToNext();
      }
    });

    // Keyboard navigation
    const keyboardHandler = (e) => {
      if (quizState.phase !== 'quiz') return;
      
      if (document.activeElement.tagName === 'INPUT' || 
          document.activeElement.tagName === 'TEXTAREA') {
        return;
      }
      
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (e.key === 'ArrowRight' && !isFirst) {
          navigation.goToPrev();
        } else if (e.key === 'ArrowLeft' && !isLast) {
          navigation.goToNext();
        }
      }
    };
    
    document.addEventListener('keydown', keyboardHandler);
    
    nav.addEventListener('DOMNodeRemoved', () => {
      document.removeEventListener('keydown', keyboardHandler);
    }, { once: true });
  }, 0);

  return nav;
}

/**
 * بخش Question Navigator
 */
function createNavigatorSection(navigation) {
  const section = document.createElement('div');
  section.id = 'navigator-section';
  section.className = 'stagger-item';

  const navigator = QuestionNavigator({
    questions: quizState.quiz.questions,
    answers: quizState.answers,
    currentIndex: navigation.getCurrentIndex(),
    onNavigate: (index) => {
      logger.debug('Navigator: jumping to question', { index });
      navigation.goToQuestion(index);
    }
  });

  section.appendChild(navigator);
  return section;
}