/**
 * دانش‌یار پرو - فاز تنظیمات آزمون
 * 
 * این فاز شامل:
 * - Header با آمار تاریخی
 * - انتخاب یادداشت‌ها (با NoteSelector component)
 * - تنظیمات آزمون (با QuizSettings component)
 * - دکمه شروع آزمون
 * 
 * @module ui/views/quiz/phases/SetupPhase
 */

import { quizState, changePhase } from '../../QuizView.js';
import state from '../../../../core/State.js';
import quizGenerator from '../../../../services/QuizGenerator.js';
import toast from '../../../components/Toast.js';
import modal from '../../../components/Modal.js';
import LoggerModule from '../../../../core/Logger.js';

// Import کامپوننت‌ها
import { NoteSelector } from '../components/NoteSelector.js';
import { QuizSettings } from '../components/QuizSettings.js';

// Import helpers
import { validateNotesContent } from '../utils/quizHelpers.js';

const logger = LoggerModule.getInstance().module('SetupPhase');

/**
 * ساخت فاز تنظیمات (Main Entry Point)
 */
export default function SetupPhase() {
  logger.info('Rendering Setup Phase');
  
  const wrapper = document.createElement('div');
  wrapper.className = 'space-y-6 fade-in';

  // ساخت هر بخش با انیمیشن stagger
  wrapper.appendChild(createHeader());
  wrapper.appendChild(createNoteSelectorComponent());
  wrapper.appendChild(createQuizSettingsComponent());
  wrapper.appendChild(createStartButton());

  return wrapper;
}

/**
 * Header فاز تنظیمات با آمار تاریخی
 */
function createHeader() {
  const history = state.get('quizHistory') || [];
  const totalQuizzes = history.length;
  const avgScore = totalQuizzes > 0 
    ? Math.round(history.reduce((sum, q) => sum + (q.percentage || 0), 0) / totalQuizzes)
    : 0;

  const header = document.createElement('div');
  header.className = 'text-center space-y-2 stagger-item';
  header.innerHTML = `
    <div class="inline-block">
      <span class="text-7xl">📝</span>
    </div>
    <h1 class="text-4xl font-black bg-gradient-to-r from-primary-400 via-accent-400 to-primary-400 bg-clip-text text-transparent">
      آزمون‌ساز هوشمند
    </h1>
    <p class="text-slate-400 max-w-2xl mx-auto">
      از یادداشت‌های خود آزمون بسازید و دانش خود را بسنجید
    </p>
    
    ${totalQuizzes > 0 ? `
      <div class="flex items-center justify-center gap-4 mt-4 flex-wrap">
        <div class="bg-primary-500/10 border border-primary-500/30 px-4 py-2 rounded-lg">
          <span class="text-xs text-slate-400">کل آزمون‌ها:</span>
          <span class="text-primary-400 font-bold mr-2">${totalQuizzes}</span>
        </div>
        <div class="bg-accent-500/10 border border-accent-500/30 px-4 py-2 rounded-lg">
          <span class="text-xs text-slate-400">میانگین نمره:</span>
          <span class="text-accent-400 font-bold mr-2">${avgScore}٪</span>
        </div>
      </div>
    ` : `
      <div class="mt-4 inline-block bg-slate-800/50 border border-slate-700 px-4 py-2 rounded-lg">
        <span class="text-xs text-slate-400">اولین آزمون خود را بسازید! 🚀</span>
      </div>
    `}
  `;
  return header;
}

/**
 * ایجاد NoteSelector با استفاده از کامپوننت
 */
function createNoteSelectorComponent() {
  const notes = state.get('notes') || [];
  
  return NoteSelector({
    notes,
    selectedIds: quizState.selectedNoteIds,
    onToggle: (noteId) => {
      logger.debug('Toggling note selection', { noteId });
      
      const index = quizState.selectedNoteIds.indexOf(noteId);
      if (index > -1) {
        quizState.selectedNoteIds.splice(index, 1);
      } else {
        quizState.selectedNoteIds.push(noteId);
      }
      
      // Re-render بدون انیمیشن (چون فقط state عوض شده)
      changePhase('setup', { animate: false });
    },
    onSelectAll: () => {
      const allNotes = state.get('notes') || [];
      logger.debug('Select all notes triggered', { 
        currentCount: quizState.selectedNoteIds.length,
        totalCount: allNotes.length 
      });
      
      if (quizState.selectedNoteIds.length === allNotes.length) {
        quizState.selectedNoteIds = [];
      } else {
        quizState.selectedNoteIds = allNotes.map(n => n.id);
      }
      
      changePhase('setup', { animate: false });
    }
  });
}

/**
 * ایجاد QuizSettings با استفاده از کامپوننت
 */
function createQuizSettingsComponent() {
  return QuizSettings({
    settings: quizState.settings,
    onUpdate: (newSettings) => {
      logger.debug('Settings updated', { newSettings });
      
      // Update state
      Object.assign(quizState.settings, newSettings);
      
      // Re-render بدون انیمیشن
      changePhase('setup', { animate: false });
    }
  });
}

/**
 * دکمه شروع آزمون با انیمیشن تعاملی
 */
function createStartButton() {
  const btn = document.createElement('button');
  btn.className = 'btn-interactive w-full bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 text-white py-4 rounded-xl font-bold text-lg shadow-xl transition-all transform hover:scale-[1.02] stagger-item';
  btn.innerHTML = `
    <div class="flex items-center justify-center gap-3">
      <span class="text-2xl">🚀</span>
      <span>شروع آزمون</span>
    </div>
  `;
  
  btn.addEventListener('click', handleStartQuiz);
  
  return btn;
}

/**
 * مدیریت شروع آزمون با Validation کامل
 */
async function handleStartQuiz() {
  logger.info('Starting quiz generation process');
  
  // ============================================
  // Validation 1: حداقل یک یادداشت انتخاب شده باشد
  // ============================================
  if (quizState.selectedNoteIds.length === 0) {
    toast.warning('لطفاً حداقل یک یادداشت انتخاب کنید');
    logger.warn('No notes selected');
    return;
  }

  // ============================================
  // Validation 2: محتوای کافی برای ساخت آزمون
  // ============================================
  const notes = state.get('notes').filter(n => 
    quizState.selectedNoteIds.includes(n.id)
  );
  
  const validation = validateNotesContent(notes);

  if (!validation.sufficient) {
    toast.warning(validation.error);
    logger.warn('Insufficient content', { 
      totalWords: validation.totalWords,
      required: validation.required 
    });
    return;
  }

  // ============================================
  // نمایش Loading Modal
  // ============================================
  const closeLoading = modal.loading('در حال ساخت آزمون هوشمند...');

  try {
    // ترکیب محتوای یادداشت‌ها
    const combinedText = notes.map(n => 
      `# ${n.title || 'بدون عنوان'}\n\n${n.content}`
    ).join('\n\n---\n\n');

    logger.info('Generating quiz', {
      noteCount: notes.length,
      totalWords: validation.totalWords,
      settings: quizState.settings
    });

    // ============================================
    // تولید آزمون با QuizGenerator
    // ============================================
    const quizData = quizGenerator.generate(combinedText, {
      count: quizState.settings.count,
      types: quizState.settings.types,
      forExam: quizState.settings.forExam
    });

    // ============================================
    // Validation 3: آزمون با موفقیت تولید شده باشد
    // ============================================
    if (!quizData.questions || quizData.questions.length === 0) {
      throw new Error(
        'نتوانستیم از این متن سوال بسازیم. لطفاً یادداشت‌های بیشتری با محتوای آموزشی اضافه کنید.'
      );
    }

    // ============================================
    // ذخیره در state
    // ============================================
    quizState.quiz = {
      id: Date.now().toString(36),
      title: `آزمون ${new Date().toLocaleDateString('fa-IR')}`,
      questions: quizData.questions,
      createdAt: new Date().toISOString(),
      settings: { ...quizState.settings },
      sourceNotes: quizState.selectedNoteIds
    };
    
    quizState.answers = {};
    quizState.currentQuestion = 0;
    quizState.timeLeft = quizState.settings.timeLimit * 60;
    quizState.startTime = Date.now();
    quizState.analysis = null;

    closeLoading();

    logger.info('Quiz generated successfully', {
      questionCount: quizData.questions.length,
      types: [...new Set(quizData.questions.map(q => q.type))]
    });

    // ============================================
    // رفتن به فاز آزمون
    // ============================================
    changePhase('quiz');

    toast.success(
      `${quizData.questions.length} سوال آماده شد`,
      '🎉 آزمون شروع شد'
    );
  } catch (error) {
    closeLoading();
    logger.error('Failed to generate quiz', error);
    toast.error('خطا در ساخت آزمون: ' + error.message);
  }
}