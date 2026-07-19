/**
 * کامپوننت انتخاب یادداشت‌ها
 */

import { escapeHtml } from '../utils/quizHelpers.js';

export function NoteSelector({ notes, selectedIds, onToggle, onSelectAll }) {
  const wrapper = document.createElement('div');
  wrapper.className = 'bg-slate-800 border border-slate-700 rounded-xl p-5';
  
  wrapper.innerHTML = `
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-2">
        <span class="text-2xl">📚</span>
        <h3 class="font-bold text-slate-100">انتخاب یادداشت‌ها</h3>
      </div>
      <button id="select-all-notes" class="text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 px-3 py-1.5 rounded-lg transition-colors">
        ${selectedIds.length === notes.length ? 'لغو انتخاب همه' : 'انتخاب همه'}
      </button>
    </div>
  `;

  if (notes.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'text-center py-12';
    empty.innerHTML = `
      <div class="text-5xl mb-3 opacity-50">📝</div>
      <p class="text-slate-400 mb-4">هنوز یادداشتی ندارید!</p>
    `;
    wrapper.appendChild(empty);
    return wrapper;
  }

  const grid = document.createElement('div');
  grid.className = 'grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto no-scrollbar';

  notes.forEach(note => {
    const isSelected = selectedIds.includes(note.id);
    const card = document.createElement('button');
    card.className = `note-select-btn stagger-item card-interactive p-3 rounded-lg border text-right transition-all ${
      isSelected 
        ? 'bg-primary-500/20 border-primary-500 ring-2 ring-primary-500/50' 
        : 'bg-slate-900/50 border-slate-700 hover:bg-slate-900 hover:border-slate-600'
    }`;
    card.dataset.noteId = note.id;
    
    const preview = note.content 
      ? note.content.substring(0, 60) + (note.content.length > 60 ? '...' : '')
      : 'بدون محتوا';

    card.innerHTML = `
      <div class="flex items-start gap-2">
        <div class="flex-shrink-0 w-5 h-5 rounded border-2 ${
          isSelected ? 'bg-primary-500 border-primary-500' : 'border-slate-600'
        } flex items-center justify-center">
          ${isSelected ? '<span class="text-white text-xs">✓</span>' : ''}
        </div>
        <div class="flex-1 min-w-0">
          <div class="font-medium text-slate-100 truncate">${escapeHtml(note.title || 'بدون عنوان')}</div>
          <div class="text-xs text-slate-500 mt-1 line-clamp-2">${escapeHtml(preview)}</div>
          <div class="flex items-center gap-2 mt-2 text-xs text-slate-500">
            <span class="bg-primary-500/20 text-primary-300 px-2 py-0.5 rounded">${note.category || 'سایر'}</span>
            <span>${note.wordCount || 0} کلمه</span>
          </div>
        </div>
      </div>
    `;

    card.addEventListener('click', () => {
      if (onToggle && typeof onToggle === 'function') {
        onToggle(note.id);
      }
    });
    
    grid.appendChild(card);
  });

  wrapper.appendChild(grid);

  const counter = document.createElement('div');
  counter.className = 'mt-3 text-xs text-slate-400';
  counter.textContent = `${selectedIds.length} یادداشت انتخاب شده`;
  wrapper.appendChild(counter);

  setTimeout(() => {
    document.getElementById('select-all-notes')?.addEventListener('click', () => {
      if (onSelectAll && typeof onSelectAll === 'function') {
        onSelectAll();
      }
    });
  }, 0);

  return wrapper;
}

export default NoteSelector;