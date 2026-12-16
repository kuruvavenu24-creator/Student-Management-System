'use strict';

(() => {
  const dom = window.SMSDom;
  const dataService = window.SMSDataService;
  const validation = window.SMSValidation;

  if (!dom || !dataService || !validation) {
    return;
  }

  /**
   * Initialize the single shared login screen used by all institutional users.
   * No client-side role selection or hardcoded credentials exist; backend routes roles post-auth.
   */
  const initLoginPage = () => {
    const bound = validation.bindValidatedForm(
      '#login-form',
      '#login-form-alert',
      (form, v) => {
        const identifier = dom.selectOne('#login-email', form);
        const password = dom.selectOne('#login-password', form);

        return [
          {
            control: identifier,
            validate: () => {
              if (!v.isRequired(identifier?.value)) {
                return 'Email address or username is required.';
              }
              return v.isValidEmailOrUsername(identifier.value)
                ? ''
                : 'Enter a valid email address or username (3–64 characters).';
            },
          },
          {
            control: password,
            validate: () => {
              if (!v.isRequired(password?.value)) {
                return 'Password is required.';
              }
              return password.value.length >= 8
                ? ''
                : 'Password must be at least 8 characters long.';
            },
          },
        ];
      },
      dataService.authenticate
    );

    if (!bound) {
      console.warn('[SMS] Common login form (#login-form) was not found.');
    }
  };

  /**
   * Initialize account password recovery request form.
   */
  const initForgotPasswordPage = () => {
    const bound = validation.bindValidatedForm(
      '#forgot-password-form',
      '#forgot-form-alert',
      (form, v) => {
        const email = dom.selectOne('#forgot-email', form);
        return [
          {
            control: email,
            validate: () => {
              if (!v.isRequired(email?.value)) {
                return 'Institutional Email Address is required.';
              }
              return v.isValidEmail(email.value) ? '' : 'Enter a valid email address.';
            },
          },
        ];
      },
      dataService.requestPasswordReset
    );

    if (!bound) {
      console.warn('[SMS] Forgot Password form (#forgot-password-form) was not found.');
    }
  };

  /**
   * Update visual rule checklist indicators on reset-password without fake acceptance.
   * @param {HTMLInputElement} newPasswordInput
   * @param {HTMLFormElement} form
   */
  const bindPasswordRuleChecklist = (newPasswordInput, form) => {
    const rulesList = dom.selectOne('#reset-password-rules', form);
    if (!dom.elementExists(newPasswordInput) || !dom.elementExists(rulesList)) {
      return;
    }

    const lengthRule = dom.selectOne('[data-rule="length"]', rulesList);
    const mixRule = dom.selectOne('[data-rule="mix"]', rulesList);

    const syncRules = () => {
      const value = newPasswordInput.value || '';
      const hasMinLength = value.length >= 8;
      const hasMix = /[A-Za-z]/.test(value) && /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value);

      if (lengthRule) lengthRule.classList.toggle('is-met', hasMinLength);
      if (mixRule) mixRule.classList.toggle('is-met', hasMix);
    };

    dom.onEvent(newPasswordInput, 'input', syncRules);
    dom.onEvent(form, 'reset', () => {
      window.requestAnimationFrame(syncRules);
    });
  };

  /**
   * Initialize password reset verification & confirmation form.
   */
  const initResetPasswordPage = () => {
    const bound = validation.bindValidatedForm(
      '#reset-password-form',
      '#reset-form-alert',
      (form, v) => {
        const code = dom.selectOne('#reset-code', form);
        const newPassword = dom.selectOne('#reset-new-password', form);
        const confirmPassword = dom.selectOne('#reset-confirm-password', form);

        return [
          {
            control: code,
            validate: () => {
              if (!v.isRequired(code?.value)) {
                return 'Verification Code is required.';
              }
              return /^\d{4,12}$/.test(code.value.trim())
                ? ''
                : 'Enter a valid numeric verification code.';
            },
          },
          {
            control: newPassword,
            validate: () => {
              if (!v.isRequired(newPassword?.value)) {
                return 'New Password is required.';
              }
              return newPassword.value.length >= 8
                ? ''
                : 'New Password must be at least 8 characters long.';
            },
          },
          {
            control: confirmPassword,
            validate: () => {
              if (!v.isRequired(confirmPassword?.value)) {
                return 'Please confirm your new password.';
              }
              return confirmPassword.value === newPassword?.value ? '' : 'Passwords do not match.';
            },
          },
        ];
      },
      dataService.confirmPasswordReset
    );

    if (!bound) {
      console.warn('[SMS] Reset Password form (#reset-password-form) was not found.');
      return;
    }

    bindPasswordRuleChecklist(dom.selectOne('#reset-new-password', bound.form), bound.form);
  };

  window.SMSAuth = Object.freeze({
    login: initLoginPage,
    forgotPassword: initForgotPasswordPage,
    resetPassword: initResetPasswordPage,
  });
})();
