/**
 * Vellum: Watercolor Painting (https://vellumart.app)
 * Shared Vanilla JavaScript — Zero Framework Dependencies
 *
 * Modules:
 *  1. Image Fallback Helper (window.vellumImgFallback) — prevents broken images & CLS
 *  2. Early-Access Waitlist Modal — focus trap, Escape/backdrop close, Formspree + local preview fallback
 *  3. Accessible FAQ Accordion — aria-expanded, smooth transition, arrow-key navigation
 *  4. Cookie & Analytics Consent Banner — strict localStorage opt-in gate for GA4, Meta, TikTok, Pinterest
 *  5. Smart Share Helpers — Copy Link with confirmation + Pinterest Pin It URL builder
 *
 * Support contact: support@vellumart.app
 */

(function () {
  'use strict';

  /* ==========================================================================
   * CONFIGURATION (Update before production launch)
   * ========================================================================== */

  var SITE_CONFIG = {
    domain: 'https://vellumart.app',
    // Update support email here if changed in HTML pages
    supportEmail: 'support@vellumart.app',
    defaultFormspreeAction: 'https://formspree.io/f/YOUR_FORM_ID',
    consentStorageKey: 'vellum_cookie_consent_v1',
  };

  /**
   * Analytics & Ad Pixel Configuration
   * Replace placeholder IDs below with your real production IDs.
   * IMPORTANT: None of these scripts are loaded or initialized until
   * the visitor explicitly clicks "Accept" in the consent banner.
   */
  var TRACKING_CONFIG = {
    ga4MeasurementId: 'G-XXXXXXXXXX',          // Google Analytics 4 Measurement ID
    metaPixelId: 'YOUR_META_PIXEL_ID',         // Meta (Facebook) Pixel ID
    tiktokPixelId: 'YOUR_TIKTOK_PIXEL_ID',     // TikTok Pixel ID
    pinterestTagId: 'YOUR_PINTEREST_TAG_ID',   // Pinterest Tag ID
  };

  /* ==========================================================================
   * UTILITIES
   * ========================================================================== */

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isPlaceholderValue(val) {
    if (!val || typeof val !== 'string') return true;
    var trimmed = val.trim();
    return (
      trimmed === '' ||
      trimmed === 'G-XXXXXXXXXX' ||
      trimmed.indexOf('YOUR_') === 0 ||
      trimmed.indexOf('XXXXXXXX') !== -1
    );
  }

  function getCanonicalUrl() {
    var canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink && canonicalLink.getAttribute('href')) {
      return canonicalLink.getAttribute('href');
    }
    return window.location.href;
  }

  function toAbsoluteUrl(rawUrl) {
    if (!rawUrl) return '';
    if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
    var normalized = rawUrl.charAt(0) === '/' ? rawUrl : '/' + rawUrl;
    return SITE_CONFIG.domain + normalized;
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_err) {
      // Storage blocked in private/restricted browser contexts; degrade gracefully.
    }
  }

  /* ==========================================================================
   * 1. IMAGE FALLBACK HELPER (Defined immediately for inline onerror handlers)
   * ========================================================================== */

  /**
   * Swaps a failed <img> to a dark-studio inline SVG data URI preserving exact
   * width and height attributes so zero broken icons or Cumulative Layout Shift occur.
   *
   * Usage: <img src="/images/example.webp" width="800" height="600"
   *             onerror="window.vellumImgFallback(this, 'Studio Preview')" alt="...">
   *
   * @param {HTMLImageElement} img
   * @param {string} [label]
   */
  window.vellumImgFallback = function vellumImgFallback(img, label) {
    if (!img || img.getAttribute('data-fallback-applied') === 'true') {
      return;
    }

    // Prevent recursive error loops
    img.onerror = null;
    img.setAttribute('data-fallback-applied', 'true');

    var width = parseInt(img.getAttribute('width'), 10) || img.naturalWidth || 800;
    var height = parseInt(img.getAttribute('height'), 10) || img.naturalHeight || 600;
    var caption = escapeXml(label || img.getAttribute('alt') || 'Vellum Studio Preview');

    // Keep text readable across both portrait (600x1200) and landscape (800x600 / 1200x630)
    var minDim = Math.min(width, height);
    var titleSize = Math.max(16, Math.round(minDim * 0.045));
    var subSize = Math.max(12, Math.round(minDim * 0.025));
    var centerX = Math.round(width / 2);
    var centerY = Math.round(height / 2);
    var badgeSize = Math.max(44, Math.round(minDim * 0.11));
    var badgeHalf = Math.round(badgeSize / 2);

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + caption + '">' +
      '<defs>' +
      '<radialGradient id="washA" cx="28%" cy="24%" r="58%">' +
      '<stop offset="0%" stop-color="#8AB4F8" stop-opacity="0.22"/>' +
      '<stop offset="100%" stop-color="#1C1C1E" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="washB" cx="76%" cy="78%" r="52%">' +
      '<stop offset="0%" stop-color="#F4F1EA" stop-opacity="0.12"/>' +
      '<stop offset="100%" stop-color="#121212" stop-opacity="0"/>' +
      '</radialGradient>' +
      '</defs>' +
      '<rect width="100%" height="100%" fill="#1C1C1E"/>' +
      '<rect width="100%" height="100%" fill="url(#washA)"/>' +
      '<rect width="100%" height="100%" fill="url(#washB)"/>' +
      '<rect x="16" y="16" width="' + (width - 32) + '" height="' + (height - 32) + '" rx="14" fill="none" stroke="#F4F1EA" stroke-opacity="0.12" stroke-width="1.5"/>' +
      '<g transform="translate(' + (centerX - badgeHalf) + ',' + (centerY - badgeSize - 10) + ')">' +
      '<rect width="' + badgeSize + '" height="' + badgeSize + '" rx="14" fill="#121212" stroke="#8AB4F8" stroke-opacity="0.45" stroke-width="1.5"/>' +
      '<path d="M' + Math.round(badgeSize * 0.28) + ' ' + Math.round(badgeSize * 0.3) + ' L' + Math.round(badgeSize * 0.5) + ' ' + Math.round(badgeSize * 0.72) + ' L' + Math.round(badgeSize * 0.72) + ' ' + Math.round(badgeSize * 0.3) + '" fill="none" stroke="#F4F1EA" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="' + Math.round(badgeSize * 0.5) + '" cy="' + Math.round(badgeSize * 0.78) + '" r="2.5" fill="#8AB4F8"/>' +
      '</g>' +
      '<text x="' + centerX + '" y="' + (centerY + Math.round(titleSize * 0.9)) + '" fill="#F4F1EA" font-family="Georgia, serif" font-size="' + titleSize + '" text-anchor="middle">' + caption + '</text>' +
      '<text x="' + centerX + '" y="' + (centerY + Math.round(titleSize * 0.9) + Math.round(subSize * 1.9)) + '" fill="#A1A1AA" font-family="system-ui, -apple-system, sans-serif" font-size="' + subSize + '" letter-spacing="1.4" text-anchor="middle">VELLUM STUDIO · ' + width + ' × ' + height + '</text>' +
      '</svg>';

    img.setAttribute('width', String(width));
    img.setAttribute('height', String(height));
    img.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  };

  /* ==========================================================================
   * 2. EARLY-ACCESS WAITLIST MODAL
   * ========================================================================== */

  function initWaitlistModal() {
    var modal = document.querySelector('#waitlist-modal, [data-waitlist-modal]');
    if (!modal) return;

    var dialog = modal.querySelector('[role="dialog"]') || modal.firstElementChild;
    var form = modal.querySelector('[data-waitlist-form], form');
    var statusBox = modal.querySelector('[data-waitlist-status]');
    var submitBtn = modal.querySelector('[data-waitlist-submit], button[type="submit"]');
    var emailInput = form ? form.querySelector('input[type="email"]') : null;
    var lastFocusedElement = null;
    var previousBodyOverflow = '';

    var FOCUSABLE_SELECTOR = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled]):not([type="hidden"])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(', ');

    function getFocusableElements() {
      var container = dialog || modal;
      return Array.prototype.slice.call(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(function (el) {
        return el.offsetParent !== null;
      });
    }

    function setStatus(type, message) {
      if (!statusBox) return;
      statusBox.textContent = message;
      statusBox.classList.remove('hidden');
      statusBox.setAttribute('role', type === 'error' ? 'alert' : 'status');
      statusBox.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');

      statusBox.classList.remove(
        'border-vellum-accent/40',
        'bg-vellum-accent/10',
        'text-vellum-cream',
        'border-red-400/40',
        'bg-red-500/10',
        'text-red-200'
      );

      if (type === 'error') {
        statusBox.classList.add('border-red-400/40', 'bg-red-500/10', 'text-red-200');
      } else {
        statusBox.classList.add('border-vellum-accent/40', 'bg-vellum-accent/10', 'text-vellum-cream');
      }
    }

    function clearStatus() {
      if (!statusBox) return;
      statusBox.textContent = '';
      statusBox.classList.add('hidden');
    }

    function openModal(triggerEl) {
      lastFocusedElement = triggerEl || document.activeElement;
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      modal.classList.remove('hidden');
      modal.setAttribute('aria-hidden', 'false');

      var focusTarget = emailInput || getFocusableElements()[0];
      if (focusTarget && typeof focusTarget.focus === 'function') {
        window.requestAnimationFrame(function () {
          focusTarget.focus();
        });
      }
    }

    function closeModal() {
      if (modal.classList.contains('hidden')) return;
      modal.classList.add('hidden');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = previousBodyOverflow;

      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    }

    // Event delegation so any trigger across the page opens the modal cleanly
    document.addEventListener('click', function (event) {
      var openTrigger = event.target.closest('[data-open-waitlist]');
      if (openTrigger) {
        event.preventDefault();
        clearStatus();
        openModal(openTrigger);
        return;
      }

      var closeTrigger = event.target.closest('[data-close-waitlist]');
      if (closeTrigger && modal.contains(closeTrigger)) {
        event.preventDefault();
        closeModal();
        return;
      }

      // Close on backdrop click (clicking overlay outside the dialog card)
      if (!modal.classList.contains('hidden')) {
        var clickedBackdrop =
          event.target === modal || event.target.hasAttribute('data-waitlist-backdrop');
        if (clickedBackdrop) {
          closeModal();
        }
      }
    });

    // Keyboard handling: Escape to close + strict Tab focus trap
    document.addEventListener('keydown', function (event) {
      if (modal.classList.contains('hidden')) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key === 'Tab') {
        var focusables = getFocusableElements();
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        var first = focusables[0];
        var last = focusables[focusables.length - 1];

        if (event.shiftKey) {
          if (document.activeElement === first || !modal.contains(document.activeElement)) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !modal.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    // Form submission with Formspree + placeholder local-test fallback
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        clearStatus();

        var emailVal = emailInput ? emailInput.value.trim() : '';
        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(emailVal)) {
          setStatus('error', 'Please enter a valid email address so we can send your Android early-access invite.');
          if (emailInput) emailInput.focus();
          return;
        }

        var actionUrl = form.getAttribute('action') || SITE_CONFIG.defaultFormspreeAction;
        var originalBtnText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Joining waitlist...';
        }

        // Detect placeholder Formspree ID for zero-friction local testing
        if (actionUrl.indexOf('YOUR_FORM_ID') !== -1) {
          window.setTimeout(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = originalBtnText;
            }
            form.reset();
            setStatus(
              'success',
              "You're on the Vellum early-access preview list (" +
                emailVal +
                '). Connect your live Formspree form ID before production launch.'
            );
          }, 320);
          return;
        }

        var formData = new FormData(form);
        formData.set('source_page', window.location.pathname || '/');

        window
          .fetch(actionUrl, {
            method: 'POST',
            body: formData,
            headers: {
              Accept: 'application/json',
            },
          })
          .then(function (response) {
            if (response.ok) {
              form.reset();
              setStatus(
                'success',
                "You're in! We'll email " +
                  emailVal +
                  ' when Vellum early access opens on Google Play.'
              );
              return;
            }
            return response.json().then(
              function (data) {
                var detail =
                  data && Array.isArray(data.errors) && data.errors.length
                    ? data.errors.map(function (e) { return e.message; }).join(' ')
                    : 'Unable to complete signup right now.';
                setStatus('error', detail + ' You can also reach us at ' + SITE_CONFIG.supportEmail + '.');
              },
              function () {
                setStatus(
                  'error',
                  'Unable to complete signup right now. Please try again or email ' +
                    SITE_CONFIG.supportEmail +
                    '.'
                );
              }
            );
          })
          .catch(function () {
            setStatus(
              'error',
              'Network error while submitting. Please check your connection or email ' +
                SITE_CONFIG.supportEmail +
                '.'
            );
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = originalBtnText;
            }
          });
      });
    }
  }

  /* ==========================================================================
   * 3. ACCESSIBLE FAQ ACCORDION
   * ========================================================================== */

  function initFaqAccordions() {
    var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-faq-trigger]'));
    if (triggers.length === 0) return;

    function resolvePanel(trigger) {
      var controlsId = trigger.getAttribute('aria-controls');
      if (controlsId) {
        var target = document.getElementById(controlsId);
        if (target) return target;
      }
      return trigger.nextElementSibling;
    }

    function setItemState(trigger, expanded) {
      var panel = resolvePanel(trigger);
      var icon = trigger.querySelector('[data-faq-icon]');

      trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');

      if (icon) {
        icon.style.transform = expanded ? 'rotate(180deg)' : 'rotate(0deg)';
      }

      if (!panel) return;

      if (expanded) {
        panel.hidden = false;
        panel.setAttribute('data-open', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      } else {
        panel.style.maxHeight = '0px';
        panel.setAttribute('data-open', 'false');
        var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) {
          panel.hidden = true;
        } else {
          window.setTimeout(function () {
            if (trigger.getAttribute('aria-expanded') === 'false') {
              panel.hidden = true;
            }
          }, 260);
        }
      }
    }

    // Initialize initial states and synchronize heights on viewport resize
    triggers.forEach(function (trigger) {
      var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      setItemState(trigger, isExpanded);

      trigger.addEventListener('click', function () {
        var currentlyOpen = trigger.getAttribute('aria-expanded') === 'true';
        var group = trigger.closest('[data-faq-accordion]');

        // Optional single-open accordion mode when data-faq-accordion="single"
        if (!currentlyOpen && group && group.getAttribute('data-faq-accordion') === 'single') {
          var siblings = group.querySelectorAll('[data-faq-trigger]');
          siblings.forEach(function (other) {
            if (other !== trigger && other.getAttribute('aria-expanded') === 'true') {
              setItemState(other, false);
            }
          });
        }

        setItemState(trigger, !currentlyOpen);
      });

      // WAI-ARIA Accordion keyboard navigation
      trigger.addEventListener('keydown', function (event) {
        var group = trigger.closest('[data-faq-accordion]') || document;
        var groupTriggers = Array.prototype.slice.call(group.querySelectorAll('[data-faq-trigger]'));
        var idx = groupTriggers.indexOf(trigger);
        if (idx === -1) return;

        if (event.key === 'ArrowDown') {
          event.preventDefault();
          groupTriggers[(idx + 1) % groupTriggers.length].focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          groupTriggers[(idx - 1 + groupTriggers.length) % groupTriggers.length].focus();
        } else if (event.key === 'Home') {
          event.preventDefault();
          groupTriggers[0].focus();
        } else if (event.key === 'End') {
          event.preventDefault();
          groupTriggers[groupTriggers.length - 1].focus();
        }
      });
    });

    window.addEventListener('resize', function () {
      triggers.forEach(function (trigger) {
        if (trigger.getAttribute('aria-expanded') === 'true') {
          var panel = resolvePanel(trigger);
          if (panel) {
            panel.style.maxHeight = panel.scrollHeight + 'px';
          }
        }
      });
    });
  }

  /* ==========================================================================
   * 4. COOKIE & ANALYTICS CONSENT BANNER (STRICT OPT-IN GATE)
   * ========================================================================== */

  var trackingInitialized = false;

  function loadExternalScript(src, async) {
    var script = document.createElement('script');
    script.src = src;
    script.async = async !== false;
    document.head.appendChild(script);
  }

  function initGoogleAnalytics(measurementId) {
    if (isPlaceholderValue(measurementId)) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', measurementId, { anonymize_ip: true });
    loadExternalScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId), true);
  }

  function initMetaPixel(pixelId) {
    if (isPlaceholderValue(pixelId)) return;
    if (window.fbq) return;
    var n = (window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!window._fbq) window._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    loadExternalScript('https://connect.facebook.net/en_US/fbevents.js', true);
    window.fbq('init', pixelId);
    window.fbq('track', 'PageView');
  }

  function initTikTokPixel(pixelId) {
    if (isPlaceholderValue(pixelId)) return;
    if (window.ttq) return;
    window.TiktokAnalyticsObject = 'ttq';
    var ttq = (window.ttq = window.ttq || []);
    ttq.methods = [
      'page',
      'track',
      'identify',
      'instances',
      'debug',
      'on',
      'off',
      'once',
      'ready',
      'alias',
      'group',
      'enableCookie',
      'disableCookie',
    ];
    ttq.setAndDefer = function (target, method) {
      target[method] = function () {
        target.push([method].concat(Array.prototype.slice.call(arguments, 0)));
      };
    };
    for (var i = 0; i < ttq.methods.length; i += 1) {
      ttq.setAndDefer(ttq, ttq.methods[i]);
    }
    ttq.load = function (id) {
      var scriptUrl = 'https://analytics.tiktok.com/i18n/pixel/events.js';
      ttq._i = ttq._i || {};
      ttq._i[id] = [];
      ttq._t = ttq._t || {};
      ttq._t[id] = +new Date();
      loadExternalScript(scriptUrl + '?sdkid=' + encodeURIComponent(id) + '&lib=ttq', true);
    };
    ttq.load(pixelId);
    ttq.page();
  }

  function initPinterestTag(tagId) {
    if (isPlaceholderValue(tagId)) return;
    if (window.pintrk) return;
    window.pintrk = function () {
      window.pintrk.queue.push(Array.prototype.slice.call(arguments));
    };
    window.pintrk.queue = [];
    window.pintrk.version = '3.0';
    loadExternalScript('https://s.pinimg.com/ct/core.js', true);
    window.pintrk('load', tagId);
    window.pintrk('page');
  }

  function loadConsentedTracking() {
    if (trackingInitialized) return;
    trackingInitialized = true;

    initGoogleAnalytics(TRACKING_CONFIG.ga4MeasurementId);
    initMetaPixel(TRACKING_CONFIG.metaPixelId);
    initTikTokPixel(TRACKING_CONFIG.tiktokPixelId);
    initPinterestTag(TRACKING_CONFIG.pinterestTagId);
  }

  function buildConsentBanner() {
    var existing = document.getElementById('vellum-consent-banner');
    if (existing) return existing;

    var banner = document.createElement('aside');
    banner.id = 'vellum-consent-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie and analytics consent');
    banner.className =
      'fixed inset-x-0 bottom-0 z-50 border-t border-vellum-cream/10 bg-vellum-card/95 backdrop-blur-md shadow-vellum-glow';

    var inner = document.createElement('div');
    inner.className =
      'mx-auto flex max-w-6xl flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8';

    var textWrap = document.createElement('p');
    textWrap.className = 'text-xs leading-relaxed text-vellum-muted sm:text-sm';
    textWrap.appendChild(
      document.createTextNode(
        'Vellum uses optional analytics cookies only with your permission to understand pre-launch interest. '
      )
    );

    var privacyLink = document.createElement('a');
    privacyLink.href = '/privacy-policy/';
    privacyLink.textContent = 'Privacy Policy';
    privacyLink.className = 'text-vellum-cream underline decoration-vellum-cream/40 underline-offset-4 hover:text-vellum-accent';
    textWrap.appendChild(privacyLink);

    var actions = document.createElement('div');
    actions.className = 'flex shrink-0 items-center gap-3';

    var declineBtn = document.createElement('button');
    declineBtn.type = 'button';
    declineBtn.textContent = 'Decline';
    declineBtn.setAttribute('data-consent-decline', '');
    declineBtn.className =
      'rounded-lg border border-vellum-cream/15 bg-vellum-bg px-4 py-2 text-xs font-medium text-vellum-cream transition-colors hover:border-vellum-cream/30 hover:bg-[#1a1a1c] sm:text-sm';

    var acceptBtn = document.createElement('button');
    acceptBtn.type = 'button';
    acceptBtn.textContent = 'Accept';
    acceptBtn.setAttribute('data-consent-accept', '');
    acceptBtn.className =
      'rounded-lg bg-vellum-accent px-4 py-2 text-xs font-semibold text-vellum-bg transition-colors hover:bg-[#a6c6fa] sm:text-sm';

    actions.appendChild(declineBtn);
    actions.appendChild(acceptBtn);
    inner.appendChild(textWrap);
    inner.appendChild(actions);
    banner.appendChild(inner);

    declineBtn.addEventListener('click', function () {
      safeStorageSet(SITE_CONFIG.consentStorageKey, 'declined');
      banner.remove();
    });

    acceptBtn.addEventListener('click', function () {
      safeStorageSet(SITE_CONFIG.consentStorageKey, 'accepted');
      banner.remove();
      loadConsentedTracking();
    });

    document.body.appendChild(banner);
    return banner;
  }

  function initConsentBanner() {
    var savedChoice = safeStorageGet(SITE_CONFIG.consentStorageKey);

    if (savedChoice === 'accepted') {
      loadConsentedTracking();
    } else if (savedChoice !== 'declined') {
      buildConsentBanner();
    }

    // Allow users to revisit cookie settings from footer links
    document.addEventListener('click', function (event) {
      var prefsTrigger = event.target.closest('[data-open-consent-settings]');
      if (!prefsTrigger) return;
      event.preventDefault();
      buildConsentBanner();
    });
  }

  /* ==========================================================================
   * 5. SMART SHARE HELPERS (Copy Link & Pin to Pinterest)
   * ========================================================================== */

  function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        temp.style.pointerEvents = 'none';
        document.body.appendChild(temp);
        temp.select();
        var copied = document.execCommand('copy');
        document.body.removeChild(temp);
        if (copied) resolve();
        else reject(new Error('Clipboard copy failed'));
      } catch (err) {
        reject(err);
      }
    });
  }

  function buildPinterestUrl(trigger) {
    var pageUrl = trigger.getAttribute('data-pin-url') || getCanonicalUrl();

    var ogImageMeta = document.querySelector('meta[property="og:image"]');
    var fallbackMedia =
      (ogImageMeta && ogImageMeta.getAttribute('content')) ||
      SITE_CONFIG.domain + '/images/vellum-og-share.jpg';
    var mediaUrl = toAbsoluteUrl(trigger.getAttribute('data-pin-media') || fallbackMedia);

    var descMeta = document.querySelector('meta[name="description"]');
    var fallbackDesc =
      (descMeta && descMeta.getAttribute('content')) ||
      document.title ||
      'Vellum: Watercolor Painting — Digital Watercolor Studio for Android';
    var description = trigger.getAttribute('data-pin-description') || fallbackDesc;

    return (
      'https://pinterest.com/pin/create/button/?url=' +
      encodeURIComponent(pageUrl) +
      '&media=' +
      encodeURIComponent(mediaUrl) +
      '&description=' +
      encodeURIComponent(description)
    );
  }

  function initShareHelpers() {
    // Pre-hydrate <a data-pin-it> anchors so native browser navigation & SEO work seamlessly
    var pinAnchors = document.querySelectorAll('a[data-pin-it]');
    pinAnchors.forEach(function (anchor) {
      anchor.setAttribute('href', buildPinterestUrl(anchor));
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');
    });

    document.addEventListener('click', function (event) {
      // Copy Link handler
      var copyBtn = event.target.closest('[data-copy-link]');
      if (copyBtn) {
        event.preventDefault();
        var urlToCopy = copyBtn.getAttribute('data-copy-url') || getCanonicalUrl();
        var labelEl = copyBtn.querySelector('[data-copy-label]') || copyBtn;

        if (!copyBtn.getAttribute('data-original-label')) {
          copyBtn.setAttribute('data-original-label', labelEl.textContent.trim());
        }

        copyTextToClipboard(urlToCopy).then(
          function () {
            labelEl.textContent = 'Copied!';
            copyBtn.setAttribute('data-copied', 'true');
            window.clearTimeout(copyBtn._vellumCopyTimer);
            copyBtn._vellumCopyTimer = window.setTimeout(function () {
              labelEl.textContent = copyBtn.getAttribute('data-original-label') || 'Copy Link';
              copyBtn.removeAttribute('data-copied');
            }, 2200);
          },
          function () {
            labelEl.textContent = 'Copy failed';
            window.clearTimeout(copyBtn._vellumCopyTimer);
            copyBtn._vellumCopyTimer = window.setTimeout(function () {
              labelEl.textContent = copyBtn.getAttribute('data-original-label') || 'Copy Link';
            }, 2200);
          }
        );
        return;
      }

      // Pin It handler for <button data-pin-it> elements (anchors already have hydrated href)
      var pinBtn = event.target.closest('button[data-pin-it]');
      if (pinBtn) {
        event.preventDefault();
        var pinUrl = buildPinterestUrl(pinBtn);
        var tempLink = document.createElement('a');
        tempLink.href = pinUrl;
        tempLink.target = '_blank';
        tempLink.rel = 'noopener noreferrer';
        tempLink.style.display = 'none';
        document.body.appendChild(tempLink);
        tempLink.click();
        document.body.removeChild(tempLink);
      }
    });
  }

  /* ==========================================================================
   * BOOTSTRAP ON DOM READY
   * ========================================================================== */

  function boot() {
    initWaitlistModal();
    initFaqAccordions();
    initConsentBanner();
    initShareHelpers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
