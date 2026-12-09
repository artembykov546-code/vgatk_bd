// ===== footer.js — цветные эмодзи (Twemoji) для Windows 7/8/10/11 =====
(function () {
    var LOCAL = '/js/vendor/twemoji.min.js';
    var CDN = 'https://cdn.jsdelivr.net/npm/twemoji@14.0.2/dist/twemoji.min.js';
    var BASE = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/';

    // CSS, чтобы картинки-эмодзи были размером со шрифт (иначе на Win7 они огромные)
    var st = document.createElement('style');
    st.textContent = 'img.emoji{height:1em;width:1em;margin:0 .08em 0 .1em;vertical-align:-.1em;display:inline-block;}';
    document.head.appendChild(st);

    function parseAll() {
        if (!window.twemoji) return;
        try { window.twemoji.parse(document.body, { base: BASE, folder: 'svg', ext: '.svg' }); } catch (e) {}
    }

    var timer = null;
    function schedule() {
        if (timer) clearTimeout(timer);
        timer = setTimeout(parseAll, 250);
    }

    function boot() {
        parseAll();
        if (!window.__twemojiObserver) {
            window.__twemojiObserver = new MutationObserver(schedule);
            window.__twemojiObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
        }
        console.log('✅ Twemoji активен (цветные эмодзи)');
    }

    function load(src, fallback) {
        var s = document.createElement('script');
        s.src = src;
        s.onload = boot;
        s.onerror = function () { if (fallback) load(fallback, null); else console.warn('⚠️ Twemoji недоступен'); };
        document.head.appendChild(s);
    }

    function start() { load(LOCAL, CDN); }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();