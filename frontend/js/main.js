'use strict';

(() => {
  const config = window.SMSConfig;
  const dom = window.SMSDom;
  const shell = window.SMSShell;

  if (!config || !dom) {
    console.error('[SMS] Required core modules failed to load before main.js.');
    return;
  }

  let isAppInitialized = false;

  const detectCurrentPage = () => {
    const bodyId = document.body?.id ?? '';
    if (Object.hasOwn(config.PAGE_REGISTRY, bodyId)) {
      return config.PAGE_REGISTRY[bodyId];
    }

    const normalizedPath = window.location.pathname.replace(/\\/g, '/').toLowerCase();
    for (const [suffix, pageId] of Object.entries(config.PATH_SUFFIX_TO_PAGE_ID)) {
      if (normalizedPath.endsWith(`/${suffix}`) || normalizedPath.endsWith(suffix)) {
        return config.PAGE_REGISTRY[pageId] ?? null;
      }
    }

    if (normalizedPath.endsWith('/index.html') || normalizedPath.endsWith('/')) {
      return config.PAGE_REGISTRY['page-portal-index'] ?? null;
    }

    return null;
  };

  const dispatchPortalInitializer = (currentPage) => {
    if (!currentPage) {
      return;
    }

    const portalMap = Object.freeze({
      auth: () => window.SMSAuth?.[currentPage.key]?.(),
      admin: () => window.SMSAdmin?.init?.(currentPage.key),
      faculty: () => window.SMSFaculty?.init?.(currentPage.key),
      student: () => window.SMSStudent?.init?.(currentPage.key),
    });

    const runner = portalMap[currentPage.portal];
    if (typeof runner === 'function') {
      runner();
    }
  };

  const initializeApp = () => {
    if (isAppInitialized) {
      return;
    }

    try {
      isAppInitialized = true;
      const currentPage = detectCurrentPage();

      if (shell) {
        shell.init(currentPage);
      } else {
        dom.initResponsiveDrawer();
        dom.initPopoverTriggerAria();
        dom.initPasswordToggles();
      }

      console.info(`[SMS] Application initialized (${config.BACKEND.mode}).`);

      if (!currentPage) {
        console.warn('[SMS] Unrecognized page identifier; skipping page-specific setup.');
        return;
      }

      console.info(`[SMS] Active page detected: ${currentPage.label} (#${currentPage.id}).`);
      dispatchPortalInitializer(currentPage);
    } catch (error) {
      console.error('[SMS] Application initialization failed:', error);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp, { once: true });
  } else {
    initializeApp();
  }
})();
