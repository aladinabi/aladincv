(() => {
  'use strict';

  const EMAIL_ADDRESS = 'contact@aladinabi.cv';
  const THEME_KEY = 'aladinabi-theme';
  const GLASS_KEY = 'aladinabi-glass';

  const THEME_COLORS = Object.freeze({
    dark: '#06080a',
    light: '#eef3f2',
  });

  const GLASS_PRESETS = Object.freeze({
    crystal: Object.freeze({
      blur: 22,
      alpha: 0.075,
      specular: 0.85,
      aurora: 0.85,
      refract: 0.75,
    }),
    frosted: Object.freeze({
      blur: 32,
      alpha: 0.14,
      specular: 0.55,
      aurora: 0.65,
      refract: 0.4,
    }),
    minimal: Object.freeze({
      blur: 10,
      alpha: 0.035,
      specular: 0.35,
      aurora: 0.3,
      refract: 0.15,
    }),
  });

  const GLASS_BOUNDS = Object.freeze({
    blur: Object.freeze({ min: 4, max: 36 }),
    alpha: Object.freeze({ min: 0.02, max: 0.22 }),
    specular: Object.freeze({ min: 0, max: 1 }),
    aurora: Object.freeze({ min: 0, max: 1 }),
    refract: Object.freeze({ min: 0, max: 1 }),
  });

  const VALID_ACCENTS = Object.freeze(['emerald', 'cyan', 'amber', 'silver']);
  const DEFAULT_PRESET = 'crystal';
  const DEFAULT_ACCENT = 'emerald';
  const SECTION_IDS = Object.freeze(['hero', 'about', 'skills', 'projects', 'education']);
  const TOAST_DURATION_MS = 2600;
  const FLOAT_EPSILON = 1e-5;

  const root = document.documentElement;
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: fine)').matches;

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // Ignore storage errors (private browsing, quota, disabled storage).
    }
  }

  function safeStorageRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (_) {
      // Ignore storage errors.
    }
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function getDefaultGlassState() {
    return {
      ...GLASS_PRESETS[DEFAULT_PRESET],
      accent: DEFAULT_ACCENT,
    };
  }

  function sanitizeGlassState(raw) {
    const fallback = getDefaultGlassState();
    if (!raw || typeof raw !== 'object') {
      return fallback;
    }

    const sanitized = { ...fallback };
    for (const key of Object.keys(GLASS_BOUNDS)) {
      const numeric = Number(raw[key]);
      if (Number.isFinite(numeric)) {
        const { min, max } = GLASS_BOUNDS[key];
        sanitized[key] = clamp(numeric, min, max);
      }
    }

    if (typeof raw.accent === 'string' && VALID_ACCENTS.includes(raw.accent)) {
      sanitized.accent = raw.accent;
    }

    return sanitized;
  }

  function loadSavedGlassState() {
    const rawJson = safeStorageGet(GLASS_KEY);
    if (!rawJson) {
      return getDefaultGlassState();
    }

    try {
      return sanitizeGlassState(JSON.parse(rawJson));
    } catch (_) {
      return getDefaultGlassState();
    }
  }

  function formatGlassValue(key, value) {
    if (key === 'blur') {
      return `${Math.round(value)}px`;
    }
    return `${Math.round(value * 100)}%`;
  }

  function getMatchingPresetName(state) {
    for (const [presetName, presetValues] of Object.entries(GLASS_PRESETS)) {
      const matches = Object.keys(presetValues).every(
        (key) => Math.abs(state[key] - presetValues[key]) < FLOAT_EPSILON
      );
      if (matches) {
        return presetName;
      }
    }
    return null;
  }

  // =========================================================================
  // 1. Theme Toggle & Sync
  // =========================================================================
  function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');

    const savedTheme = safeStorageGet(THEME_KEY);
    if (savedTheme === 'light') {
      root.classList.remove('dark');
    } else if (savedTheme === 'dark') {
      root.classList.add('dark');
    }

    function syncThemeUI() {
      const isDark = root.classList.contains('dark');
      if (themeToggle) {
        themeToggle.setAttribute('aria-pressed', String(isDark));
      }
      if (themeColorMeta) {
        themeColorMeta.setAttribute(
          'content',
          isDark ? THEME_COLORS.dark : THEME_COLORS.light
        );
      }
      return isDark;
    }

    syncThemeUI();

    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        root.classList.toggle('dark');
        const isDark = syncThemeUI();
        safeStorageSet(THEME_KEY, isDark ? 'dark' : 'light');
      });
    }
  }

  // =========================================================================
  // 2. Live Liquid Glass Studio Controller
  // =========================================================================
  function initGlassStudio() {
    const studio = document.getElementById('glass-studio');
    const studioToggle = document.getElementById('studio-toggle');
    const studioClose = document.getElementById('studio-close');
    const studioReset = document.getElementById('studio-reset');

    const controlInputs = Array.from(
      document.querySelectorAll('input[data-glass-control]')
    );
    const valueOutputs = new Map();
    for (const output of document.querySelectorAll('[data-glass-value]')) {
      const key = output.dataset.glassValue;
      if (key) {
        valueOutputs.set(key, output);
      }
    }

    const presetButtons = Array.from(
      document.querySelectorAll('[data-glass-preset]')
    );
    const accentButtons = Array.from(
      document.querySelectorAll('[data-accent-choice]')
    );

    let currentState = loadSavedGlassState();

    function applyGlassState(state, persist = true) {
      const next = sanitizeGlassState(state);
      currentState = next;

      root.style.setProperty('--glass-blur', `${next.blur}px`);
      root.style.setProperty('--glass-alpha', String(next.alpha));
      root.style.setProperty('--glass-specular', String(next.specular));
      root.style.setProperty('--aurora-intensity', String(next.aurora));
      root.style.setProperty('--glass-refract', String(next.refract));
      root.dataset.accent = next.accent;

      for (const input of controlInputs) {
        const key = input.dataset.glassControl;
        if (!key || !(key in GLASS_BOUNDS)) {
          continue;
        }
        const value = next[key];
        if (Math.abs(Number(input.value) - value) > FLOAT_EPSILON) {
          input.value = String(value);
        }
        const output = valueOutputs.get(key);
        if (output) {
          output.textContent = formatGlassValue(key, value);
        }
      }

      const activePreset = getMatchingPresetName(next);
      for (const button of presetButtons) {
        const isActive =
          activePreset !== null && button.dataset.glassPreset === activePreset;
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
      }

      for (const button of accentButtons) {
        const isActive = button.dataset.accentChoice === next.accent;
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
      }

      if (persist) {
        safeStorageSet(GLASS_KEY, JSON.stringify(next));
      }
    }

    applyGlassState(currentState, false);

    for (const input of controlInputs) {
      input.addEventListener('input', () => {
        const key = input.dataset.glassControl;
        if (!key || !(key in GLASS_BOUNDS)) {
          return;
        }
        const numeric = Number(input.value);
        if (!Number.isFinite(numeric)) {
          return;
        }
        applyGlassState({ ...currentState, [key]: numeric }, true);
      });
    }

    for (const button of presetButtons) {
      button.addEventListener('click', () => {
        const presetName = button.dataset.glassPreset;
        if (!presetName || !(presetName in GLASS_PRESETS)) {
          return;
        }
        applyGlassState(
          { ...GLASS_PRESETS[presetName], accent: currentState.accent },
          true
        );
      });
    }

    for (const button of accentButtons) {
      button.addEventListener('click', () => {
        const accent = button.dataset.accentChoice;
        if (!accent || !VALID_ACCENTS.includes(accent)) {
          return;
        }
        applyGlassState({ ...currentState, accent }, true);
      });
    }

    if (studioReset) {
      studioReset.addEventListener('click', () => {
        safeStorageRemove(GLASS_KEY);
        applyGlassState(getDefaultGlassState(), false);
      });
    }

    if (!studio || !studioToggle) {
      return;
    }

    function isStudioOpen() {
      return !studio.hidden && studio.classList.contains('is-open');
    }

    function openStudio() {
      if (isStudioOpen()) {
        return;
      }
      studio.hidden = false;
      // Trigger layout so CSS open transition runs cleanly after un-hiding.
      void studio.offsetWidth;
      studio.classList.add('is-open');
      studioToggle.setAttribute('aria-expanded', 'true');

      const focusTarget =
        studio.querySelector('[data-glass-preset].is-active') ||
        studioClose ||
        studio.querySelector('button, input, [tabindex]:not([tabindex="-1"])');
      if (focusTarget && typeof focusTarget.focus === 'function') {
        focusTarget.focus({ preventScroll: true });
      }
    }

    function closeStudio({ returnFocus = false } = {}) {
      if (studio.hidden && !studio.classList.contains('is-open')) {
        return;
      }
      studio.classList.remove('is-open');
      studio.hidden = true;
      studioToggle.setAttribute('aria-expanded', 'false');

      if (returnFocus && typeof studioToggle.focus === 'function') {
        studioToggle.focus({ preventScroll: true });
      }
    }

    studioToggle.addEventListener('click', () => {
      if (isStudioOpen()) {
        closeStudio({ returnFocus: false });
      } else {
        openStudio();
      }
    });

    if (studioClose) {
      studioClose.addEventListener('click', () => {
        closeStudio({ returnFocus: true });
      });
    }

    let pointerStartedInside = false;

    document.addEventListener('pointerdown', (event) => {
      if (!isStudioOpen()) {
        pointerStartedInside = false;
        return;
      }
      const target = event.target;
      pointerStartedInside =
        target instanceof Node &&
        (studio.contains(target) || studioToggle.contains(target));
    });

    document.addEventListener('click', (event) => {
      if (!isStudioOpen()) {
        pointerStartedInside = false;
        return;
      }
      const target = event.target;
      const clickedInside =
        target instanceof Node &&
        (studio.contains(target) || studioToggle.contains(target));

      if (!clickedInside && !pointerStartedInside) {
        closeStudio({ returnFocus: false });
      }
      pointerStartedInside = false;
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isStudioOpen()) {
        event.preventDefault();
        closeStudio({ returnFocus: true });
      }
    });
  }

  // =========================================================================
  // 3. Pointer-Tracked Specular Light Catch
  // =========================================================================
  function initSpecularLightCatch() {
    if (!hasFinePointer || prefersReducedMotion) {
      return;
    }

    const surfaces = document.querySelectorAll('.glass-surface');
    for (const surface of surfaces) {
      let rafId = 0;
      let pointerX = 0;
      let pointerY = 0;

      surface.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') {
          return;
        }
        pointerX = event.clientX;
        pointerY = event.clientY;

        if (rafId !== 0) {
          return;
        }
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          const rect = surface.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) {
            return;
          }
          const mx = clamp(((pointerX - rect.left) / rect.width) * 100, 0, 100);
          const my = clamp(((pointerY - rect.top) / rect.height) * 100, 0, 100);
          surface.style.setProperty('--mx', `${mx.toFixed(1)}%`);
          surface.style.setProperty('--my', `${my.toFixed(1)}%`);
        });
      });

      surface.addEventListener('pointerleave', () => {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        surface.style.removeProperty('--mx');
        surface.style.removeProperty('--my');
      });
    }
  }

  // =========================================================================
  // 4. Floating Bottom Dock Sliding Active Lens
  // =========================================================================
  function initBottomDock() {
    const dockLinksContainer = document.getElementById('dock-links');
    const dockLinks = Array.from(document.querySelectorAll('.dock-link'));
    if (!dockLinksContainer || dockLinks.length === 0) {
      return;
    }

    const linkBySection = new Map();
    for (const link of dockLinks) {
      const sectionId = link.dataset.section;
      if (sectionId) {
        linkBySection.set(sectionId, link);
      }
    }

    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      Boolean
    );
    const lastSectionId =
      sections.length > 0 ? sections[sections.length - 1].id : 'education';

    let activeSectionId =
      dockLinks.find((link) => link.classList.contains('is-active'))?.dataset
        .section || 'hero';
    let clickLockUntil = 0;

    function updateDockLens() {
      const activeLink = linkBySection.get(activeSectionId) || dockLinks[0];
      if (!activeLink) {
        return;
      }
      dockLinksContainer.style.setProperty(
        '--pill-x',
        `${activeLink.offsetLeft}px`
      );
      dockLinksContainer.style.setProperty(
        '--pill-w',
        `${activeLink.offsetWidth}px`
      );
    }

    function setActiveSection(sectionId) {
      if (!linkBySection.has(sectionId)) {
        return;
      }
      activeSectionId = sectionId;
      for (const link of dockLinks) {
        const isActive = link.dataset.section === sectionId;
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
      updateDockLens();
    }

    for (const link of dockLinks) {
      link.addEventListener('click', () => {
        const sectionId = link.dataset.section;
        if (!sectionId) {
          return;
        }
        clickLockUntil = Date.now() + 650;
        setActiveSection(sectionId);
      });
    }

    const intersectingRatios = new Map();

    function resolveActiveSection() {
      if (Date.now() < clickLockUntil) {
        return;
      }

      const scrollY = window.scrollY || window.pageYOffset || 0;
      if (scrollY < 80) {
        setActiveSection('hero');
        return;
      }

      const docHeight = document.documentElement.scrollHeight;
      if (window.innerHeight + scrollY >= docHeight - 40) {
        setActiveSection(lastSectionId);
        return;
      }

      let bestSectionId = null;
      let bestRatio = 0;
      for (const section of sections) {
        const ratio = intersectingRatios.get(section.id) || 0;
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestSectionId = section.id;
        }
      }

      if (bestSectionId) {
        setActiveSection(bestSectionId);
        return;
      }

      const triggerLine = window.innerHeight * 0.35;
      let fallbackId = sections[0]?.id || 'hero';
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= triggerLine) {
          fallbackId = section.id;
        }
      }
      setActiveSection(fallbackId);
    }

    if ('IntersectionObserver' in window && sections.length > 0) {
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              intersectingRatios.set(entry.target.id, entry.intersectionRatio);
            } else {
              intersectingRatios.delete(entry.target.id);
            }
          }
          resolveActiveSection();
        },
        {
          rootMargin: '-18% 0px -45% 0px',
          threshold: [0, 0.15, 0.35, 0.6, 1],
        }
      );

      for (const section of sections) {
        sectionObserver.observe(section);
      }
    }

    let scrollRafId = 0;
    window.addEventListener(
      'scroll',
      () => {
        if (scrollRafId !== 0) {
          return;
        }
        scrollRafId = window.requestAnimationFrame(() => {
          scrollRafId = 0;
          resolveActiveSection();
        });
      },
      { passive: true }
    );

    let resizeRafId = 0;
    function scheduleLensRecalc() {
      if (resizeRafId !== 0) {
        return;
      }
      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = 0;
        updateDockLens();
      });
    }

    window.addEventListener('resize', scheduleLensRecalc, { passive: true });
    window.addEventListener('load', scheduleLensRecalc);

    if ('ResizeObserver' in window) {
      const dockResizeObserver = new ResizeObserver(scheduleLensRecalc);
      dockResizeObserver.observe(dockLinksContainer);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleLensRecalc).catch(() => {});
    }

    setActiveSection(activeSectionId);
    resolveActiveSection();
  }

  // =========================================================================
  // 5. Modern Clipboard API + Honest Toast + Print Actions
  // =========================================================================
  let toastTimer = 0;

  function showToast(copied) {
    const toast = document.getElementById('toast');
    if (!toast) {
      return;
    }

    const toastPrefix = document.getElementById('toast-prefix');
    const toastIcon = document.getElementById('toast-icon');

    if (toastPrefix) {
      toastPrefix.textContent = copied ? 'Copied' : 'Email:';
    }
    if (toastIcon) {
      toastIcon.hidden = !copied;
      toastIcon.style.display = copied ? '' : 'none';
    }

    if (toastTimer !== 0) {
      window.clearTimeout(toastTimer);
    }

    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
      toastTimer = 0;
    }, TOAST_DURATION_MS);
  }

  function fallbackCopyText(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.setAttribute('aria-hidden', 'true');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';

    document.body.appendChild(textarea);
    let copied = false;

    try {
      textarea.focus({ preventScroll: true });
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      copied = document.execCommand('copy') === true;
    } catch (_) {
      copied = false;
    } finally {
      if (textarea.parentNode) {
        textarea.parentNode.removeChild(textarea);
      }
    }

    return copied;
  }

  async function copyEmailToClipboard() {
    let copied = false;

    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function' &&
      window.isSecureContext
    ) {
      try {
        await navigator.clipboard.writeText(EMAIL_ADDRESS);
        copied = true;
      } catch (_) {
        copied = fallbackCopyText(EMAIL_ADDRESS);
      }
    } else {
      copied = fallbackCopyText(EMAIL_ADDRESS);
    }

    showToast(copied);
    return copied;
  }

  window.copyEmailToClipboard = copyEmailToClipboard;

  function initActions() {
    for (const trigger of document.querySelectorAll('[data-action="copy-email"]')) {
      trigger.addEventListener('click', (event) => {
        event.preventDefault();
        window.copyEmailToClipboard();
      });
    }

    for (const trigger of document.querySelectorAll('[data-action="print"]')) {
      trigger.addEventListener('click', () => {
        window.print();
      });
    }
  }

  // =========================================================================
  // 6. Reduced-Motion-Aware Scroll Reveals
  // =========================================================================
  function initScrollReveals() {
    const revealElements = Array.from(document.querySelectorAll('.reveal'));
    if (revealElements.length === 0) {
      return;
    }

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      for (const element of revealElements) {
        element.classList.add('visible');
      }
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -24px 0px',
      }
    );

    for (const element of revealElements) {
      if (!element.classList.contains('visible')) {
        revealObserver.observe(element);
      }
    }
  }

  // =========================================================================
  // Bootstrap
  // =========================================================================
  function init() {
    initTheme();
    initGlassStudio();
    initSpecularLightCatch();
    initBottomDock();
    initActions();
    initScrollReveals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
