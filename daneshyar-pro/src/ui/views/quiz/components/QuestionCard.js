/**
 * کامپوننت کارت سوال
 */

import { QUESTION_TYPE_INFO, PERSIAN_LETTERS } from '../utils/constants.js';
import { escapeHtml, renderDifficultyStars } from '../utils/quizHelpers.js';

export function QuestionCard({ question, questionIndex, totalQuestions, currentAnswer, onAnswer }) {
  const typeInfo = QUESTION_TYPE_INFO[question.type] || QUESTION_TYPE_INFO.mc;
  
  const card = document.createElement('div');
  card.className = 'bg-slate-800 border border-slate-700 rounded-xl overflow-hidden';
  
  card.innerHTML = `
    <div class="p-4 border-b border-slate-700 bg-gradient-to-l from-${typeInfo.color}-500/10 to-transparent flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="text-xl">${typeInfo.icon}</span>
        <span class="text-sm font-bold text-slate-100">سوال ${questionIndex + 1} از ${totalQuestions}</span>
        <span class="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded">${typeInfo.label}</span>
      </div>
      <div class="flex items-center gap-1">
        ${renderDifficultyStars(question.difficulty || 2)}
      </div>
    </div>
    
    <div class="p-6">
      <div class="text-slate-100 leading-relaxed mb-6 text-base">
        ${escapeHtml(question.question)}
      </div>
      
      <div id="answer-area" class="space-y-3">
        ${renderAnswerInput(question, currentAnswer, onAnswer)}
      </div>
    </div>
  `;

  return card;
}

function renderAnswerInput(question, currentAnswer, onAnswer) {
  if (question.type === 'mc' || question.type === 'tf') {
    const options = question.options || [];
    return options.map((opt, idx) => {
      const isSelected = currentAnswer === idx;
      return `
        <button data-option="${idx}" class="quiz-option w-full ${isSelected ? 'bg-primary-500/20 border-primary-500 ring-2 ring-primary-500/50' : 'bg-slate-900/50 border-slate-700 hover:bg-slate-900'} border p-4 rounded-lg text-right transition-all">
          <div class="flex items-center gap-3">
            <div class="flex-shrink-0 w-8 h-8 rounded-full ${isSelected ? 'bg-primary-500 text-white' : 'bg-slate-700 text-slate-300'} flex items-center justify-center text-sm font-bold">
              ${PERSIAN_LETTERS[idx]}
            </div>
            <span class="flex-1 text-sm">${escapeHtml(opt)}</span>
          </div>
        </button>
      `;
    }).join('');
  } else if (question.type === 'fill') {
    return `
      <input type="text" 
             id="fill-answer-input"
             class="input w-full text-lg"
             placeholder="پاسخ خود را بنویسید..."
             value="${currentAnswer ? escapeHtml(currentAnswer) : ''}"
             autocomplete="off">
      <p class="text-xs text-slate-500 mt-2">
        💡 پاسخ را به صورت ساده بنویسید. اعراب‌گذاری لازم نیست.
      </p>
    `;
  }
  return '<p class="text-slate-400">نوع سوال پشتیبانی نمی‌شود</p>';
}

export function bindQuestionCardEvents({ question, currentAnswer, onAnswer }) {
  setTimeout(() => {
    if (question.type === 'mc' || question.type === 'tf') {
      document.querySelectorAll('.quiz-option').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.dataset.option);
          if (onAnswer && typeof onAnswer === 'function') {
            onAnswer(idx);
          }
        });
      });
    } else if (question.type === 'fill') {
      const input = document.getElementById('fill-answer-input');
      if (input) {
        input.addEventListener('input', () => {
          const val = input.value.trim();
          if (val) {
            if (onAnswer && typeof onAnswer === 'function') {
              onAnswer(val);
            }
          } else {
            if (onAnswer && typeof onAnswer === 'function') {
              onAnswer(null);
            }
          }
        });
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            // Trigger next question (handled by parent)
            const event = new CustomEvent('quiz:nextQuestion');
            document.dispatchEvent(event);
          }
        });
        setTimeout(() => input.focus(), 100);
      }
    }
  }, 0);
}

export default QuestionCard;