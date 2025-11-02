/**
 * Taskify – Your To-Do List (Vanilla JS)
 * Features:
 * - Add, toggle complete, delete tasks
 * - Filters: All / Active / Completed
 * - Persist to localStorage
 * - Light/Dark mode with persistence
 * - Subtle add/delete animations
 *
 * Code style: modular functions + clear comments
 */

(function () {
  'use strict';

  // ---------- Storage keys
  const STORAGE_KEYS = {
    TASKS: 'taskify.tasks',
    FILTER: 'taskify.filter',
    THEME: 'taskify.theme',
  };

  // ---------- State
  /** @type {{id:string, text:string, completed:boolean}[]} */
  let tasks = [];
  /** @type {'all'|'active'|'completed'} */
  let filter = 'all';

  // ---------- DOM refs
  const inputEl = document.getElementById('new-task-input');
  const addBtn = document.getElementById('add-task-btn');
  const listEl = document.getElementById('task-list');
  const emptyEl = document.getElementById('empty-state');
  const filterBtns = /** @type {NodeListOf<HTMLButtonElement>} */ (document.querySelectorAll('.filter-btn'));
  const statsEl = document.getElementById('stats');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');
  const aboutBtn = document.getElementById('about-btn');
  const aboutDialog = /** @type {HTMLDialogElement} */ (document.getElementById('about-dialog'));

  // ---------- Utilities
  const uid = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
  const save = () => localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  const load = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
      tasks = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(tasks)) tasks = [];
    } catch {
      tasks = [];
    }
  };

  const saveFilter = () => localStorage.setItem(STORAGE_KEYS.FILTER, filter);
  const loadFilter = () => {
    const f = localStorage.getItem(STORAGE_KEYS.FILTER);
    if (f === 'all' || f === 'active' || f === 'completed') filter = f;
  };

  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
  };
  const saveTheme = (theme) => localStorage.setItem(STORAGE_KEYS.THEME, theme);
  const loadTheme = () => localStorage.getItem(STORAGE_KEYS.THEME) || preferredTheme();
  const preferredTheme = () => (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

  // ---------- Business logic
  function addTask(text) {
    const t = text.trim();
    if (!t) return;
    const newTask = { id: uid(), text: t, completed: false };
    tasks.unshift(newTask);
    save();
    inputEl.value = '';
    updateAddButtonState();
    // Show in UI
    render();
  }

  function deleteTask(id) {
    // animate exit if element is present in current DOM
    const li = listEl.querySelector(`li[data-id="${CSS.escape(id)}"]`);
    if (li) {
      li.classList.add('exit');
      li.addEventListener('transitionend', () => {
        // After animation completes, update state and re-render
        tasks = tasks.filter((t) => t.id !== id);
        save();
        render();
        updateStats();
      }, { once: true });
      return;
    }
    // Fallback (not visible due to filter)
    tasks = tasks.filter((t) => t.id !== id);
    save();
    render();
    updateStats();
  }

  function toggleCompleted(id, completed) {
    const t = tasks.find((x) => x.id === id);
    if (!t) return;
    t.completed = typeof completed === 'boolean' ? completed : !t.completed;
    save();
    render();
  }

  function setFilter(next) {
    filter = next;
    saveFilter();
    filterBtns.forEach((btn) => {
      const isActive = btn.dataset.filter === filter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
    render();
  }

  // ---------- Rendering
  function getFilteredTasks() {
    if (filter === 'active') return tasks.filter((t) => !t.completed);
    if (filter === 'completed') return tasks.filter((t) => t.completed);
    return tasks;
  }

  function render() {
    const items = getFilteredTasks();
    listEl.innerHTML = '';
    const frag = document.createDocumentFragment();
    // Set drag availability per filter
    listEl.dataset.dragDisabled = filter === 'all' ? 'false' : 'true';

    for (const t of items) {
      const li = document.createElement('li');
      li.className = 'task-item';
      if (t.completed) li.classList.add('completed');
      li.dataset.id = t.id;
      li.setAttribute('draggable', String(filter === 'all'));

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = t.completed;
      checkbox.setAttribute('aria-label', `Mark ${t.text} as ${t.completed ? 'active' : 'completed'}`);

      const span = document.createElement('span');
      span.className = 'text';
      span.textContent = t.text;
  span.title = filter === 'all' ? 'Double-click to edit. Drag to reorder.' : 'Double-click to edit. Reorder is available in All filter.';

      const del = document.createElement('button');
      del.className = 'delete-btn';
      del.title = 'Delete task';
      del.setAttribute('aria-label', `Delete ${t.text}`);
      del.textContent = '🗑️';

      li.append(checkbox, span, del);
      frag.appendChild(li);
    }

    listEl.appendChild(frag);

    // trigger appear animation
    requestAnimationFrame(() => {
      listEl.querySelectorAll('.task-item').forEach((el) => el.classList.add('show'));
    });

    updateStats();
    updateEmptyState();
  }

  function updateStats() {
    const remaining = tasks.filter((t) => !t.completed).length;
    const total = tasks.length;
    statsEl.textContent = `${remaining} item${remaining !== 1 ? 's' : ''} left${total ? ` • ${total} total` : ''}`;
    const completed = total - remaining;
    if (clearCompletedBtn) clearCompletedBtn.disabled = completed === 0;
  }

  function updateAddButtonState() {
    addBtn.disabled = !inputEl.value.trim();
  }

  function updateEmptyState() {
    const visible = getFilteredTasks();
    const titleEl = emptyEl.querySelector('.empty-title');
    const hintEl = emptyEl.querySelector('.empty-hint');
    if (tasks.length === 0) {
      emptyEl.hidden = false;
      if (titleEl) titleEl.textContent = 'No tasks yet';
      if (hintEl) hintEl.textContent = 'Add your first task above. You can drag items to reorder and double‑click to edit.';
    } else if (visible.length === 0) {
      // No visible items for current filter
      emptyEl.hidden = false;
      if (titleEl) titleEl.textContent = 'No tasks match this filter';
      if (hintEl) hintEl.textContent = 'Try a different filter or add new tasks that match it.';
    } else {
      emptyEl.hidden = true;
    }
  }

  // ---------- Event wiring
  function wireEvents() {
    addBtn.addEventListener('click', () => addTask(inputEl.value));
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addTask(inputEl.value);
    });
    inputEl.addEventListener('input', updateAddButtonState);

    // Delegate list interactions
    listEl.addEventListener('change', (e) => {
      const target = e.target;
      if (!(target instanceof HTMLInputElement) || target.type !== 'checkbox') return;
      const li = target.closest('li');
      if (!li) return;
      toggleCompleted(li.dataset.id, target.checked);
    });

    listEl.addEventListener('click', (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.classList.contains('delete-btn')) {
        const li = target.closest('li');
        if (!li) return;
        deleteTask(li.dataset.id);
      }
    });

    // Inline edit on double click
    listEl.addEventListener('dblclick', (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      const li = target.closest('li.task-item');
      if (!li) return;
      const id = li.dataset.id;
      const task = tasks.find((t) => t.id === id);
      if (!task) return;

      // prevent reopening edit
      if (li.classList.contains('editing')) return;
      li.classList.add('editing');

      const textEl = li.querySelector('.text');
      if (!textEl) return;
      const input = document.createElement('input');
      input.className = 'task-edit-input';
      input.value = task.text;
      textEl.replaceWith(input);
      input.focus();
      input.select();

      const commit = () => {
        const v = input.value.trim();
        if (v) {
          task.text = v;
          save();
        }
        exit();
      };
      const cancel = () => exit();
      const exit = () => {
        const span = document.createElement('span');
        span.className = 'text';
        span.textContent = task.text;
        span.title = 'Double-click to edit';
        input.replaceWith(span);
        li.classList.remove('editing');
      };

      input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') commit();
        if (ev.key === 'Escape') cancel();
      });
      input.addEventListener('blur', commit);
    });

    // Drag & Drop reordering
    let dragId = null;
    listEl.addEventListener('dragstart', (e) => {
      const li = e.target instanceof HTMLElement ? e.target.closest('li.task-item') : null;
      if (!li) return;
      if (filter !== 'all') return; // disable drag in filtered views
      dragId = li.dataset.id;
      e.dataTransfer?.setData('text/plain', dragId);
      e.dataTransfer?.setDragImage(li, 16, 16);
    });
    listEl.addEventListener('dragover', (e) => {
      if (filter !== 'all') return;
      e.preventDefault();
      const overLi = e.target instanceof HTMLElement ? e.target.closest('li.task-item') : null;
      if (!overLi) return;
      overLi.classList.add('drag-over');
    });
    listEl.addEventListener('dragleave', (e) => {
      const li = e.target instanceof HTMLElement ? e.target.closest('li.task-item') : null;
      li?.classList.remove('drag-over');
    });
    listEl.addEventListener('drop', (e) => {
      if (filter !== 'all') return;
      e.preventDefault();
      const targetLi = e.target instanceof HTMLElement ? e.target.closest('li.task-item') : null;
      listEl.querySelectorAll('.drag-over').forEach((n) => n.classList.remove('drag-over'));
      if (!targetLi || !dragId) return;
      const targetId = targetLi.dataset.id;
      if (!targetId || targetId === dragId) return;

      // reorder tasks array
      const fromIdx = tasks.findIndex((t) => t.id === dragId);
      const toIdx = tasks.findIndex((t) => t.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return;
      const [moved] = tasks.splice(fromIdx, 1);
      tasks.splice(toIdx, 0, moved);
      save();
      render();
      dragId = null;
    });

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });

    // Theme toggle
    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      saveTheme(next);
    });

    // Respect system changes if user hasn't set
    try {
      const m = window.matchMedia('(prefers-color-scheme: dark)');
      m.addEventListener?.('change', (ev) => {
        const saved = localStorage.getItem(STORAGE_KEYS.THEME);
        if (!saved) {
          applyTheme(ev.matches ? 'dark' : 'light');
        }
      });
    } catch {}

    // Clear completed
    clearCompletedBtn.addEventListener('click', () => {
      const before = tasks.length;
      tasks = tasks.filter((t) => !t.completed);
      if (tasks.length !== before) {
        save();
        render();
      }
    });

    // Register service worker (optional, progressive enhancement)
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    // About dialog
    aboutBtn.addEventListener('click', () => {
      if (aboutDialog?.showModal) {
        aboutDialog.showModal();
      } else if (aboutDialog) {
        aboutDialog.setAttribute('open', '');
      }
    });
    // Close via built-in form [method=dialog] or backdrop click
    aboutDialog?.addEventListener('click', (e) => {
      if (e.target === aboutDialog) {
        aboutDialog.close?.();
        aboutDialog.removeAttribute('open');
      }
    });
  }

  // ---------- Init
  function init() {
    // Theme first (avoid flash)
    const theme = loadTheme();
    applyTheme(theme);

    load();
    loadFilter();
    setFilter(filter); // also sets UI state

    updateAddButtonState();
    wireEvents();
    render();
  }

  // Start
  init();
})();
