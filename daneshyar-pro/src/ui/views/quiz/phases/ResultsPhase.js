/**
 * دانش‌یار پرو - فاز نتایج آزمون
 * 
 * این فاز شامل:
 * - Header با ایموجی و درصد (با انیمیشن)
 * - Score Card با آمار تفصیلی
 * - Stats Grid با عملکرد بر اساس نوع سوال
 * - Weakness Analysis با مفاهیم ضعیف
 * - Recommendations با پیشنهادات شخصی‌سازی شده
 * - Action Buttons
 * 
 * @module ui/views/quiz/phases/ResultsPhase
 */

import { quizState, changePhase } from '../../QuizView.js';
import state from '../../../../core/State.js';
import router from '../../../router.js';
import LoggerModule from '../../../../core/Logger.js';

// Import helpers
import { getPerformanceLevel, escapeHtml } from '../utils/quizHelpers.js';
import { QUESTION_TYPE_INFO } from '../utils/constants.js';

const logger = LoggerModule.getInstance().module('ResultsPhase');

/**
 * ساخت فاز نتایج (Main Entry Point)
 */
export default function ResultsPhase() {
  logger.info('Rendering Results Phase', {
    percentage: quizState.analysis?.percentage,
    correct: quizState.analysis?.correct,
    total: quizState.analysis?.totalQuestions
  });

  const wrapper = document.createElement('div');
  wrapper.className = 'space-y-6 fade-in';

  // ساخت بخش‌ها با staggered animation
  wrapper.appendChild(createResultsHeader());
  wrapper.appendChild(createScoreCard());
  wrapper.appendChild(createStatsGrid());
  wrapper.appendChild(createWeaknessAnalysis());
  wrapper.appendChild(createRecommendationsCard());
  wrapper.appendChild(createActionButtons());

  return wrapper;
}

/**
 * Header با ایموجی و درصد (با انیمیشن شمارش)
 */
function createResultsHeader() {
  const percentage = quizState.analysis.percentage;
  const level = getPerformanceLevel(percentage);

  const header = document.createElement('div');
  header.className = 'text-center py-8 space-y-3 stagger-item';
  header.innerHTML = `
    <div class="text-8xl mb-4 animate-bounce">${level.icon}</div>
    <h1 class="text-4xl font-black text-${level.color}-400">${level.title}</h1>
    <p class="text-slate-400 text-lg">${level.message}</p>
    <div class="space-y-2">
  <div id="percentage-display" class="text-8xl font-black bg-gradient-to-r from-${level.color}-400 to-primary-400 bg-clip-text text-transparent leading-none" data-target="${percentage}">
    0٪
  </div>
  <div class="flex items-center justify-center gap-2">
    <div class="h-px w-8 bg-slate-600"></div>
    <span class="text-sm text-slate-400 font-medium">نمره نهایی شما</span>
    <div class="h-px w-8 bg-slate-600"></div>
  </div>
</div>
  `;

  // انیمیشن شمارش درصد
  setTimeout(() => {
    animatePercentage(percentage);
  }, 300);

  return header;
}

/**
 * انیمیشن شمارش درصد از ۰ تا مقدار هدف
 */
function animatePercentage(target) {
  const display = document.getElementById('percentage-display');
  if (!display) return;

  const duration = 1500; // 1.5 seconds
  const steps = 60;
  const increment = target / steps;
  const stepDuration = duration / steps;
  
  let current = 0;
  let step = 0;

  const timer = setInterval(() => {
    step++;
    current = Math.min(Math.round(increment * step), target);
    display.textContent = `${current}٪`;

    if (step >= steps) {
      clearInterval(timer);
      display.textContent = `${target}٪`;
    }
  }, stepDuration);
}

/**
 * Score Card با آمار تفصیلی
 */
function createScoreCard() {
  const a = quizState.analysis;
  const timeMinutes = Math.floor(a.timeSpent / 60);
  const timeSeconds = a.timeSpent % 60;

  const card = document.createElement('div');
  card.className = 'bg-slate-800 border border-slate-700 rounded-xl p-6 stagger-item';
  card.innerHTML = `
    <div class="flex items-center gap-2 mb-4">
      <span class="text-2xl">📊</span>
      <h3 class="text-lg font-bold text-slate-100">آمار تفصیلی</h3>
    </div>
    
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="text-center p-4 bg-green-500/10 rounded-lg border border-green-500/20 card-interactive">
        <div class="text-3xl mb-1">✅</div>
        <div class="text-2xl font-bold text-green-400">${a.correct}</div>
        <div class="text-xs text-slate-400 mt-1">صحیح</div>
      </div>
      <div class="text-center p-4 bg-red-500/10 rounded-lg border border-red-500/20 card-interactive">
        <div class="text-3xl mb-1">❌</div>
        <div class="text-2xl font-bold text-red-400">${a.wrong}</div>
        <div class="text-xs text-slate-400 mt-1">غلط</div>
      </div>
      <div class="text-center p-4 bg-slate-500/10 rounded-lg border border-slate-500/20 card-interactive">
        <div class="text-3xl mb-1">⭕</div>
        <div class="text-2xl font-bold text-slate-400">${a.unanswered}</div>
        <div class="text-xs text-slate-400 mt-1">بدون پاسخ</div>
      </div>
      <div class="text-center p-4 bg-accent-500/10 rounded-lg border border-accent-500/20 card-interactive">
        <div class="text-3xl mb-1">⏱️</div>
        <div class="text-2xl font-bold text-accent-400">${timeMinutes}:${String(timeSeconds).padStart(2, '0')}</div>
        <div class="text-xs text-slate-400 mt-1">زمان صرف شده</div>
      </div>
    </div>
    
    ${a.timeExpired ? `
      <div class="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-center">
        <p class="text-sm text-red-300">
          ⏰ زمان آزمون به پایان رسید
        </p>
      </div>
    ` : ''}
  `;
  return card;
}

/**
 * Stats Grid با عملکرد بر اساس نوع سوال
 */
function createStatsGrid() {
  const card = document.createElement('div');
  card.className = 'bg-slate-800 border border-slate-700 rounded-xl p-6 stagger-item';

  // محاسبه آمار بر اساس نوع سوال
  const statsByType = calculateStatsByType();

  card.innerHTML = `
    <div class="flex items-center gap-2 mb-4">
      <span class="text-2xl">📈</span>
      <h3 class="text-lg font-bold text-slate-100">عملکرد بر اساس نوع سوال</h3>
    </div>
    
    <div class="space-y-3">
      ${statsByType.map(stat => createStatRow(stat)).join('')}
    </div>
  `;

  return card;
}

/**
 * محاسبه آمار بر اساس نوع سوال
 */
function calculateStatsByType() {
  const typeStats = {};
  
  quizState.quiz.questions.forEach((q, idx) => {
    if (!typeStats[q.type]) {
      typeStats[q.type] = { total: 0, correct: 0, wrong: 0, unanswered: 0 };
    }
    
    typeStats[q.type].total++;
    
    const answer = quizState.answers[idx];
    if (answer === undefined) {
      typeStats[q.type].unanswered++;
    } else {
      const isCorrect = checkAnswer(q, answer);
      if (isCorrect) {
        typeStats[q.type].correct++;
      } else {
        typeStats[q.type].wrong++;
      }
    }
  });

  return Object.entries(typeStats).map(([type, stats]) => ({
    type,
    ...stats,
    percentage: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0
  }));
}

/**
 * بررسی صحت پاسخ
 */
function checkAnswer(question, userAnswer) {
  if (question.type === 'mc' || question.type === 'tf') {
    return userAnswer === question.correctIndex;
  } else if (question.type === 'fill') {
    const normalized = String(userAnswer).trim().toLowerCase();
    const acceptable = question.acceptableAnswers || [question.answer];
    return acceptable.some(a => String(a).trim().toLowerCase() === normalized);
  }
  return false;
}

/**
 * ساخت یک ردیف آمار
 */
function createStatRow(stat) {
  const info = QUESTION_TYPE_INFO[stat.type] || { icon: '❓', label: stat.type };
  const colorClass = stat.percentage >= 70 ? 'green' : stat.percentage >= 50 ? 'accent' : 'red';
  
  return `
    <div class="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
      <div class="flex items-center gap-3">
        <span class="text-2xl">${info.icon}</span>
        <div>
          <div class="text-sm font-medium text-slate-200">${info.label}</div>
          <div class="text-xs text-slate-500">${stat.correct}/${stat.total} صحیح</div>
        </div>
      </div>
      <div class="text-left">
        <div class="text-lg font-bold text-${colorClass}-400">${stat.percentage}٪</div>
        <div class="w-24 bg-slate-700 rounded-full h-2 mt-1">
          <div class="bg-${colorClass}-500 h-full rounded-full transition-all duration-1000" 
               style="width: ${stat.percentage}%"></div>
        </div>
      </div>
    </div>
  `;
}

/**
 * تحلیل نقاط ضعف
 */
function createWeaknessAnalysis() {
  const weaknesses = analyzeWeaknesses();
  
  const card = document.createElement('div');
  card.className = 'bg-slate-800 border border-slate-700 rounded-xl p-6 stagger-item';

  if (weaknesses.length === 0) {
    card.innerHTML = `
      <div class="flex items-center gap-2 mb-4">
        <span class="text-2xl">🎯</span>
        <h3 class="text-lg font-bold text-slate-100">تحلیل نقاط ضعف</h3>
      </div>
      <div class="text-center py-8 bg-green-500/10 border border-green-500/30 rounded-lg">
        <div class="text-5xl mb-3">🎉</div>
        <p class="text-green-300 text-lg font-medium">عالی! هیچ نقطه ضعف قابل توجهی یافت نشد</p>
        <p class="text-slate-400 text-sm mt-2">شما در همه مفاهیم عملکرد خوبی داشتید</p>
      </div>
    `;
    return card;
  }

  card.innerHTML = `
    <div class="flex items-center gap-2 mb-4">
      <span class="text-2xl">🎯</span>
      <h3 class="text-lg font-bold text-slate-100">مفاهیم نیازمند مرور</h3>
    </div>
    
    <div class="space-y-3">
      ${weaknesses.map((weakness, idx) => createWeaknessCard(weakness, idx)).join('')}
    </div>
  `;

  return card;
}

/**
 * تحلیل مفاهیم ضعیف
 */
function analyzeWeaknesses() {
  const conceptStats = {};
  
  quizState.quiz.questions.forEach((q, idx) => {
    const concept = q.concept || 'عمومی';
    
    if (!conceptStats[concept]) {
      conceptStats[concept] = { total: 0, correct: 0, wrong: 0, questions: [] };
    }
    
    conceptStats[concept].total++;
    
    const answer = quizState.answers[idx];
    const isCorrect = answer !== undefined && checkAnswer(q, answer);
    
    if (isCorrect) {
      conceptStats[concept].correct++;
    } else {
      conceptStats[concept].wrong++;
      conceptStats[concept].questions.push({
        question: q.question,
        userAnswer: answer,
        correctAnswer: q.type === 'mc' || q.type === 'tf' 
          ? q.options?.[q.correctIndex] 
          : q.answer
      });
    }
  });

  // فیلتر مفاهیم با عملکرد ضعیف (کمتر از ۶۰٪)
  return Object.entries(conceptStats)
    .map(([concept, stats]) => ({
      concept,
      ...stats,
      percentage: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0
    }))
    .filter(stat => stat.percentage < 60 && stat.total >= 1)
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, 5); // حداکثر ۵ مفهوم ضعیف
}

/**
 * ساخت کارت نقطه ضعف
 */
function createWeaknessCard(weakness, idx) {
  return `
    <div class="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
      <div class="flex items-start justify-between mb-3">
        <div class="flex-1">
          <h4 class="text-sm font-bold text-red-300 mb-1">${escapeHtml(weakness.concept)}</h4>
          <div class="flex items-center gap-3 text-xs text-slate-400">
            <span>✅ ${weakness.correct} صحیح</span>
            <span>❌ ${weakness.wrong} غلط</span>
            <span class="text-red-400 font-bold">${weakness.percentage}٪ موفقیت</span>
          </div>
        </div>
      </div>
      
      ${weakness.questions.length > 0 ? `
        <details class="mt-3">
          <summary class="cursor-pointer text-xs text-slate-400 hover:text-slate-300 transition-colors">
            مشاهده سوالات اشتباه (${weakness.questions.length})
          </summary>
          <div class="mt-3 space-y-2">
            ${weakness.questions.slice(0, 3).map((q, i) => `
              <div class="bg-slate-900/50 rounded p-3 text-xs">
                <div class="text-slate-300 mb-2">${escapeHtml(q.question)}</div>
                <div class="flex items-center gap-2 text-xs">
                  <span class="text-red-400">❌ پاسخ شما: ${escapeHtml(String(q.userAnswer || 'بدون پاسخ'))}</span>
                </div>
                <div class="flex items-center gap-2 text-xs mt-1">
                  <span class="text-green-400">✅ پاسخ صحیح: ${escapeHtml(String(q.correctAnswer))}</span>
                </div>
              </div>
            `).join('')}
            ${weakness.questions.length > 3 ? `
              <div class="text-xs text-slate-500 text-center mt-2">
                و ${weakness.questions.length - 3} سوال دیگر...
              </div>
            ` : ''}
          </div>
        </details>
      ` : ''}
    </div>
  `;
}

/**
 * کارت پیشنهادات
 */
function createRecommendationsCard() {
  const recommendations = generateRecommendations();
  
  const card = document.createElement('div');
  card.className = 'bg-gradient-to-l from-primary-500/10 to-accent-500/10 border border-primary-500/30 rounded-xl p-6 stagger-item';

  card.innerHTML = `
    <div class="flex items-center gap-2 mb-4">
      <span class="text-2xl">💡</span>
      <h3 class="text-lg font-bold text-slate-100">پیشنهادات برای بهبود</h3>
    </div>
    
    <div class="space-y-3">
      ${recommendations.map(rec => `
        <div class="flex items-start gap-3 p-3 bg-slate-800/50 rounded-lg">
          <span class="text-xl flex-shrink-0">${rec.icon}</span>
          <p class="text-sm text-slate-200 leading-relaxed">${escapeHtml(rec.message)}</p>
        </div>
      `).join('')}
    </div>
  `;

  return card;
}

/**
 * تولید پیشنهادات هوشمند بر اساس نتایج
 */
function generateRecommendations() {
  const recommendations = [];
  const a = quizState.analysis;
  const weaknesses = analyzeWeaknesses();

  // پیشنهاد بر اساس درصد کلی
  if (a.percentage >= 90) {
    recommendations.push({
      icon: '🏆',
      message: 'عملکرد فوق‌العاده‌ای داشتید! برای حفظ این سطح، مرور منظم را ادامه دهید.'
    });
  } else if (a.percentage >= 70) {
    recommendations.push({
      icon: '📚',
      message: 'عملکرد خوبی داشتید. با مرور مفاهیم ضعیف، می‌توانید به سطح عالی برسید.'
    });
  } else if (a.percentage >= 50) {
    recommendations.push({
      icon: '💪',
      message: 'نیاز به تمرین بیشتر دارید. پیشنهاد می‌کنیم یادداشت‌ها را دوباره مطالعه کنید.'
    });
  } else {
    recommendations.push({
      icon: '📖',
      message: 'پیشنهاد می‌کنیم قبل از آزمون بعدی، محتوای آموزشی را کاملاً مرور کنید.'
    });
  }

  // پیشنهاد بر اساس نقاط ضعف
  if (weaknesses.length > 0) {
    recommendations.push({
      icon: '🎯',
      message: `روی مفاهیم "${weaknesses.slice(0, 2).map(w => w.concept).join('" و "')}" تمرکز بیشتری داشته باشید.`
    });
  }

  // پیشنهاد بر اساس سوالات بدون پاسخ
  if (a.unanswered > 0) {
    const percentage = Math.round((a.unanswered / a.totalQuestions) * 100);
    if (percentage > 20) {
      recommendations.push({
        icon: '⏱️',
        message: `${a.unanswered} سوال (${percentage}٪) بدون پاسخ ماند. سعی کنید زمان‌بندی بهتری داشته باشید.`
      });
    }
  }

  // پیشنهاد استفاده از فلش‌کارت
  if (a.percentage < 80) {
    recommendations.push({
      icon: '🃏',
      message: 'استفاده از سیستم فلش‌کارت با الگوریتم SRS می‌تواند به تثبیت یادگیری کمک کند.'
    });
  }

  return recommendations;
}

/**
 * دکمه‌های اقدام
 */
function createActionButtons() {
  const actions = document.createElement('div');
  actions.className = 'grid grid-cols-1 md:grid-cols-3 gap-3 stagger-item';

  actions.innerHTML = `
    <button id="retry-btn" class="btn-interactive bg-primary-600 hover:bg-primary-700 text-white py-4 rounded-xl font-bold transition-all transform hover:scale-[1.02]">
      <div class="flex items-center justify-center gap-2">
        <span class="text-xl">🔄</span>
        <span>آزمون جدید</span>
      </div>
    </button>
    <button id="flashcard-btn" class="btn-interactive bg-accent-500 hover:bg-accent-600 text-white py-4 rounded-xl font-bold transition-all transform hover:scale-[1.02]">
      <div class="flex items-center justify-center gap-2">
        <span class="text-xl">🃏</span>
        <span>مرور با فلش‌کارت</span>
      </div>
    </button>
    <button id="dashboard-btn" class="btn-interactive bg-slate-700 hover:bg-slate-600 text-white py-4 rounded-xl font-bold transition-all transform hover:scale-[1.02]">
      <div class="flex items-center justify-center gap-2">
        <span class="text-xl">🏠</span>
        <span>داشبورد</span>
      </div>
    </button>
  `;

  setTimeout(() => {
    document.getElementById('retry-btn')?.addEventListener('click', () => {
      logger.info('Starting new quiz');
      quizState.phase = 'setup';
      quizState.quiz = null;
      quizState.answers = {};
      quizState.analysis = null;
      quizState.selectedNoteIds = [];
      changePhase('setup');
    });
    
    document.getElementById('flashcard-btn')?.addEventListener('click', () => {
      logger.info('Navigating to flashcards');
      router.navigate('flashcards');
    });
    
    document.getElementById('dashboard-btn')?.addEventListener('click', () => {
      logger.info('Navigating to dashboard');
      router.navigate('dashboard');
    });
  }, 0);

  return actions;
}