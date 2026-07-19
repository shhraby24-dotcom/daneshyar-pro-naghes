/**
 * Hook مدیریت تایمر آزمون
 * @module ui/views/quiz/hooks/useQuizTimer
 */

import { quizState } from '../../QuizView.js';
import toast from '../../../components/Toast.js';
import soundManager from '../../../../services/SoundManager.js';
import LoggerModule from '../../../../core/Logger.js';

const logger = LoggerModule.getInstance().module('useQuizTimer');

/**
 * Hook برای مدیریت تایمر
 * @param {Function} onTimeExpired - تابع callback هنگام پایان زمان
 * @returns {Object} - توابع تایمر
 */
export function useQuizTimer(onTimeExpired) {
  /**
   * شروع تایمر
   */
  function startTimer() {
    if (quizState.settings.timeLimit === 0) {
      logger.debug('No time limit, timer not started');
      return;
    }

    if (quizState.timer) {
      logger.warn('Timer already running');
      return;
    }

    logger.info('Starting timer', { timeLeft: quizState.timeLeft });

    quizState.timer = setInterval(() => {
      quizState.timeLeft--;

      // هشدار ۱ دقیقه
      if (quizState.timeLeft === 60) {
        toast.warning('فقط ۱ دقیقه تا پایان آزمون!', '⏰');
        logger.warn('1 minute warning');
      }

      // هشدار ۱۰ ثانیه با صدا
      if (quizState.timeLeft === 10) {
        soundManager.playNotification('digital');
        logger.warn('10 seconds warning');
      }

      // پایان زمان
      if (quizState.timeLeft <= 0) {
        logger.info('Time expired');
        stopTimer();
        if (onTimeExpired && typeof onTimeExpired === 'function') {
          onTimeExpired();
        }
      }
    }, 1000);
  }

  /**
   * توقف تایمر
   */
  function stopTimer() {
    if (quizState.timer) {
      clearInterval(quizState.timer);
      quizState.timer = null;
      logger.info('Timer stopped');
    }
  }

  /**
   * دریافت زمان باقیمانده
   * @returns {number} - ثانیه
   */
  function getTimeLeft() {
    return quizState.timeLeft;
  }

  /**
   * قالب‌بندی زمان برای نمایش
   * @returns {string} - فرمت MM:SS
   */
  function formatTime() {
    const minutes = Math.floor(quizState.timeLeft / 60);
    const seconds = quizState.timeLeft % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  /**
   * بررسی آیا زمان کم است (کمتر از ۱ دقیقه)
   * @returns {boolean}
   */
  function isLowTime() {
    return quizState.timeLeft > 0 && quizState.timeLeft <= 60;
  }

  /**
   * دریافت درصد زمان باقیمانده
   * @returns {number}
   */
  function getTimeProgress() {
    const totalTime = quizState.settings.timeLimit * 60;
    if (totalTime === 0) return 100;
    return (quizState.timeLeft / totalTime) * 100;
  }

  return {
    startTimer,
    stopTimer,
    getTimeLeft,
    formatTime,
    isLowTime,
    getTimeProgress
  };
}

export default useQuizTimer;