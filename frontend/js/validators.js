'use strict';

(() => {
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,64}$/;
  const PHONE_PATTERN = /^\+?[0-9\s()-]{7,20}$/;
  const CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{1,31}$/;

  const originalDescribedBy = new WeakMap();

  /**
   * Check whether a string value contains non-whitespace characters.
   * @param {string} value
   * @returns {boolean}
   */
  const isRequired = (value) => typeof value === 'string' && value.trim().length > 0;

  /**
   * Validate an email address format.
   * @param {string} value
   * @returns {boolean}
   */
  const isValidEmail = (value) => isRequired(value) && EMAIL_PATTERN.test(value.trim());

  /**
   * Validate an institutional username (3-64 letters, digits, dots, hyphens, underscores).
   * @param {string} value
   * @returns {boolean}
   */
  const isValidUsername = (value) => isRequired(value) && USERNAME_PATTERN.test(value.trim());

  /**
   * Validate a login identifier as either an email address or username.
   * @param {string} value
   * @returns {boolean}
   */
  const isValidEmailOrUsername = (value) => {
    if (!isRequired(value)) {
      return false;
    }

    const trimmed = value.trim();
    return trimmed.includes('@') ? isValidEmail(trimmed) : isValidUsername(trimmed);
  };

  /**
   * Validate a phone number format (7 to 20 digits/separators).
   * @param {string} value
   * @returns {boolean}
   */
  const isValidPhone = (value) => {
    if (!isRequired(value) || !PHONE_PATTERN.test(value.trim())) {
      return false;
    }

    const digits = value.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  };

  /**
   * Validate alphanumeric system codes and identifiers.
   * @param {string} value
   * @returns {boolean}
   */
  const isValidCode = (value) => isRequired(value) && CODE_PATTERN.test(value.trim());

  /**
   * Validate a numeric integer within optional inclusive bounds.
   * @param {string} value
   * @param {number} min
   * @param {number} max
   * @returns {boolean}
   */
  const isValidIntegerInRange = (value, min, max) => {
    if (!isRequired(value)) {
      return false;
    }

    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed >= min && parsed <= max;
  };

  /**
   * Validate an ISO yyyy-mm-dd calendar date string.
   * @param {string} value
   * @returns {boolean}
   */
  const isValidDateString = (value) => {
    if (!isRequired(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
      return false;
    }

    const date = new Date(`${value.trim()}T00:00:00Z`);
    return !Number.isNaN(date.getTime());
  };

  /**
   * Locate or create an inline .field-error container inside a form group or fieldset.
   * @param {Element} control
   * @returns {HTMLParagraphElement | null}
   */
  const getErrorContainer = (control) => {
    const group = control.closest('.form-group, fieldset.radio-group');
    if (!group) {
      return null;
    }

    const errorId = control.id ? `${control.id}-error` : '';
    let errorEl = errorId ? group.querySelector(`#${CSS.escape(errorId)}`) : group.querySelector('.field-error');

    if (!errorEl) {
      errorEl = document.createElement('p');
      errorEl.className = 'field-error';
      if (errorId) {
        errorEl.id = errorId;
      }
      group.appendChild(errorEl);
    }

    return errorEl;
  };

  /**
   * Attach an inline validation error and aria-invalid state to a control.
   * @param {Element | null} control
   * @param {string} message
   */
  const setFieldError = (control, message) => {
    if (!(control instanceof Element)) {
      return;
    }

    control.setAttribute('aria-invalid', 'true');
    const errorEl = getErrorContainer(control);
    if (!errorEl) {
      return;
    }

    errorEl.textContent = message;

    if (!originalDescribedBy.has(control)) {
      originalDescribedBy.set(control, control.getAttribute('aria-describedby') || '');
    }

    if (errorEl.id) {
      const baseIds = (originalDescribedBy.get(control) || '').split(/\s+/).filter(Boolean);
      if (!baseIds.includes(errorEl.id)) {
        baseIds.push(errorEl.id);
      }
      control.setAttribute('aria-describedby', baseIds.join(' '));
    }
  };

  /**
   * Remove inline validation error markup and aria-invalid state from a control.
   * @param {Element | null} control
   */
  const clearFieldError = (control) => {
    if (!(control instanceof Element)) {
      return;
    }

    control.removeAttribute('aria-invalid');
    const group = control.closest('.form-group, fieldset.radio-group');
    const errorId = control.id ? `${control.id}-error` : '';
    const errorEl = group
      ? (errorId ? group.querySelector(`#${CSS.escape(errorId)}`) : group.querySelector('.field-error'))
      : null;

    if (errorEl) {
      errorEl.textContent = '';
    }

    if (originalDescribedBy.has(control)) {
      const base = originalDescribedBy.get(control);
      if (base) {
        control.setAttribute('aria-describedby', base);
      } else {
        control.removeAttribute('aria-describedby');
      }
    }
  };

  /**
   * Display or clear a form-level feedback alert banner.
   * @param {Element | null} alertEl
   * @param {'error' | 'info' | 'success' | ''} variant
   * @param {string} message
   */
  const setFormAlert = (alertEl, variant, message) => {
    if (!(alertEl instanceof Element)) {
      return;
    }

    alertEl.classList.remove('form-alert--error', 'form-alert--info', 'form-alert--success');

    if (!message) {
      alertEl.textContent = '';
      alertEl.hidden = true;
      return;
    }

    if (variant) {
      alertEl.classList.add(`form-alert--${variant}`);
    }
    alertEl.textContent = message;
    alertEl.hidden = false;
  };

  /**
   * Reset all inline errors and alert banners within a form container.
   * @param {HTMLFormElement} form
   * @param {Element | null} [alertEl]
   */
  const clearFormFeedback = (form, alertEl = null) => {
    if (!(form instanceof HTMLFormElement)) {
      return;
    }

    const controls = form.querySelectorAll('input, select, textarea');
    for (const control of controls) {
      clearFieldError(control);
    }

    setFormAlert(alertEl, '', '');
  };

  /**
   * Run validation rules over a list of field descriptors.
   * Each rule returns '' when valid or an error string when invalid.
   * @param {Array<{ control: Element | null, validate: () => string }>} rules
   * @returns {{ valid: boolean, firstInvalidControl: Element | null }}
   */
  const validateRules = (rules) => {
    let firstInvalidControl = null;

    for (const rule of rules) {
      if (!(rule?.control instanceof Element) || typeof rule.validate !== 'function') {
        continue;
      }

      const errorMessage = rule.validate();
      if (errorMessage) {
        setFieldError(rule.control, errorMessage);
        if (!firstInvalidControl) {
          firstInvalidControl = rule.control;
        }
      } else {
        clearFieldError(rule.control);
      }
    }

    return {
      valid: firstInvalidControl === null,
      firstInvalidControl,
    };
  };

  /**
   * Bind live error clearing on input/change events across a form.
   * @param {HTMLFormElement} form
   * @param {Element | null} alertEl
   */
  const bindLiveErrorClear = (form, alertEl) => {
    if (!(form instanceof HTMLFormElement)) {
      return;
    }

    const dom = window.SMSDom;
    const attach = dom?.onEvent ?? ((target, type, fn) => target.addEventListener(type, fn));
    const controls = Array.from(form.querySelectorAll('input, select, textarea'));

    for (const control of controls) {
      const clearHandler = () => {
        if (control.getAttribute('type') === 'radio' && control.getAttribute('name')) {
          const radios = Array.from(
            form.querySelectorAll(`input[type="radio"][name="${control.getAttribute('name')}"]`)
          );
          for (const radio of radios) {
            clearFieldError(radio);
          }
        } else {
          clearFieldError(control);
        }

        if (alertEl?.classList.contains('form-alert--error')) {
          setFormAlert(alertEl, '', '');
        }
      };

      attach(control, 'input', clearHandler);
      attach(control, 'change', clearHandler);
    }
  };

  /**
   * Bind client-side validation to an HTML5 form and invoke actionCallback on valid submit.
   * Prevents unimplemented HTTP submissions and keeps feedback honest.
   * @param {string} formSelector
   * @param {string} alertSelector
   * @param {(form: HTMLFormElement, validation: object) => Array} buildRules
   * @param {(form: HTMLFormElement) => { ok: boolean, message: string }} serviceAction
   */
  const bindValidatedForm = (formSelector, alertSelector, buildRules, serviceAction) => {
    const form = document.querySelector(formSelector);
    const alertEl = document.querySelector(alertSelector);

    if (!(form instanceof HTMLFormElement)) {
      return null;
    }

    const dom = window.SMSDom;
    const attach = dom?.onEvent ?? ((target, type, fn) => target.addEventListener(type, fn));

    form.setAttribute('novalidate', '');
    bindLiveErrorClear(form, alertEl);

    attach(form, 'submit', (event) => {
      event.preventDefault();

      const { valid, firstInvalidControl } = validateRules(buildRules(form, window.SMSValidation));
      if (!valid) {
        setFormAlert(
          alertEl,
          'error',
          'Please correct the highlighted validation errors before continuing.'
        );
        if (firstInvalidControl && typeof firstInvalidControl.focus === 'function') {
          firstInvalidControl.focus();
        }
        return;
      }

      const result = typeof serviceAction === 'function' ? serviceAction(form) : null;
      if (result && typeof result.message === 'string') {
        setFormAlert(alertEl, result.ok ? 'success' : 'info', result.message);
      }
    });

    attach(form, 'reset', () => {
      window.requestAnimationFrame(() => {
        clearFormFeedback(form, alertEl);
      });
    });

    return { form, alertEl };
  };

  window.SMSValidation = Object.freeze({
    isRequired,
    isValidEmail,
    isValidUsername,
    isValidEmailOrUsername,
    isValidPhone,
    isValidCode,
    isValidIntegerInRange,
    isValidDateString,
    setFieldError,
    clearFieldError,
    setFormAlert,
    clearFormFeedback,
    validateRules,
    bindLiveErrorClear,
    bindValidatedForm,
  });
})();
