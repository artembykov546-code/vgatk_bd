// ===== footer.js — футер + цветные эмодзи (Twemoji) =====
(function () {
    // --- 1. Вставка футера (один раз, если ещё нет) ---
    function injectFooter() {
        if (document.querySelector('.site-footer')) return;
        var f = document.createElement('footer');
        f.className = 'site-footer';
        f.innerHTML =
            '<div>© 2026 Все права защищены</div>' +
            '<div>Автор: Быков Артём Русланович</div>' +
            '<div>Обратная связь: <a href="https://t.me/artemiy_20_07" target="_blank">Telegram: t.me/artemiy_20_07</a></div>';
        document.body.appendChild(f);
    }

    // --- 2. Twemoji: цветные эмодзи на Windows 7 ---
    var BASE = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/';
    var st = document.createElement('style');
    st.textContent = 'img.emoji{height:1em;width:1em;margin:0 .08em 0 .1em;vertical-align:-.1em;display:inline-block;}';
    document.head.appendChild(st);

    function parseAll() {
        if (!window.twemoji) return;
        try { window.twemoji.parse(document.body, { base: BASE, folder: 'svg', ext: '.svg' }); } catch (e) {}
    }
    var timer = null;
    function schedule() { if (timer) clearTimeout(timer); timer = setTimeout(parseAll, 250); }

    function boot() {
        injectFooter();
        parseAll();
        if (!window.__twemojiObserver) {
            window.__twemojiObserver = new MutationObserver(schedule);
            window.__twemojiObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
        }
        console.log('✅ footer.js: футер + Twemoji активны');
    }

    function load(src, fb) {
        var s = document.createElement('script');
        s.src = src; s.onload = boot;
        s.onerror = function () { if (fb) load(fb, null); else boot(); };
        document.head.appendChild(s);
    }

    function start() { load('/js/vendor/twemoji.min.js', 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/dist/twemoji.min.js'); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();