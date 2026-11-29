// 変更の記録の一覧（version.json を読んで開く）。ほかのファイルに頼らずに動く。
// 使い方: <script src="version-history.js?v=X.Y"></script> を読み込み、
//   VersionHistory.attach(版を表示している要素, 'version.json');
// version.json の形: { "version": "1.2", "history": [{ "version", "date", "changes": [...] }] }（新しいものが先頭）
(function () {
    'use strict';
    const STYLE = `
.vh-dialog { margin: auto; width: min(92vw, 440px); max-height: 80vh; padding: 0; border: none; border-radius: 16px;
  background: #1e1f2b; color: #f2f2f6; box-shadow: 0 10px 40px rgba(0,0,0,.45); font-family: inherit; }
.vh-dialog::backdrop { background: rgba(0,0,0,.5); }
.vh-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 10px 10px 18px; border-bottom: 1px solid rgba(255,255,255,.1); }
.vh-head h2 { margin: 0; font-size: 16px; }
.vh-close { width: 36px; height: 36px; display: grid; place-items: center; border: none; border-radius: 8px; background: none; color: inherit; cursor: pointer; }
.vh-close:hover { background: rgba(255,255,255,.1); }
.vh-body { padding: 4px 18px 18px; overflow-y: auto; max-height: calc(80vh - 60px); }
.vh-body h3 { margin: 14px 0 0; font-size: 14px; }
.vh-body h3 span { font-weight: 400; font-size: 12px; opacity: .65; margin-left: 6px; }
.vh-body ul { margin: 4px 0 0; padding-left: 1.2em; font-size: 13px; line-height: 1.6; }
.vh-link { cursor: pointer; }`;
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    let dialog = null;

    function build() {
        const st = document.createElement('style');
        st.textContent = STYLE;
        document.head.appendChild(st);
        dialog = document.createElement('dialog');
        dialog.className = 'vh-dialog';
        dialog.innerHTML = '<div class="vh-head"><h2>変更の記録</h2><button type="button" class="vh-close" aria-label="閉じる">'
            + '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
            + '</button></div><div class="vh-body"></div>';
        document.body.appendChild(dialog);
        dialog.querySelector('.vh-close').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    }

    async function open(url) {
        if (!dialog) build();
        const body = dialog.querySelector('.vh-body');
        body.textContent = '読み込み中…';
        if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
        try {
            const res = await fetch(url, { cache: 'no-cache' });
            const data = await res.json();
            body.innerHTML = data.history.map((h) => `<h3>v${esc(h.version)}<span>${esc(h.date)}</span></h3><ul>${h.changes.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`).join('');
        } catch (_) {
            body.textContent = '変更の記録を読み込めませんでした。';
        }
    }

    function attach(el, url) {
        if (!el) return;
        el.classList.add('vh-link');
        el.setAttribute('role', 'button');
        el.setAttribute('tabindex', '0');
        el.setAttribute('title', '変更の記録を見る');
        el.addEventListener('click', () => open(url));
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(url); } });
    }

    window.VersionHistory = { open, attach };
})();
