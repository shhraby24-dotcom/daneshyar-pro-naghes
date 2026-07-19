/**
 * کامپوننت تنظیمات آزمون
 */

import { QUESTION_TYPE_INFO } from '../utils/constants.js';
import toast from '../../../components/Toast.js';

export function QuizSettings({ settings, onUpdate }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'bg-slate-800 border border-slate-700 rounded-xl p-5';
  
  wrapper.innerHTML = `
    <div class="flex items-center gap-2 mb-4">
      <span class="text-2xl">⚙️</span>
      <h3 class="font-bold text-slate-100">تنظیمات آزمون</h3>
    </div>
    
    <div class="space-y-4">
      <div>
        <label class="text-sm text-slate-300 mb-2 flex justify-between">
          <span>📊 تعداد سوالات</span>
          <span class="text-primary-400 font-bold" id="quiz-count-label">${settings.count}</span>
        </label>
        <input type="range" id="quiz-count-range" min="3" max="30" step="1" value="${settings.count}" class="w-full accent-primary-500">
      </div>
      
      <div>
        <label class="text-sm text-slate-300 mb-2 flex justify-between">
          <span>⏱️ زمان آزمون (دقیقه)</span>
          <span class="text-accent-400 font-bold" id="quiz-time-label">${settings.timeLimit === 0 ? 'بدون محدودیت' : settings.timeLimit}</span>
        </label>
        <input type="range" id="quiz-time-range" min="0" max="60" step="5" value="${settings.timeLimit}" class="w-full accent-accent-500">
      </div>
      
      <div>
        <label class="text-sm text-slate-300 mb-2 block">🎯 انواع سوالات</label>
        <div class="grid grid-cols-3 gap-2" id="question-types-grid">
          ${Object.entries(QUESTION_TYPE_INFO).map(([type, info]) => {
            const isChecked = settings.types.includes(type);
            return `
              <button data-type="${type}" class="type-btn ${isChecked ? `bg-${info.color}-500/20 border-${info.color}-500` : 'bg-slate-900/50 border-slate-700'} border p-3 rounded-lg text-center transition-all">
                <div class="text-2xl mb-1">${info.icon}</div>
                <div class="text-xs font-medium">${info.label}</div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
      
      <div class="space-y-2 pt-2 border-t border-slate-700">
        <label class="flex items-center gap-3 cursor-pointer p-2 hover:bg-slate-900/50 rounded-lg transition-colors">
          <input type="checkbox" id="negative-marking" ${settings.negativeMarking ? 'checked' : ''} class="w-4 h-4 accent-primary-500">
          <div class="flex-1">
            <div class="text-sm text-slate-200">نمره منفی</div>
            <div class="text-xs text-slate-500">هر ۳ پاسخ غلط = ۱ صحیح کسر می‌شود</div>
          </div>
        </label>
        <label class="flex items-center gap-3 cursor-pointer p-2 hover:bg-slate-900/50 rounded-lg transition-colors">
          <input type="checkbox" id="for-exam" ${settings.forExam ? 'checked' : ''} class="w-4 h-4 accent-primary-500">
          <div class="flex-1">
            <div class="text-sm text-slate-200">🎓 حالت کنکوری</div>
            <div class="text-xs text-slate-500">سوالات سخت‌تر و تحلیل عمیق‌تر</div>
          </div>
        </label>
      </div>
    </div>
  `;

  setTimeout(() => {
    // Count range
    const countRange = document.getElementById('quiz-count-range');
    const countLabel = document.getElementById('quiz-count-label');
    if (countRange && countLabel) {
      countRange.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        countLabel.textContent = value;
        if (onUpdate) onUpdate({ ...settings, count: value });
      });
    }

    // Time range
    const timeRange = document.getElementById('quiz-time-range');
    const timeLabel = document.getElementById('quiz-time-label');
    if (timeRange && timeLabel) {
      timeRange.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        timeLabel.textContent = value === 0 ? 'بدون محدودیت' : value;
        if (onUpdate) onUpdate({ ...settings, timeLimit: value });
      });
    }

    // Type buttons
    document.querySelectorAll('.type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        const idx = settings.types.indexOf(type);
        let newTypes;
        
        if (idx > -1) {
          if (settings.types.length === 1) {
            toast.warning('حداقل یک نوع سوال باید انتخاب شود');
            return;
          }
          newTypes = settings.types.filter(t => t !== type);
        } else {
          newTypes = [...settings.types, type];
        }
        
        if (onUpdate) onUpdate({ ...settings, types: newTypes });
      });
    });

    // Checkboxes
    document.getElementById('negative-marking')?.addEventListener('change', (e) => {
      if (onUpdate) onUpdate({ ...settings, negativeMarking: e.target.checked });
    });
    
    document.getElementById('for-exam')?.addEventListener('change', (e) => {
      if (onUpdate) onUpdate({ ...settings, forExam: e.target.checked });
    });
  }, 0);

  return wrapper;
}

export default QuizSettings;