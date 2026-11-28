(function () {
  'use strict';

  const STORAGE_KEY = 'trip-checklist-v1';

  // Light-dismiss fallback for browsers without native <dialog closedby="any">
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) {
          dialog.close();
        }
      });
    }
  }

  // Deep clone helper
  function cloneDefaultData() {
    return JSON.parse(JSON.stringify(window.DEFAULT_TRIP_DATA));
  }

  // Generate unique IDs for new items and categories
  function generateId(prefix) {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return `${prefix}-${window.crypto.randomUUID().slice(0, 8)}`;
    }
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  // Normalize parsed JSON state for both localStorage load and file import
  function normalizeState(parsed) {
    if (!parsed || !Array.isArray(parsed.categories)) {
      throw new Error('Invalid checklist data');
    }
    return {
      title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title : window.DEFAULT_TRIP_DATA.title,
      subtitle: typeof parsed.subtitle === 'string' ? parsed.subtitle : window.DEFAULT_TRIP_DATA.subtitle,
      categories: parsed.categories.map((cat) => ({
        id: String(cat.id || generateId('cat')),
        name: String(cat.name || '未命名類別'),
        bannerBefore: typeof cat.bannerBefore === 'string' ? cat.bannerBefore : '',
        collapsed: Boolean(cat.collapsed),
        items: Array.isArray(cat.items)
          ? cat.items.map((item) => ({
              id: String(item.id || generateId('item')),
              name: String(item.name || '未命名項目'),
              note: typeof item.note === 'string' ? item.note : '',
              checked: Boolean(item.checked)
            }))
          : []
      }))
    };
  }

  // Load state from localStorage with validation
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefaultData();
      return normalizeState(JSON.parse(raw));
    } catch {
      return cloneDefaultData();
    }
  }

  let state = loadState();
  let filterState = {
    search: '',
    status: 'all', // 'all' | 'unchecked' | 'checked'
    categoryId: 'all'
  };

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('無法儲存至瀏覽器本機空間');
    }
  }

  // DOM References
  const tripTitleEl = document.getElementById('trip-title');
  const tripSubtitleEl = document.getElementById('trip-subtitle');
  const progressSummaryEl = document.getElementById('progress-summary');
  const progressBarTrackEl = document.getElementById('progress-bar-track');
  const progressBarFillEl = document.getElementById('progress-bar-fill');

  const searchInput = document.getElementById('search-input');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  const statusPills = document.querySelectorAll('.pill[data-status]');
  const categoryFilterSelect = document.getElementById('category-filter');

  const checklistContainer = document.getElementById('checklist-container');
  const emptyStateEl = document.getElementById('empty-state');

  const srAnnouncer = document.getElementById('sr-announcer');
  const toastEl = document.getElementById('toast');

  // Item Dialog
  const itemDialog = document.getElementById('item-dialog');
  const itemDialogTitle = document.getElementById('item-dialog-title');
  const itemForm = document.getElementById('item-form');
  const itemIdInput = document.getElementById('item-id-input');
  const itemCategorySelect = document.getElementById('item-category-select');
  const itemNameInput = document.getElementById('item-name-input');
  const itemNoteInput = document.getElementById('item-note-input');
  const itemCheckedInput = document.getElementById('item-checked-input');
  const itemDialogClose = document.getElementById('item-dialog-close');
  const itemCancelBtn = document.getElementById('item-cancel-btn');

  // Category Dialog
  const categoryDialog = document.getElementById('category-dialog');
  const categoryDialogTitle = document.getElementById('category-dialog-title');
  const categoryForm = document.getElementById('category-form');
  const categoryIdInput = document.getElementById('category-id-input');
  const categoryNameInput = document.getElementById('category-name-input');
  const categoryBannerInput = document.getElementById('category-banner-input');
  const categoryDialogClose = document.getElementById('category-dialog-close');
  const categoryCancelBtn = document.getElementById('category-cancel-btn');

  // Trip Dialog
  const tripDialog = document.getElementById('trip-dialog');
  const tripForm = document.getElementById('trip-form');
  const tripTitleInput = document.getElementById('trip-title-input');
  const tripSubtitleInput = document.getElementById('trip-subtitle-input');
  const tripDialogClose = document.getElementById('trip-dialog-close');
  const tripCancelBtn = document.getElementById('trip-cancel-btn');

  // Confirm Dialog
  const confirmDialog = document.getElementById('confirm-dialog');
  const confirmDialogTitle = document.getElementById('confirm-dialog-title');
  const confirmDialogDesc = document.getElementById('confirm-dialog-desc');
  const confirmOkBtn = document.getElementById('confirm-ok-btn');

  // Popover & Top Actions
  const manageDataBtn = document.getElementById('manage-data-btn');
  const dataMenu = document.getElementById('data-menu');
  const importFileInput = document.getElementById('import-file-input');

  dataMenu.addEventListener('beforetoggle', (e) => {
    if (e.newState === 'open') {
      const rect = manageDataBtn.getBoundingClientRect();
      dataMenu.style.top = `${Math.round(rect.bottom + 6)}px`;
      dataMenu.style.right = `${Math.max(12, Math.round(window.innerWidth - rect.right))}px`;
      dataMenu.style.left = 'auto';
    }
  });

  let toastTimer = null;
  function announce(message) {
    srAnnouncer.textContent = '';
    requestAnimationFrame(() => {
      srAnnouncer.textContent = message;
    });
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    announce(message);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  // Reusable confirm dialog using native <dialog> returnValue
  let pendingConfirmCallback = null;
  function askConfirm({ title, message, confirmLabel = '確認', onConfirm }) {
    confirmDialogTitle.textContent = title;
    confirmDialogDesc.textContent = message;
    confirmOkBtn.textContent = confirmLabel;
    pendingConfirmCallback = onConfirm;
    confirmDialog.returnValue = '';
    confirmDialog.showModal();
  }

  confirmDialog.addEventListener('close', () => {
    const result = confirmDialog.returnValue;
    confirmDialog.returnValue = '';
    const cb = pendingConfirmCallback;
    pendingConfirmCallback = null;
    if (result === 'confirm' && typeof cb === 'function') {
      cb();
    }
  });

  // Update header & progress
  function renderHeaderAndProgress() {
    tripTitleEl.textContent = state.title;
    tripSubtitleEl.textContent = state.subtitle;
    document.title = `${state.title} — 旅遊行李確認清單`;

    let total = 0;
    let checked = 0;
    for (const cat of state.categories) {
      for (const item of cat.items) {
        total += 1;
        if (item.checked) checked += 1;
      }
    }

    const percent = total === 0 ? 0 : Math.round((checked / total) * 100);
    progressSummaryEl.textContent = `${checked} / ${total} 項 (${percent}%)`;
    progressBarTrackEl.setAttribute('aria-valuenow', String(percent));
    progressBarFillEl.style.width = `${percent}%`;
  }

  // Populate category filter dropdown & item modal category selector
  function syncCategorySelects() {
    const previousFilter = filterState.categoryId;
    categoryFilterSelect.innerHTML = '<option value="all">所有類別</option>';
    for (const cat of state.categories) {
      const option = document.createElement('option');
      option.value = cat.id;
      option.textContent = `${cat.name} (${cat.items.length})`;
      categoryFilterSelect.appendChild(option);
    }
    if (state.categories.some((c) => c.id === previousFilter)) {
      categoryFilterSelect.value = previousFilter;
    } else {
      filterState.categoryId = 'all';
      categoryFilterSelect.value = 'all';
    }

    itemCategorySelect.innerHTML = '';
    for (const cat of state.categories) {
      const option = document.createElement('option');
      option.value = cat.id;
      option.textContent = cat.name;
      itemCategorySelect.appendChild(option);
    }
  }

  // SVG icon factories
  function createSvgIcon(paths, size = 16) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.innerHTML = paths;
    return svg;
  }

  function renderChecklist() {
    renderHeaderAndProgress();
    syncCategorySelects();

    const query = filterState.search.trim().toLowerCase();
    const isFiltering = query !== '' || filterState.status !== 'all' || filterState.categoryId !== 'all';

    checklistContainer.innerHTML = '';
    let renderedCategoryCount = 0;

    for (const cat of state.categories) {
      if (filterState.categoryId !== 'all' && cat.id !== filterState.categoryId) {
        continue;
      }

      const categoryMatchesQuery = query !== '' && cat.name.toLowerCase().includes(query);
      const visibleItems = cat.items.filter((item) => {
        if (filterState.status === 'checked' && !item.checked) return false;
        if (filterState.status === 'unchecked' && item.checked) return false;
        if (query && !categoryMatchesQuery) {
          const inName = item.name.toLowerCase().includes(query);
          const inNote = item.note.toLowerCase().includes(query);
          return inName || inNote;
        }
        return true;
      });

      // When filtering, hide categories with 0 matching items
      if (isFiltering && visibleItems.length === 0) {
        continue;
      }

      renderedCategoryCount += 1;

      if (cat.bannerBefore && filterState.categoryId === 'all' && !query && filterState.status === 'all') {
        const banner = document.createElement('div');
        banner.className = 'section-banner';
        banner.textContent = cat.bannerBefore;
        checklistContainer.appendChild(banner);
      }

      const section = document.createElement('section');
      section.className = 'category-card';
      const headingId = `heading-${cat.id}`;
      section.setAttribute('aria-labelledby', headingId);

      // Category Header
      const header = document.createElement('div');
      header.className = 'category-header';

      const titleGroup = document.createElement('div');
      titleGroup.className = 'category-title-group';

      const collapseBtn = document.createElement('button');
      collapseBtn.type = 'button';
      collapseBtn.className = 'collapse-btn';
      const isExpanded = isFiltering ? true : !cat.collapsed;
      collapseBtn.setAttribute('aria-expanded', String(isExpanded));
      collapseBtn.setAttribute('aria-label', `${isExpanded ? '收合' : '展開'} ${cat.name}`);
      collapseBtn.appendChild(createSvgIcon('<polyline points="6 9 12 15 18 9"></polyline>', 18));
      collapseBtn.addEventListener('click', () => {
        cat.collapsed = !cat.collapsed;
        saveState();
        renderChecklist();
      });

      const heading = document.createElement('h2');
      heading.id = headingId;
      heading.className = 'category-heading';
      heading.textContent = cat.name;

      const checkedInCat = cat.items.filter((i) => i.checked).length;
      const badge = document.createElement('span');
      badge.className = 'category-badge';
      if (cat.items.length > 0 && checkedInCat === cat.items.length) {
        badge.classList.add('complete');
      }
      badge.textContent = `${checkedInCat} / ${cat.items.length}`;

      titleGroup.append(collapseBtn, heading, badge);

      const catActions = document.createElement('div');
      catActions.className = 'category-actions';

      const addToCatBtn = document.createElement('button');
      addToCatBtn.type = 'button';
      addToCatBtn.className = 'icon-btn';
      addToCatBtn.setAttribute('aria-label', `新增項目到 ${cat.name}`);
      addToCatBtn.appendChild(createSvgIcon('<path d="M12 5v14M5 12h14"></path>', 16));
      const addText = document.createElement('span');
      addText.className = 'btn-text';
      addText.textContent = '新增';
      addToCatBtn.appendChild(addText);
      addToCatBtn.addEventListener('click', () => openItemDialog({ categoryId: cat.id }));

      const editCatBtn = document.createElement('button');
      editCatBtn.type = 'button';
      editCatBtn.className = 'icon-btn';
      editCatBtn.setAttribute('aria-label', `編輯類別 ${cat.name}`);
      editCatBtn.appendChild(
        createSvgIcon('<path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"></path>', 15)
      );
      const editCatText = document.createElement('span');
      editCatText.className = 'btn-text';
      editCatText.textContent = '編輯類別';
      editCatBtn.appendChild(editCatText);
      editCatBtn.addEventListener('click', () => openCategoryDialog(cat));

      const deleteCatBtn = document.createElement('button');
      deleteCatBtn.type = 'button';
      deleteCatBtn.className = 'icon-btn danger';
      deleteCatBtn.setAttribute('aria-label', `刪除類別 ${cat.name}`);
      deleteCatBtn.appendChild(
        createSvgIcon('<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>', 15)
      );
      deleteCatBtn.addEventListener('click', () => {
        askConfirm({
          title: '刪除類別',
          message: `確定要刪除「${cat.name}」及其底下的 ${cat.items.length} 個項目嗎？此操作無法復原。`,
          confirmLabel: '刪除類別',
          onConfirm: () => {
            state.categories = state.categories.filter((c) => c.id !== cat.id);
            saveState();
            renderChecklist();
            showToast(`已刪除類別：${cat.name}`);
          }
        });
      });

      catActions.append(addToCatBtn, editCatBtn, deleteCatBtn);
      header.append(titleGroup, catActions);
      section.appendChild(header);

      // Category Body
      const body = document.createElement('div');
      body.className = 'category-body';
      if (!isExpanded) {
        body.hidden = true;
      }

      if (visibleItems.length > 0) {
        const colHeaders = document.createElement('div');
        colHeaders.className = 'column-headers';
        colHeaders.setAttribute('aria-hidden', 'true');
        colHeaders.innerHTML = '<span>確認</span><span>項目</span><span>備註</span><span>操作</span>';
        body.appendChild(colHeaders);

        for (const item of visibleItems) {
          const row = document.createElement('div');
          row.className = 'item-row';
          if (item.checked) row.classList.add('checked');

          const checkCell = document.createElement('div');
          checkCell.className = 'item-check-cell';

          const checkLabel = document.createElement('label');
          checkLabel.className = 'item-check-label';
          const checkboxId = `chk-${item.id}`;
          checkLabel.setAttribute('for', checkboxId);

          const checkbox = document.createElement('input');
          checkbox.type = 'checkbox';
          checkbox.id = checkboxId;
          checkbox.className = 'item-checkbox';
          checkbox.checked = item.checked;
          checkbox.setAttribute('aria-label', `確認 ${item.name}`);
          checkbox.addEventListener('change', () => {
            item.checked = checkbox.checked;
            saveState();
            renderChecklist();
            announce(`${item.name} ${item.checked ? '已確認' : '已取消確認'}`);
          });

          checkLabel.appendChild(checkbox);
          checkCell.appendChild(checkLabel);

          const nameCell = document.createElement('div');
          nameCell.className = 'item-name-cell';
          nameCell.textContent = item.name;

          const noteCell = document.createElement('div');
          noteCell.className = 'item-note-cell';
          if (item.note) {
            noteCell.textContent = item.note;
          } else {
            noteCell.classList.add('empty');
            noteCell.textContent = '—';
          }

          const rowActions = document.createElement('div');
          rowActions.className = 'item-row-actions';

          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'icon-btn';
          editBtn.setAttribute('aria-label', `編輯 ${item.name}`);
          editBtn.appendChild(
            createSvgIcon('<path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"></path>', 15)
          );
          const editLabel = document.createElement('span');
          editLabel.className = 'btn-text';
          editLabel.textContent = '編輯';
          editBtn.appendChild(editLabel);
          editBtn.addEventListener('click', () => openItemDialog({ categoryId: cat.id, item }));

          const deleteBtn = document.createElement('button');
          deleteBtn.type = 'button';
          deleteBtn.className = 'icon-btn danger';
          deleteBtn.setAttribute('aria-label', `刪除 ${item.name}`);
          deleteBtn.appendChild(
            createSvgIcon('<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>', 15)
          );
          deleteBtn.addEventListener('click', () => {
            askConfirm({
              title: '刪除項目',
              message: `確定要刪除「${item.name}」嗎？`,
              confirmLabel: '刪除',
              onConfirm: () => {
                cat.items = cat.items.filter((i) => i.id !== item.id);
                saveState();
                renderChecklist();
                showToast(`已刪除項目：${item.name}`);
              }
            });
          });

          rowActions.append(editBtn, deleteBtn);
          row.append(checkCell, nameCell, noteCell, rowActions);
          body.appendChild(row);
        }
      } else {
        const emptyMsg = document.createElement('p');
        emptyMsg.className = 'category-empty-msg';
        emptyMsg.textContent = '此類別目前沒有項目，可在下方快速新增。';
        body.appendChild(emptyMsg);
      }

      // Inline Quick-Add Form inside category
      if (!isFiltering) {
        const quickForm = document.createElement('form');
        quickForm.className = 'quick-add-form';

        const quickNameId = `quick-name-${cat.id}`;
        const quickNoteId = `quick-note-${cat.id}`;

        const quickNameLabel = document.createElement('label');
        quickNameLabel.className = 'visually-hidden';
        quickNameLabel.setAttribute('for', quickNameId);
        quickNameLabel.textContent = `在 ${cat.name} 快速新增項目名稱`;

        const quickNameInput = document.createElement('input');
        quickNameInput.id = quickNameId;
        quickNameInput.type = 'text';
        quickNameInput.required = true;
        quickNameInput.maxLength = 120;
        quickNameInput.placeholder = `＋ 快速新增至「${cat.name}」...`;

        const quickNoteLabel = document.createElement('label');
        quickNoteLabel.className = 'visually-hidden';
        quickNoteLabel.setAttribute('for', quickNoteId);
        quickNoteLabel.textContent = `在 ${cat.name} 快速新增備註（選填）`;

        const quickNoteInput = document.createElement('input');
        quickNoteInput.id = quickNoteId;
        quickNoteInput.type = 'text';
        quickNoteInput.maxLength = 400;
        quickNoteInput.placeholder = '備註（選填）';

        const quickSubmit = document.createElement('button');
        quickSubmit.type = 'submit';
        quickSubmit.className = 'btn btn-secondary';
        quickSubmit.textContent = '新增';

        quickForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = quickNameInput.value.trim();
          const note = quickNoteInput.value.trim();
          if (!name) return;

          cat.items.push({
            id: generateId('item'),
            name,
            note,
            checked: false
          });
          cat.collapsed = false;
          saveState();
          renderChecklist();
          showToast(`已新增項目：${name}`);
        });

        quickForm.append(quickNameLabel, quickNameInput, quickNoteLabel, quickNoteInput, quickSubmit);
        body.appendChild(quickForm);
      }

      section.appendChild(body);
      checklistContainer.appendChild(section);
    }

    emptyStateEl.hidden = renderedCategoryCount > 0;
  }

  // Modal Handlers: Item
  function openItemDialog({ categoryId = '', item = null } = {}) {
    if (state.categories.length === 0) {
      showToast('請先建立至少一個類別');
      openCategoryDialog();
      return;
    }

    syncCategorySelects();

    if (item) {
      itemDialogTitle.textContent = '編輯項目';
      itemIdInput.value = item.id;
      itemCategorySelect.value = categoryId;
      itemNameInput.value = item.name;
      itemNoteInput.value = item.note;
      itemCheckedInput.checked = item.checked;
    } else {
      itemDialogTitle.textContent = '新增項目';
      itemIdInput.value = '';
      itemCategorySelect.value = categoryId || state.categories[0].id;
      itemNameInput.value = '';
      itemNoteInput.value = '';
      itemCheckedInput.checked = false;
    }

    itemDialog.showModal();
  }

  itemForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const editingId = itemIdInput.value.trim();
    const targetCatId = itemCategorySelect.value;
    const name = itemNameInput.value.trim();
    const note = itemNoteInput.value.trim();
    const checked = itemCheckedInput.checked;

    if (!name || !targetCatId) return;

    const targetCat = state.categories.find((c) => c.id === targetCatId);
    if (!targetCat) return;

    if (editingId) {
      // Find existing item and remove from old category if moved
      let existingItem = null;
      for (const cat of state.categories) {
        const idx = cat.items.findIndex((i) => i.id === editingId);
        if (idx !== -1) {
          if (cat.id === targetCatId) {
            existingItem = cat.items[idx];
            existingItem.name = name;
            existingItem.note = note;
            existingItem.checked = checked;
          } else {
            existingItem = cat.items.splice(idx, 1)[0];
            existingItem.name = name;
            existingItem.note = note;
            existingItem.checked = checked;
            targetCat.items.push(existingItem);
          }
          break;
        }
      }
      showToast(`已更新項目：${name}`);
    } else {
      targetCat.items.push({
        id: generateId('item'),
        name,
        note,
        checked
      });
      targetCat.collapsed = false;
      showToast(`已新增項目：${name}`);
    }

    saveState();
    itemDialog.close();
    renderChecklist();
  });

  itemDialogClose.addEventListener('click', () => itemDialog.close());
  itemCancelBtn.addEventListener('click', () => itemDialog.close());

  // Modal Handlers: Category
  function openCategoryDialog(cat = null) {
    if (cat) {
      categoryDialogTitle.textContent = '編輯類別';
      categoryIdInput.value = cat.id;
      categoryNameInput.value = cat.name;
      categoryBannerInput.value = cat.bannerBefore || '';
    } else {
      categoryDialogTitle.textContent = '新增類別';
      categoryIdInput.value = '';
      categoryNameInput.value = '';
      categoryBannerInput.value = '';
    }
    categoryDialog.showModal();
  }

  categoryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const editingId = categoryIdInput.value.trim();
    const name = categoryNameInput.value.trim();
    const bannerBefore = categoryBannerInput.value.trim();

    if (!name) return;

    if (editingId) {
      const cat = state.categories.find((c) => c.id === editingId);
      if (cat) {
        cat.name = name;
        cat.bannerBefore = bannerBefore;
      }
      showToast(`已更新類別：${name}`);
    } else {
      state.categories.push({
        id: generateId('cat'),
        name,
        bannerBefore,
        collapsed: false,
        items: []
      });
      showToast(`已新增類別：${name}`);
    }

    saveState();
    categoryDialog.close();
    renderChecklist();
  });

  categoryDialogClose.addEventListener('click', () => categoryDialog.close());
  categoryCancelBtn.addEventListener('click', () => categoryDialog.close());

  // Modal Handlers: Trip Title
  document.getElementById('edit-trip-btn').addEventListener('click', () => {
    tripTitleInput.value = state.title;
    tripSubtitleInput.value = state.subtitle;
    tripDialog.showModal();
  });

  tripForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = tripTitleInput.value.trim();
    const subtitle = tripSubtitleInput.value.trim();
    if (!title) return;
    state.title = title;
    state.subtitle = subtitle;
    saveState();
    tripDialog.close();
    renderHeaderAndProgress();
    showToast('已更新清單標題與備忘');
  });

  tripDialogClose.addEventListener('click', () => tripDialog.close());
  tripCancelBtn.addEventListener('click', () => tripDialog.close());

  // Top action buttons
  document.getElementById('add-item-btn').addEventListener('click', () => {
    const activeCat = filterState.categoryId !== 'all' ? filterState.categoryId : '';
    openItemDialog({ categoryId: activeCat });
  });

  document.getElementById('empty-add-btn').addEventListener('click', () => {
    const activeCat = filterState.categoryId !== 'all' ? filterState.categoryId : '';
    openItemDialog({ categoryId: activeCat });
  });

  document.getElementById('add-category-btn').addEventListener('click', () => openCategoryDialog());

  // Filter & Search
  searchInput.addEventListener('input', () => {
    filterState.search = searchInput.value;
    clearSearchBtn.hidden = searchInput.value === '';
    renderChecklist();
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    filterState.search = '';
    clearSearchBtn.hidden = true;
    searchInput.focus();
    renderChecklist();
  });

  statusPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      filterState.status = pill.dataset.status;
      statusPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle('active', active);
        p.setAttribute('aria-pressed', String(active));
      });
      renderChecklist();
    });
  });

  categoryFilterSelect.addEventListener('change', () => {
    filterState.categoryId = categoryFilterSelect.value;
    renderChecklist();
  });

  // Popover Menu Actions
  function hidePopover() {
    if (typeof dataMenu.hidePopover === 'function') {
      try {
        dataMenu.hidePopover();
      } catch {
        // Ignore if already closed
      }
    }
  }

  document.getElementById('reset-checks-btn').addEventListener('click', () => {
    hidePopover();
    askConfirm({
      title: '重置所有勾選狀態',
      message: '這會將所有項目的確認勾選取消（保留所有項目與備註），適合下一次旅行重新打包。確定繼續嗎？',
      confirmLabel: '全部重置',
      onConfirm: () => {
        for (const cat of state.categories) {
          for (const item of cat.items) {
            item.checked = false;
          }
        }
        saveState();
        renderChecklist();
        showToast('已重置所有勾選狀態');
      }
    });
  });

  document.getElementById('export-json-btn').addEventListener('click', () => {
    hidePopover();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `trip-checklist-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('已匯出 JSON 備份檔案');
  });

  document.getElementById('import-json-btn').addEventListener('click', () => {
    hidePopover();
    importFileInput.click();
  });

  importFileInput.addEventListener('change', async () => {
    const file = importFileInput.files && importFileInput.files[0];
    importFileInput.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      state = normalizeState(JSON.parse(text));
      saveState();
      renderChecklist();
      showToast('已成功匯入清單資料');
    } catch {
      showToast('匯入失敗：JSON 格式不正確');
    }
  });

  document.getElementById('restore-defaults-btn').addEventListener('click', () => {
    hidePopover();
    askConfirm({
      title: '還原為預設表格資料',
      message: '這會清除目前自訂的修改與新增項目，並恢復為原始表格內的 62 個預設項目。確定繼續嗎？',
      confirmLabel: '還原預設',
      onConfirm: () => {
        state = cloneDefaultData();
        filterState = { search: '', status: 'all', categoryId: 'all' };
        searchInput.value = '';
        clearSearchBtn.hidden = true;
        statusPills.forEach((p) => {
          const active = p.dataset.status === 'all';
          p.classList.toggle('active', active);
          p.setAttribute('aria-pressed', String(active));
        });
        saveState();
        renderChecklist();
        showToast('已還原為原始表格預設資料');
      }
    });
  });

  // Initial render
  renderChecklist();
})();
