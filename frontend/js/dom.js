'use strict';

(() => {
  const registeredListeners = new WeakMap();

  const elementExists = (target) =>
    target instanceof Element || target instanceof Document || target instanceof Window;

  const selectOne = (selector, root = document) => {
    if (typeof selector !== 'string' || selector.trim() === '' || !root?.querySelector) {
      return null;
    }

    try {
      return root.querySelector(selector);
    } catch (error) {
      console.error(`[SMS] Invalid CSS selector "${selector}":`, error);
      return null;
    }
  };

  const selectAll = (selector, root = document) => {
    if (typeof selector !== 'string' || selector.trim() === '' || !root?.querySelectorAll) {
      return [];
    }

    try {
      return Array.from(root.querySelectorAll(selector));
    } catch (error) {
      console.error(`[SMS] Invalid CSS selector "${selector}":`, error);
      return [];
    }
  };

  const onEvent = (target, eventType, handler, options) => {
    if (!elementExists(target) || typeof eventType !== 'string' || eventType.trim() === '') {
      return false;
    }

    if (typeof handler !== 'function') {
      console.warn(`[SMS] Expected a function handler for "${eventType}" event.`);
      return false;
    }

    let eventMap = registeredListeners.get(target);
    if (!eventMap) {
      eventMap = new Map();
      registeredListeners.set(target, eventMap);
    }

    let handlers = eventMap.get(eventType);
    if (!handlers) {
      handlers = new WeakSet();
      eventMap.set(eventType, handlers);
    }

    if (handlers.has(handler)) {
      return false;
    }

    target.addEventListener(eventType, handler, options);
    handlers.add(handler);
    return true;
  };

  /**
   * Responsive mobile sidebar drawer toggle with Escape and focus restoration.
   */
  const initResponsiveDrawer = () => {
    const toggleBtn = selectOne('#mobile-nav-toggle');
    const closeBtn = selectOne('#sidebar-close-btn');
    const sidebar = selectOne('#sidebar');
    const backdrop = selectOne('#sidebar-backdrop');

    if (!elementExists(toggleBtn) || !elementExists(sidebar)) {
      return;
    }

    const drawerMedia = window.matchMedia('(max-width: 1024px)');

    const setDrawerState = (isOpen, restoreFocus = false) => {
      sidebar.classList.toggle('is-open', isOpen);
      if (elementExists(backdrop)) {
        backdrop.classList.toggle('is-visible', isOpen);
      }
      toggleBtn.setAttribute('aria-expanded', String(isOpen));

      if (isOpen && elementExists(closeBtn) && typeof closeBtn.focus === 'function') {
        closeBtn.focus();
      } else if (!isOpen && restoreFocus && typeof toggleBtn.focus === 'function') {
        toggleBtn.focus();
      }
    };

    onEvent(toggleBtn, 'click', () => {
      setDrawerState(!sidebar.classList.contains('is-open'), false);
    });

    if (elementExists(closeBtn)) {
      onEvent(closeBtn, 'click', () => setDrawerState(false, true));
    }

    if (elementExists(backdrop)) {
      onEvent(backdrop, 'click', () => setDrawerState(false, true));
    }

    onEvent(document, 'keydown', (event) => {
      if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
        setDrawerState(false, true);
      }
    });

    const handleViewportChange = (event) => {
      if (!event.matches && sidebar.classList.contains('is-open')) {
        setDrawerState(false, false);
      }
    };

    if (typeof drawerMedia.addEventListener === 'function') {
      onEvent(drawerMedia, 'change', handleViewportChange);
    }
  };

  /**
   * Keep aria-expanded synchronized on topbar popover buttons.
   */
  const initPopoverTriggerAria = () => {
    const triggers = selectAll('[popovertarget]');

    for (const trigger of triggers) {
      const targetId = trigger.getAttribute('popovertarget');
      if (!targetId) {
        continue;
      }

      const panel = document.getElementById(targetId);
      if (!elementExists(panel)) {
        continue;
      }

      onEvent(panel, 'toggle', (event) => {
        trigger.setAttribute('aria-expanded', String(event.newState === 'open'));
      });
    }
  };

  /**
   * Bind accessible show/hide password toggles linked by aria-controls or data-password-toggle.
   * @param {Document | Element} [root=document]
   */
  const initPasswordToggles = (root = document) => {
    const toggleButtons = selectAll('[data-password-toggle]', root);

    for (const button of toggleButtons) {
      const targetId = button.getAttribute('aria-controls') || button.dataset.passwordToggle;
      if (!targetId) {
        continue;
      }

      const input = document.getElementById(targetId);
      if (!(input instanceof HTMLInputElement)) {
        continue;
      }

      const showLabel = button.dataset.showLabel || 'Show password';
      const hideLabel = button.dataset.hideLabel || 'Hide password';

      const syncButtonState = (revealed) => {
        button.setAttribute('aria-pressed', String(revealed));
        button.setAttribute('aria-label', revealed ? hideLabel : showLabel);
        button.textContent = revealed ? 'Hide' : 'Show';
      };

      syncButtonState(input.type === 'text');

      onEvent(button, 'click', () => {
        const nextRevealed = input.type === 'password';
        input.type = nextRevealed ? 'text' : 'password';
        syncButtonState(nextRevealed);
      });
    }
  };

  /**
   * Accessible native <dialog> confirmation prompt ready for future destructive actions.
   * @param {{ title?: string, message: string, confirmLabel?: string, cancelLabel?: string, destructive?: boolean }} options
   * @returns {Promise<boolean>}
   */
  const openConfirmDialog = (options) => {
    const settings = {
      title: options?.title || 'Confirm Action',
      message: options?.message || 'Are you sure you want to proceed?',
      confirmLabel: options?.confirmLabel || 'Confirm',
      cancelLabel: options?.cancelLabel || 'Cancel',
      destructive: options?.destructive !== false,
    };

    if (typeof HTMLDialogElement !== 'function') {
      return Promise.resolve(false);
    }

    let dialog = selectOne('#sms-confirm-dialog');
    if (!(dialog instanceof HTMLDialogElement)) {
      dialog = document.createElement('dialog');
      dialog.id = 'sms-confirm-dialog';
      dialog.className = 'modal-dialog';
      dialog.setAttribute('aria-labelledby', 'sms-confirm-title');
      dialog.setAttribute('aria-describedby', 'sms-confirm-message');

      const dialogForm = document.createElement('form');
      dialogForm.method = 'dialog';
      dialogForm.className = 'modal-dialog-form';

      const header = document.createElement('div');
      header.className = 'modal-header';

      const heading = document.createElement('h2');
      heading.id = 'sms-confirm-title';
      heading.className = 'modal-title';

      const closeIconBtn = document.createElement('button');
      closeIconBtn.type = 'submit';
      closeIconBtn.value = 'cancel';
      closeIconBtn.className = 'btn btn-secondary btn-sm';
      closeIconBtn.textContent = 'Close';
      closeIconBtn.dataset.dialogAction = 'cancel';

      header.append(heading, closeIconBtn);

      const body = document.createElement('div');
      body.className = 'modal-body';
      const bodyText = document.createElement('p');
      bodyText.id = 'sms-confirm-message';
      body.appendChild(bodyText);

      const footer = document.createElement('div');
      footer.className = 'modal-footer';

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'submit';
      cancelBtn.value = 'cancel';
      cancelBtn.className = 'btn btn-secondary';
      cancelBtn.dataset.dialogAction = 'cancel';
      cancelBtn.setAttribute('autofocus', '');

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'submit';
      confirmBtn.value = 'confirm';
      confirmBtn.className = 'btn btn-danger';
      confirmBtn.dataset.dialogAction = 'confirm';

      footer.append(cancelBtn, confirmBtn);
      dialogForm.append(header, body, footer);
      dialog.appendChild(dialogForm);
      document.body.appendChild(dialog);
    }

    const titleEl = selectOne('#sms-confirm-title', dialog);
    const messageEl = selectOne('#sms-confirm-message', dialog);
    const cancelBtn = selectOne('.modal-footer [data-dialog-action="cancel"]', dialog);
    const confirmBtn = selectOne('.modal-footer [data-dialog-action="confirm"]', dialog);

    if (titleEl) titleEl.textContent = settings.title;
    if (messageEl) messageEl.textContent = settings.message;
    if (cancelBtn) cancelBtn.textContent = settings.cancelLabel;
    if (confirmBtn) {
      confirmBtn.textContent = settings.confirmLabel;
      confirmBtn.className = `btn ${settings.destructive ? 'btn-danger' : 'btn-primary'}`;
    }

    const isOutsideDialog = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    return new Promise((resolve) => {
      let settled = false;
      let pressedOutside = false;

      const finish = (accepted) => {
        if (settled) {
          return;
        }
        settled = true;

        dialog.removeEventListener('close', handleClose);
        dialog.removeEventListener('pointerdown', handlePointerDown);
        dialog.removeEventListener('pointerup', handlePointerUp);
        dialog.returnValue = '';
        resolve(accepted);
      };

      const handleClose = () => {
        finish(dialog.returnValue === 'confirm');
      };

      const handlePointerDown = (event) => {
        pressedOutside = isOutsideDialog(event);
      };

      const handlePointerUp = (event) => {
        if (pressedOutside && isOutsideDialog(event)) {
          dialog.close('cancel');
        }
      };

      dialog.addEventListener('close', handleClose);
      dialog.addEventListener('pointerdown', handlePointerDown);
      dialog.addEventListener('pointerup', handlePointerUp);

      dialog.returnValue = '';
      dialog.showModal();
      if (cancelBtn && typeof cancelBtn.focus === 'function') {
        cancelBtn.focus();
      }
    });
  };

  window.SMSDom = Object.freeze({
    elementExists,
    selectOne,
    selectAll,
    onEvent,
    initResponsiveDrawer,
    initPopoverTriggerAria,
    initPasswordToggles,
    openConfirmDialog,
  });
})();
