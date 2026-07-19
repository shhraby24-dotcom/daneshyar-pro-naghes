/**
 * کامپوننت Progress Bar برای آزمون
 */

export function QuizProgressBar({ current, total, className = '' }) {
  const progress = total > 0 ? (current / total) * 100 : 0;
  
  const wrapper = document.createElement('div');
  wrapper.className = `w-full bg-slate-900 rounded-full h-2 overflow-hidden ${className}`;
  wrapper.innerHTML = `
    <div class="bg-gradient-to-r from-primary-500 to-accent-500 h-full rounded-full transition-all duration-500" 
         style="width: ${progress}%"></div>
  `;
  
  return wrapper;
}

export default QuizProgressBar;