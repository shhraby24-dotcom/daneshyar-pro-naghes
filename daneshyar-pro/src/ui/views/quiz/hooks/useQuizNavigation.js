/**
 * Hook ناوبری بین سوالات
 * @module ui/views/quiz/hooks/useQuizNavigation
 */

import { quizState, changePhase } from '../../QuizView.js';
import modal from '../../../components/Modal.js';
import LoggerModule from '../../../../core/Logger.js';

const logger = LoggerModule.getInstance().module('useQuizNavigation');

/**
 * Hook برای ناوبری بین سوالات
 * @returns {Object} - توابع ناوبری
 */
export function useQuizNavigation() {
  /**
   * رفتن به سوال بعدی
   */
  function goToNext() {
    if (!quizState.quiz) return;
    
    const maxIndex = quizState.quiz.questions.length - 1;
    if (quizState.currentQuestion < maxIndex) {
      quizState.currentQuestion++;
      changePhase('quiz');
      logger.debug('Navigated to next question', { index: quizState.currentQuestion });
    }
  }

  /**
   * رفتن به سوال قبلی
   */
  function goToPrev() {
    if (!quizState.quiz) return;
    
    if (quizState.currentQuestion > 0) {
      quizState.currentQuestion--;
      changePhase('quiz');
      logger.debug('Navigated to previous question', { index: quizState.currentQuestion });
    }
  }

  /**
   * رفتن به سوال خاص
   * @param {number} index - اندیس سوال
   */
  function goToQuestion(index) {
    if (!quizState.quiz) return;
    
    const maxIndex = quizState.quiz.questions.length - 1;
    if (index >= 0 && index <= maxIndex) {
      quizState.currentQuestion = index;
      changePhase('quiz');
      logger.debug('Navigated to question', { index });
    }
  }

  /**
   * دریافت سوال فعلی
   * @returns {Object|null}
   */
  function getCurrentQuestion() {
    if (!quizState.quiz) return null;
    return quizState.quiz.questions[quizState.currentQuestion];
  }

  /**
   * دریافت اندیس سوال فعلی
   * @returns {number}
   */
  function getCurrentIndex() {
    return quizState.currentQuestion;
  }

  /**
   * بررسی آیا سوال اول است
   * @returns {boolean}
   */
  function isFirstQuestion() {
    return quizState.currentQuestion === 0;
  }

  /**
   * بررسی آیا سوال آخر است
   * @returns {boolean}
   */
  function isLastQuestion() {
    if (!quizState.quiz) return false;
    return quizState.currentQuestion === quizState.quiz.questions.length - 1;
  }

  /**
   * دریافت تعداد کل سوالات
   * @returns {number}
   */
  function getTotalQuestions() {
    return quizState.quiz ? quizState.quiz.questions.length : 0;
  }

  /**
   * تایید پایان آزمون
   * @param {Function} onConfirm - تابع callback پس از تایید
   */
  async function confirmFinish(onConfirm) {
    const answered = Object.keys(quizState.answers).length;
    const total = quizState.quiz.questions.length;
    const unanswered = total - answered;

    let message = 'آیا از پایان آزمون مطمئن هستید؟';
    if (unanswered > 0) {
      message += `\n\n⚠️ ${unanswered} سوال بدون پاسخ مانده است.`;
    }

    const confirmed = await modal.confirm(
      '🏁 پایان آزمون',
      message,
      {
        confirmText: 'بله، پایان بده',
        icon: 'warning'
      }
    );

    if (confirmed && onConfirm && typeof onConfirm === 'function') {
      onConfirm();
    }
  }

  return {
    goToNext,
    goToPrev,
    goToQuestion,
    getCurrentQuestion,
    getCurrentIndex,
    isFirstQuestion,
    isLastQuestion,
    getTotalQuestions,
    confirmFinish
  };
}

export default useQuizNavigation;