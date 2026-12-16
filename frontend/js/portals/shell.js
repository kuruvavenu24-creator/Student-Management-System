'use strict';

(() => {
  const dom = window.SMSDom;
  const validation = window.SMSValidation;
  const dataService = window.SMSDataService;

  if (!dom || !validation || !dataService) {
    return;
  }

  /**
   * Synchronize global search header bar behavior across portals.
   * @param {string} currentPageKey
   */
  const initGlobalSearch = (currentPageKey) => {
    const globalSearchForm = dom.selectOne('#global-search-form');
    const globalSearchInput = dom.selectOne('#global-search-input');

    if (!dom.elementExists(globalSearchForm) || !dom.elementExists(globalSearchInput)) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const queryParam = params.get('q');
    if (queryParam && !globalSearchInput.value) {
      globalSearchInput.value = queryParam;
    }

    dom.onEvent(globalSearchForm, 'submit', (event) => {
      const term = globalSearchInput.value.trim();

      if (!term) {
        event.preventDefault();
        globalSearchInput.focus();
        return;
      }

      if (currentPageKey === 'students') {
        event.preventDefault();
        const directorySearch = dom.selectOne('#student-search');
        const filterAlert = dom.selectOne('#student-filter-alert');

        if (dom.elementExists(directorySearch)) {
          directorySearch.value = term;
        }
        validation.setFormAlert(
          filterAlert,
          'info',
          `No student records are loaded yet for "${term}". Search filtering activates once backend data is connected.`
        );
      }
    });
  };

  /**
   * Bind print sheet triggers ([data-action="print"]).
   */
  const initPrintButtons = () => {
    const printButtons = dom.selectAll('[data-action="print"]');
    for (const button of printButtons) {
      dom.onEvent(button, 'click', () => {
        if (typeof window.print === 'function') {
          window.print();
        }
      });
    }
  };

  /**
   * Bind sortable table headers so empty tables respond honestly via role="status".
   * @param {string} tableSelector
   * @param {string} alertSelector
   * @param {string} resourceKey
   */
  const bindSortableTableHeaders = (tableSelector, alertSelector, resourceKey) => {
    const table = dom.selectOne(tableSelector);
    const alertEl = dom.selectOne(alertSelector);

    if (!dom.elementExists(table)) {
      return;
    }

    const sortButtons = dom.selectAll('.sort-btn', table);
    for (const button of sortButtons) {
      dom.onEvent(button, 'click', () => {
        const columnLabel = button.dataset.sortLabel || button.textContent?.trim() || 'column';
        const result = dataService.sortTable(resourceKey);
        validation.setFormAlert(alertEl, 'info', `Cannot sort by ${columnLabel}: ${result.message}`);
      });
    }
  };

  /**
   * Bind logout confirmation action dialogs without creating fake session state.
   * @param {string} redirectLoginUrl
   */
  const bindLogoutPage = (redirectLoginUrl = '../login.html') => {
    const confirmBtn = dom.selectOne('#confirm-logout-btn');
    const logoutAlert = dom.selectOne('#logout-status-alert');

    if (!dom.elementExists(confirmBtn)) {
      return;
    }

    dom.onEvent(confirmBtn, 'click', async () => {
      const confirmed = await dom.openConfirmDialog({
        title: 'Confirm Sign Out',
        message: 'Return to the unified sign-in screen now? In production, this will also end your active server session.',
        confirmLabel: 'Confirm Sign Out',
        cancelLabel: 'Stay Here',
        destructive: true,
      });

      if (!confirmed) {
        validation.setFormAlert(logoutAlert, 'info', 'Sign-out cancelled.');
        return;
      }

      window.location.href = redirectLoginUrl;
    });
  };

  const init = (currentPage) => {
    dom.initResponsiveDrawer();
    dom.initPopoverTriggerAria();
    dom.initPasswordToggles();
    initPrintButtons();
    if (currentPage) {
      initGlobalSearch(currentPage.key);
    }
  };

  window.SMSShell = Object.freeze({
    init,
    bindSortableTableHeaders,
    bindLogoutPage,
  });
})();
