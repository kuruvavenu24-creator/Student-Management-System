'use strict';

(() => {
  const dom = window.SMSDom;
  if (!dom) {
    return;
  }

  let toastSeq = 0;

  const ensureToastContainers = () => {
    let region = dom.selectOne('#sms-toast-container');
    let liveAnnouncer = dom.selectOne('#sms-toast-live');

    if (!dom.elementExists(liveAnnouncer)) {
      liveAnnouncer = document.createElement('div');
      liveAnnouncer.id = 'sms-toast-live';
      liveAnnouncer.className = 'visually-hidden';
      liveAnnouncer.setAttribute('aria-live', 'polite');
      document.body.appendChild(liveAnnouncer);
    }

    if (!dom.elementExists(region)) {
      region = document.createElement('div');
      region.id = 'sms-toast-container';
      region.className = 'toast-container';
      region.setAttribute('role', 'region');
      region.setAttribute('aria-label', 'Notifications');
      document.body.appendChild(region);
    }

    return { region, liveAnnouncer };
  };

  const announceText = (text, liveAnnouncer) => {
    if (typeof document.ariaNotify === 'function') {
      document.ariaNotify(text);
    } else if (dom.elementExists(liveAnnouncer)) {
      liveAnnouncer.textContent = text;
    }
  };

  /**
   * Dismiss a toast notification and restore focus safely if user dismissed it manually.
   * @param {HTMLElement} toast
   * @param {boolean} [restoreFocus=false]
   * @param {HTMLElement | null} [priorFocus=null]
   */
  const dismissToast = (toast, restoreFocus = false, priorFocus = null) => {
    if (!dom.elementExists(toast)) {
      return;
    }

    const region = dom.selectOne('#sms-toast-container');
    const wasFocused = toast.contains(document.activeElement);

    if (typeof toast.hidePopover === 'function' && toast.matches(':popover-open')) {
      toast.hidePopover();
    }
    toast.remove();

    if (restoreFocus && wasFocused && dom.elementExists(region)) {
      const nextToastBtn = region.querySelector('.toast .toast-close-btn');
      if (nextToastBtn instanceof HTMLElement) {
        nextToastBtn.focus();
      } else if (priorFocus instanceof HTMLElement && document.contains(priorFocus)) {
        priorFocus.focus();
      }
    }
  };

  /**
   * Show an accessible non-intrusive toast notification using popover="manual" when supported.
   * Suppresses surfacing while a modal dialog is open so screen reader users never miss it.
   * @param {{ title?: string, message: string, variant?: 'info' | 'success' | 'warning' | 'error', durationMs?: number }} options
   */
  const showToast = (options) => {
    const message = options?.message || '';
    if (!message) {
      return null;
    }

    if (document.querySelector('dialog[open]')) {
      return null;
    }

    const variant = ['info', 'success', 'warning', 'error'].includes(options?.variant)
      ? options.variant
      : 'info';
    const title = options?.title || 'Notification';
    const durationMs = typeof options?.durationMs === 'number' ? options.durationMs : 4500;

    const { region, liveAnnouncer } = ensureToastContainers();

    // Limit simultaneous stack to 3 clean notices
    const existing = Array.from(region.querySelectorAll('.toast'));
    while (existing.length >= 3) {
      dismissToast(existing.shift());
    }

    const priorFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const toast = document.createElement('div');
    toast.id = `sms-toast-${++toastSeq}`;
    toast.className = `toast toast-${variant}`;
    toast.setAttribute('popover', 'manual');

    const content = document.createElement('div');
    content.className = 'toast-content';

    const titleEl = document.createElement('strong');
    titleEl.className = 'toast-title';
    titleEl.textContent = title;

    const bodyEl = document.createElement('span');
    bodyEl.textContent = message;
    content.append(titleEl, bodyEl);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-close-btn';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.setAttribute('popovertarget', toast.id);
    closeBtn.setAttribute('popovertargetaction', 'hide');
    closeBtn.textContent = '×';

    toast.append(content, closeBtn);
    region.appendChild(toast);

    if (typeof toast.showPopover === 'function') {
      try {
        toast.showPopover();
      } catch {
        // Safe fallback when browser restricts popover top-layer in synthetic DOM
      }
    }

    announceText(`${title}: ${message}`, liveAnnouncer);

    let timerId = null;
    const scheduleDismiss = () => {
      if (durationMs <= 0) return;
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        if (!toast.contains(document.activeElement)) {
          dismissToast(toast, false, priorFocus);
        }
      }, durationMs);
    };

    dom.onEvent(closeBtn, 'click', () => {
      window.clearTimeout(timerId);
      dismissToast(toast, true, priorFocus);
    });

    dom.onEvent(toast, 'focusin', () => window.clearTimeout(timerId));
    dom.onEvent(toast, 'focusout', scheduleDismiss);
    dom.onEvent(toast, 'mouseenter', () => window.clearTimeout(timerId));
    dom.onEvent(toast, 'mouseleave', scheduleDismiss);

    scheduleDismiss();
    return toast;
  };

  /**
   * Toggle accessible button loading indicator without altering form semantics.
   * @param {HTMLButtonElement | null} button
   * @param {boolean} isLoading
   * @param {string} [loadingText]
   */
  const setLoadingState = (button, isLoading, loadingText = 'Processing...') => {
    if (!(button instanceof HTMLButtonElement)) {
      return;
    }

    if (isLoading) {
      if (!button.dataset.originalLabel) {
        button.dataset.originalLabel = button.textContent || '';
      }
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      button.textContent = '';

      const spinner = document.createElement('span');
      spinner.className = 'btn-spinner';
      spinner.setAttribute('aria-hidden', 'true');

      const labelSpan = document.createElement('span');
      labelSpan.textContent = loadingText;
      button.append(spinner, labelSpan);
    } else {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      if (button.dataset.originalLabel) {
        button.textContent = button.dataset.originalLabel;
      }
    }
  };

  window.SMSFeedback = Object.freeze({
    showToast,
    dismissToast,
    setLoadingState,
  });
})();
