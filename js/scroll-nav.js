/**
 * DIGIOLIC — FLOATING SCROLL NAVIGATION CONTROLLER
 * High-performance, standalone scroll up/down button anchored above live chat widget.
 * Works seamlessly across all pages without external dependencies.
 */
(function () {
  'use strict';

  function initNav() {
    let btn = document.getElementById('floatingScrollNav');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'floatingScrollNav';
      btn.className = 'floating-scroll-nav is-down';
      btn.setAttribute('aria-label', 'Scroll down');
      btn.setAttribute('title', 'Scroll down');
      btn.innerHTML = `
        <svg class="scroll-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="18 15 12 9 6 15"></polyline>
        </svg>
      `;
      if (document.body) {
        document.body.appendChild(btn);
      } else {
        document.addEventListener('DOMContentLoaded', () => document.body.appendChild(btn));
      }
    }

    if (btn.dataset.navBound === 'true') return;
    btn.dataset.navBound = 'true';

    let lastScrollPos = 0;
    const threshold = 220;

    function updateNavState() {
      const currentScroll = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (currentScroll > threshold) {
        if (!btn.classList.contains('is-up')) {
          btn.classList.remove('is-down');
          btn.classList.add('is-up');
          btn.setAttribute('aria-label', 'Scroll to top');
          btn.setAttribute('title', 'Scroll to top');
        }
      } else {
        if (!btn.classList.contains('is-down')) {
          btn.classList.remove('is-up');
          btn.classList.add('is-down');
          btn.setAttribute('aria-label', 'Scroll down');
          btn.setAttribute('title', 'Scroll down');
        }
      }
    }

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const currentScroll = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (currentScroll > threshold) {
        lastScrollPos = currentScroll;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const target = lastScrollPos > threshold ? lastScrollPos : (window.innerHeight * 0.85);
        window.scrollTo({ top: target, behavior: 'smooth' });
      }
    });

    window.addEventListener('scroll', updateNavState, { passive: true });
    updateNavState();
  }

  function initChatCloseButton() {
    function attachCloseBtn() {
      const chatWrap = document.getElementById('zsiq_chat_wrap');
      if (!chatWrap) return false;
      if (document.getElementById('digiolicChatCloseBtn')) return true;

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.id = 'digiolicChatCloseBtn';
      closeBtn.className = 'digiolic-chat-close-btn';
      closeBtn.setAttribute('aria-label', 'Close chatbot');
      closeBtn.setAttribute('title', 'Close');
      closeBtn.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<line x1="18" y1="6" x2="6" y2="18"></line>' +
        '<line x1="6" y1="6" x2="18" y2="18"></line>' +
        '</svg>';

      closeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        try {
          if (window.$zoho && window.$zoho.salesiq && window.$zoho.salesiq.floatwindow && typeof window.$zoho.salesiq.floatwindow.visible === 'function') {
            window.$zoho.salesiq.floatwindow.visible('hide');
          }
        } catch (err) {}
        try {
          const zohoClose = document.getElementById('zs_fl_close');
          if (zohoClose && chatWrap.classList.contains('chat-iframe-open')) {
            zohoClose.click();
          }
        } catch (err) {}
      });

      chatWrap.appendChild(closeBtn);
      return true;
    }

    if (attachCloseBtn()) return;

    let attempts = 0;
    const poll = setInterval(function () {
      attempts++;
      if (attachCloseBtn() || attempts >= 60) {
        clearInterval(poll);
      }
    }, 350);

    if (typeof MutationObserver !== 'undefined' && document.body) {
      const obs = new MutationObserver(function () {
        if (attachCloseBtn()) {
          obs.disconnect();
          clearInterval(poll);
        }
      });
      obs.observe(document.body, { childList: true });
    }
  }

  function bootstrap() {
    initNav();
    initChatCloseButton();
  }

  if (document.body) {
    bootstrap();
  } else {
    document.addEventListener('DOMContentLoaded', bootstrap);
  }
})();
