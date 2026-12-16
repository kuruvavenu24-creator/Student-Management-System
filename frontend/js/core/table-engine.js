'use strict';

(() => {
  const dom = window.SMSDom;
  const validation = window.SMSValidation;
  const dataService = window.SMSDataService;

  if (!dom || !validation || !dataService) {
    return;
  }

  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

  /**
   * Attach client-side search, multi-filter, Intl.Collator sorting, and pagination
   * to any .data-table. Remains completely honest when 0 live data rows are present.
   * @param {object} options
   */
  const attach = (options) => {
    const table = dom.selectOne(options?.tableSelector);
    if (!(table instanceof HTMLTableElement) || !table.tBodies[0]) {
      return null;
    }

    const alertEl = options?.alertSelector ? dom.selectOne(options.alertSelector) : null;
    const summaryEl = options?.summarySelector ? dom.selectOne(options.summarySelector) : null;
    const paginationEl = options?.paginationSelector ? dom.selectOne(options.paginationSelector) : null;
    const searchInput = options?.searchInputSelector ? dom.selectOne(options.searchInputSelector) : null;
    const filterForm = options?.filterFormSelector ? dom.selectOne(options.filterFormSelector) : null;
    const pageSizeSelect = options?.pageSizeSelector ? dom.selectOne(options.pageSizeSelector) : null;
    const filterControls = (options?.filterSelectors || [])
      .map((sel) => ({ selector: sel, el: dom.selectOne(sel) }))
      .filter((item) => dom.elementExists(item.el));

    const tbody = table.tBodies[0];
    const headerCells = Array.from(table.tHead?.rows[0]?.cells ?? []);
    const emptyRow = dom.selectOne('tr.empty-table-row', tbody);

    const state = {
      sortColumnIndex: -1,
      sortDirection: '',
      currentPage: 1,
      pageSize: Number(pageSizeSelect?.value) || 10,
    };

    const getDataRows = () =>
      Array.from(tbody.rows).filter((row) => !row.classList.contains('empty-table-row'));

    const rowMatchesFilters = (row) => {
      const term = (searchInput?.value || '').trim().toLowerCase();
      if (term && !row.textContent.toLowerCase().includes(term)) {
        return false;
      }

      for (const { el } of filterControls) {
        const expected = (el.value || '').trim().toLowerCase();
        if (!expected) continue;
        const fieldName = el.getAttribute('name') || '';
        const attrVal = fieldName ? (row.dataset[fieldName] || '').toLowerCase() : '';
        if (attrVal) {
          if (attrVal !== expected) return false;
        } else if (!row.textContent.toLowerCase().includes(expected)) {
          return false;
        }
      }

      return true;
    };

    const renderPagination = (totalMatched) => {
      if (!dom.elementExists(paginationEl)) {
        return;
      }

      const list = dom.selectOne('.pagination-list', paginationEl);
      if (!dom.elementExists(list)) {
        return;
      }

      const totalPages = Math.max(1, Math.ceil(totalMatched / state.pageSize));
      if (state.currentPage > totalPages) {
        state.currentPage = totalPages;
      }

      if (totalMatched <= state.pageSize) {
        paginationEl.hidden = true;
        list.textContent = '';
        return;
      }

      paginationEl.hidden = false;
      list.textContent = '';

      const addPageButton = (label, targetPage, isActive = false, disabled = false) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'page-link';
        btn.textContent = label;
        btn.disabled = disabled;
        if (isActive) {
          btn.setAttribute('aria-current', 'page');
        }
        dom.onEvent(btn, 'click', () => {
          state.currentPage = targetPage;
          refresh();
        });
        li.appendChild(btn);
        list.appendChild(li);
      };

      addPageButton('Previous', Math.max(1, state.currentPage - 1), false, state.currentPage <= 1);
      for (let p = 1; p <= totalPages; p += 1) {
        addPageButton(String(p), p, p === state.currentPage, false);
      }
      addPageButton('Next', Math.min(totalPages, state.currentPage + 1), false, state.currentPage >= totalPages);
    };

    const refresh = () => {
      const allRows = getDataRows();
      if (allRows.length === 0) {
        if (emptyRow) emptyRow.hidden = false;
        renderPagination(0);
        return;
      }

      const filtered = allRows.filter(rowMatchesFilters);
      const start = (state.currentPage - 1) * state.pageSize;
      const end = start + state.pageSize;
      const pageRows = new Set(filtered.slice(start, end));

      for (const row of allRows) {
        row.hidden = !pageRows.has(row);
      }
      if (emptyRow) {
        emptyRow.hidden = filtered.length > 0;
      }
      if (dom.elementExists(summaryEl)) {
        summaryEl.textContent =
          filtered.length === 0
            ? 'No matching records found.'
            : `Showing ${start + 1}–${Math.min(end, filtered.length)} of ${filtered.length} records`;
      }

      renderPagination(filtered.length);
    };

    const sortByButton = (button) => {
      const th = button.closest('th');
      if (!th) return;

      const allRows = getDataRows();
      const colLabel = button.dataset.sortLabel || button.textContent?.trim() || 'column';

      if (allRows.length === 0) {
        const result = dataService.sortTable(options?.resourceKey || 'records');
        const msg = `Cannot sort by ${colLabel}: ${result.message}`;
        validation.setFormAlert(alertEl, 'info', msg);
        window.SMSFeedback?.showToast?.({
          variant: 'info',
          title: 'Sorting Unavailable',
          message: msg,
        });
        return;
      }

      const nextDir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
      for (const cell of headerCells) {
        cell.removeAttribute('aria-sort');
      }
      th.setAttribute('aria-sort', nextDir);

      state.sortColumnIndex = th.cellIndex;
      state.sortDirection = nextDir;

      const factor = nextDir === 'ascending' ? 1 : -1;
      const dataType = th.dataset.type || '';
      const readCellVal = (row) => {
        const cell = row.cells[th.cellIndex];
        return cell?.dataset.value ?? cell?.textContent?.trim() ?? '';
      };

      const sorted = [...allRows].sort((a, b) => {
        const va = readCellVal(a);
        const vb = readCellVal(b);
        return factor * (dataType === 'number' ? Number(va) - Number(vb) : collator.compare(va, vb));
      });

      const moveNode = typeof tbody.moveBefore === 'function' ? tbody.moveBefore.bind(tbody) : tbody.insertBefore.bind(tbody);
      for (const row of sorted) {
        moveNode(row, emptyRow || null);
      }

      validation.setFormAlert(
        alertEl,
        'info',
        `Sorted ${sorted.length} records by ${colLabel} (${nextDir}).`
      );
      refresh();
    };

    const sortButtons = dom.selectAll('.sort-btn', table);
    for (const button of sortButtons) {
      dom.onEvent(button, 'click', () => sortByButton(button));
    }

    if (dom.elementExists(pageSizeSelect)) {
      dom.onEvent(pageSizeSelect, 'change', () => {
        state.pageSize = Number(pageSizeSelect.value) || 10;
        state.currentPage = 1;
        if (getDataRows().length === 0) {
          validation.setFormAlert(
            alertEl,
            'info',
            `Page size set to ${state.pageSize} rows per page. Pagination activates once backend records are loaded.`
          );
        } else {
          refresh();
        }
      });
    }

    if (dom.elementExists(filterForm)) {
      dom.onEvent(filterForm, 'submit', (event) => {
        event.preventDefault();
        state.currentPage = 1;
        if (getDataRows().length === 0) {
          validation.setFormAlert(
            alertEl,
            'info',
            options?.emptyFilterMessage ||
              'No records are loaded yet. Filtering activates once backend data is connected.'
          );
        } else {
          refresh();
        }
      });

      dom.onEvent(filterForm, 'reset', () => {
        window.requestAnimationFrame(() => {
          state.currentPage = 1;
          validation.clearFormFeedback(filterForm, alertEl);
          refresh();
        });
      });
    }

    refresh();

    return {
      refresh,
      getState: () => ({ ...state }),
    };
  };

  window.SMSTableEngine = Object.freeze({
    attach,
  });
})();
