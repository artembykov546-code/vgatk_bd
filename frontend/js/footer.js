// ============================================================
// FOOTER - Все права защищены. Подключается на все страницы.
// ============================================================
(function () {
    'use strict';

    function injectFooter() {
        if (document.getElementById('siteFooter')) return;

        var footer = document.createElement('footer');
        footer.id = 'siteFooter';
        footer.style.cssText = 'margin-top:40px;padding:20px 16px;border-top:1px solid #E2E8F0;text-align:center;font-size:12px;color:#64748B;line-height:1.7;background:#fff;';

        footer.innerHTML =
            '<div>&copy; 2026 Все права защищены</div>' +
            '<div style="margin-top:4px;">Автор: Быков Артём Русланович</div>' +
            '<div style="margin-top:4px;">Обратная связь: <a href="https://t.me/artemiy_20_07" target="_blank" rel="noopener" style="color:#2563EB;text-decoration:none;">Telegram: t.me/artemiy_20_07</a></div>';

        document.body.appendChild(footer);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectFooter);
    } else {
        injectFooter();
    }
})();



// ============================================================
// TWEMOJI: замена эмодзи на цветные SVG-картинки
// Работает на Windows 7/8/10/11, Linux, macOS — везде цветные.
// ============================================================
(function() {
  var s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/@twemoji/api@latest/dist/twemoji.min.js';
  s.crossOrigin = 'anonymous';
  s.onload = function() {
    if (typeof twemoji !== 'undefined') {
      twemoji.parse(document.body, { folder: 'svg', ext: '.svg' });
      if (window.MutationObserver) {
        new MutationObserver(function(mutations) {
          mutations.forEach(function(m) {
            m.addedNodes.forEach(function(node) {
              if (node.nodeType === 1) twemoji.parse(node, { folder: 'svg', ext: '.svg' });
            });
          });
        }).observe(document.body, { childList: true, subtree: true });
      }
    }
  };
  document.head.appendChild(s);
})();