/**
 * کامپوننت ناوبری سوالات
 */

export function QuestionNavigator({ questions, answers, currentIndex, onNavigate }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'bg-slate-800 border border-slate-700 rounded-xl p-4';
  
  wrapper.innerHTML = `
    <div class="flex items-center gap-2 mb-3">
      <span class="text-lg">🧭</span>
      <span class="text-sm font-bold text-slate-100">ناوبری سوالات</span>
    </div>
    <div class="flex flex-wrap gap-2"></div>
    <div class="flex items-center gap-4 mt-4 pt-3 border-t border-slate-700 text-xs text-slate-400">
      <div class="flex items-center gap-1">
        <div class="w-3 h-3 rounded bg-primary-500"></div>
        <span>پاسخ داده شده</span>
      </div>
      <div class="flex items-center gap-1">
        <div class="w-3 h-3 rounded bg-slate-700"></div>
        <span>بدون پاسخ</span>
      </div>
      <div class="flex items-center gap-1">
        <div class="w-3 h-3 rounded ring-2 ring-accent-500"></div>
        <span>فعلی</span>
      </div>
    </div>
  `;

  const buttonsContainer = wrapper.querySelector('.flex.flex-wrap');
  
  questions.forEach((_, idx) => {
    const isAnswered = answers[idx] !== undefined;
    const isCurrent = idx === currentIndex;
    
    const btn = document.createElement('button');
    btn.className = `w-9 h-9 rounded text-sm font-bold transition-all ${
      isCurrent ? 'ring-2 ring-accent-500' : ''
    } ${isAnswered ? 'bg-primary-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`;
    btn.textContent = idx + 1;
    
    btn.addEventListener('click', () => {
      if (onNavigate && typeof onNavigate === 'function') {
        onNavigate(idx);
      }
    });
    
    buttonsContainer.appendChild(btn);
  });

  return wrapper;
}

export default QuestionNavigator;