// ============================================================
// FOOTER: только "Все права защищены", белый фон
// ============================================================
(function() {
    var footer = document.querySelector('footer, .footer');
    if (!footer) {
        // Если футера нет — создаём в конце body
        footer = document.createElement('footer');
        footer.className = 'footer';
        document.body.appendChild(footer);
    }
    footer.innerHTML =
        '<div style="text-align:center;padding:20px;background:#ffffff;border-top:1px solid #e5e7eb;color:#64748b;font-size:13px;">' +
            '© ' + new Date().getFullYear() + ' Все права защищены' +
        '</div>';
})();