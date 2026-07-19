/**
 * Hook مدیریت state آزمون
 * @module ui/views/quiz/hooks/useQuizState
 */

import { quizState, changePhase } from '../../QuizView.js';
import state from '../../../../core/State.js';
import LoggerModule from '../../../../core/Logger.js';

const logger = LoggerModule.getInstance().module('useQuizState');

/**
 * Hook برای مدیریت state آزمون
 * @returns {Object} - توابع و state
 */
export function useQuizState() {
  /**
   * شروع آزمون جدید
   * @param {Object} quizData - داده‌های آزمون
   */
  function startQuiz(quizData) {
    logger.info('Starting new quiz', { questionCount: quizData.questions.length });
    
    quizState.quiz = {
      id: Date.now().toString(36),
      title: quizData.title || `آزمون ${new Date().toLocaleDateString('fa-IR')}`,
      questions: quizData.questions,
      createdAt: new Date().toISOString(),
      settings: { ...quizState.settings }
    };
    
    quizState.answers = {};
    quizState.currentQuestion = 0;
    quizState.timeLeft = quizState.settings.timeLimit * 60;
    quizState.startTime = Date.now();
    quizState.analysis = null;
    
    changePhase('quiz');
  }

  /**
   * ذخیره پاسخ کاربر
   * @param {number} questionIndex - اندیس سوال
   * @param {*} answer - پاسخ کاربر
   */
  function saveAnswer(questionIndex, answer) {
    if (answer === undefined || answer === null || answer === '') {
      delete quizState.answers[questionIndex];
    } else {
      quizState.answers[questionIndex] = answer;
    }
    logger.debug('Answer saved', { questionIndex, answer });
  }

  /**
   * دریافت پاسخ کاربر برای یک سوال
   * @param {number} questionIndex
   * @returns {*}
   */
  function getAnswer(questionIndex) {
    return quizState.answers[questionIndex];
  }

  /**
   * بررسی آیا سوال پاسخ داده شده
   * @param {number} questionIndex
   * @returns {boolean}
   */
  function isAnswered(questionIndex) {
    return quizState.answers[questionIndex] !== undefined;
  }

  /**
   * دریافت تعداد سوالات پاسخ داده شده
   * @returns {number}
   */
  function getAnsweredCount() {
    return Object.keys(quizState.answers).length;
  }

  /**
   * دریافت درصد پیشرفت
   * @returns {number}
   */
  function getProgress() {
    if (!quizState.quiz) return 0;
    const total = quizState.quiz.questions.length;
    const answered = getAnsweredCount();
    return total > 0 ? (answered / total) * 100 : 0;
  }

  /**
   * پایان آزمون و محاسبه نتایج
   * @param {boolean} timeExpired - آیا زمان تمام شده؟
   */
  function finishQuiz(timeExpired = false) {
    logger.info('Finishing quiz', { timeExpired });
    
    // محاسبه نتایج
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    
    quizState.quiz.questions.forEach((q, idx) => {
      const answer = quizState.answers[idx];
      
      if (answer === undefined) {
        unanswered++;
      } else if (q.type === 'mc' || q.type === 'tf') {
        if (answer === q.correctIndex) {
          correct++;
        } else {
          wrong++;
        }
      } else if (q.type === 'fill') {
        const normalized = String(answer).trim().toLowerCase();
        const acceptable = q.acceptableAnswers || [q.answer];
        const isCorrect = acceptable.some(a => 
          String(a).trim().toLowerCase() === normalized
        );
        if (isCorrect) {
          correct++;
        } else {
          wrong++;
        }
      }
    });

    const total = quizState.quiz.questions.length;
    const percentage = Math.round((correct / total) * 100);
    const timeSpent = Math.floor((Date.now() - quizState.startTime) / 1000);

    quizState.analysis = {
      correct,
      wrong,
      unanswered,
      totalQuestions: total,
      percentage,
      timeSpent,
      timeExpired
    };

    // ذخیره در تاریخچه
    const historyEntry = {
      id: quizState.quiz.id,
      title: quizState.quiz.title,
      date: new Date().toISOString(),
      totalQuestions: total,
      correct,
      wrong,
      unanswered,
      percentage,
      timeSpent,
      settings: quizState.quiz.settings
    };
    
    state.addQuizResult(historyEntry);
    logger.info('Quiz results saved to history');

    changePhase('results');
  }

  /**
   * ریست کامل آزمون
   */
  function resetQuiz() {
    logger.info('Resetting quiz state');
    
    quizState.phase = 'setup';
    quizState.selectedNoteIds = [];
    quizState.quiz = null;
    quizState.answers = {};
    quizState.currentQuestion = 0;
    quizState.startTime = null;
    quizState.timer = null;
    quizState.timeLeft = 0;
    quizState.analysis = null;
    
    changePhase('setup');
  }

  return {
    // State (read-only access)
    getState: () => quizState,
    
    // Actions
    startQuiz,
    saveAnswer,
    getAnswer,
    isAnswered,
    getAnsweredCount,
    getProgress,
    finishQuiz,
    resetQuiz
  };
}

export default useQuizState;