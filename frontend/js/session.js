// ============================================================
// ЕДИНЫЙ МОДУЛЬ УПРАВЛЕНИЯ СЕССИЕЙ (переписан)
// ============================================================

(function() {
    'use strict';

    const SUPABASE_URL = 'https://selbolepupendprhixas.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNlbGJvbGVwdXBlbmRwcmhpeGFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI1NjQzODgsImV4cCI6MjA5ODE0MDM4OH0.UpWEr6hEs9ytnDxnaQ7Uf3d_xDQLHO-eejkIw53o7EE';
    const SESSION_CHECK_INTERVAL = 15000; // 15 секунд (быстрее реакция)

    let currentUser = null;
    let sessionCheckInterval = null;
    let isCheckingSession = false;
    let isSessionEnded = false;
    let deviceSessionId = null;
    let supabaseClient = null;

    function initSupabase() {
        if (typeof window.supabaseClient !== 'undefined' && window.supabaseClient) {
            supabaseClient = window.supabaseClient;
            return;
        }
        if (typeof window.supabase === 'undefined') {
            console.error('❌ Supabase не загружен!');
            return;
        }
        try {
            supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            window.supabaseClient = supabaseClient;
        } catch (error) {
            console.error('❌ Ошибка создания Supabase клиента:', error);
        }
    }

    function getDeviceSessionId() {
        if (deviceSessionId) return deviceSessionId;
        let sessionId = localStorage.getItem('deviceSessionId');
        if (!sessionId) {
            const ua = navigator.userAgent || '';
            const scr = window.screen.width + 'x' + window.screen.height;
            const ts = Date.now();
            const rnd = Math.random().toString(36).substring(2, 8);
            const base = btoa(ua.substring(0, 50) + scr).replace(/[^a-zA-Z0-9]/g, '').substring(0, 20);
            sessionId = 'device_' + base + '_' + ts + '_' + rnd;
            localStorage.setItem('deviceSessionId', sessionId);
        }
        deviceSessionId = sessionId;
        return deviceSessionId;
    }

    // ============================================================
    // МОДАЛКА "СЕССИЯ ЗАВЕРШЕНА" (фото 1)
    // ============================================================
    function showSessionEndedModal(reason) {
        if (isSessionEnded) return;
        isSessionEnded = true;
        localStorage.removeItem('currentUser');
        stopAutoRefresh();

        const existing = document.getElementById('sessionModal');
        if (existing) existing.remove();

        const modalHTML = `
            <div class="session-modal-overlay" id="sessionModal" style="display:flex;">
                <div class="session-modal">
                    <span class="modal-icon">🔒</span>
                    <h2 class="modal-title">Сессия завершена</h2>
                    <p class="modal-desc">${reason || 'Ваша сессия была завершена.'}</p>
                    <button class="btn-login" onclick="window.location.href='/'">🔑 Войти заново</button>
                </div>
            </div>
        `;

        if (!document.getElementById('sessionModalStyles')) {
            const styles = document.createElement('style');
            styles.id = 'sessionModalStyles';
            styles.textContent = `
                .session-modal-overlay{position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);backdrop-filter:blur(8px);z-index:10000;justify-content:center;align-items:center;}
                .session-modal{background:white;border-radius:20px;padding:40px 48px;max-width:440px;width:90%;text-align:center;box-shadow:0 24px 64px rgba(0,0,0,0.3);}
                .session-modal .modal-icon{font-size:64px;display:block;margin-bottom:12px;}
                .session-modal .modal-title{font-size:24px;font-weight:700;color:#EF4444;margin-bottom:8px;}
                .session-modal .modal-desc{color:#475569;font-size:15px;margin-bottom:24px;line-height:1.6;}
                .session-modal .btn-login{background:linear-gradient(135deg,#3B82F6,#2563EB);color:white;padding:12px 40px;border:none;border-radius:6px;font-size:16px;font-weight:600;cursor:pointer;}
            `;
            document.head.appendChild(styles);
        }

        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    // ============================================================
    // МОДАЛКА "ДОСТУП ЗАБЛОКИРОВАН" (фото 2) — для force_change
    // ============================================================
    function showBlockedModal(inviteCode) {
        if (isSessionEnded) return;
        isSessionEnded = true;
        localStorage.removeItem('currentUser');
        stopAutoRefresh();

        const existing = document.getElementById('blockedModal');
        if (existing) existing.remove();

        const code = inviteCode || '—';
        const modalHTML = `
            <div id="blockedModal" style="position:fixed;top:0;left:0;width:100%;height:100%;background:#1a1a1a;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;padding:20px;">
                <div style="font-size:80px;margin-bottom:20px;">🔒</div>
                <h1 style="color:#FCD34D;font-size:28px;margin-bottom:12px;">⚠️ Доступ заблокирован</h1>
                <p style="color:#ccc;font-size:15px;text-align:center;margin-bottom:20px;max-width:600px;">
                    Вы инициировали сброс логина и пароля.<br>Для восстановления доступа используйте пригласительный код:
                </p>
                <div style="background:#FCD34D;color:#1a1a1a;padding:20px 40px;border-radius:12px;font-size:36px;font-weight:700;letter-spacing:4px;margin-bottom:20px;">${code}</div>
                <button onclick="navigator.clipboard.writeText('${code}')" style="background:#475569;color:#fff;border:none;padding:10px 20px;border-radius:8px;font-size:14px;cursor:pointer;margin-bottom:24px;">📋 Копировать код</button>
                <div style="display:flex;gap:24px;margin-bottom:24px;font-size:13px;color:#94A3B8;flex-wrap:wrap;justify-content:center;">
                    <div><span style="background:#3B82F6;color:#fff;border-radius:4px;padding:2px 8px;margin-right:4px;">1</span> Скопируйте код</div>
                    <div><span style="background:#3B82F6;color:#fff;border-radius:4px;padding:2px 8px;margin-right:4px;">2</span> Нажмите "Выйти"</div>
                    <div><span style="background:#3B82F6;color:#fff;border-radius:4px;padding:2px 8px;margin-right:4px;">3</span> Перейдите по ссылке регистрации</div>
                    <div><span style="background:#3B82F6;color:#fff;border-radius:4px;padding:2px 8px;margin-right:4px;">4</span> Введите код и создайте новый логин/пароль</div>
                </div>
                <button onclick="window.location.href='/'" style="background:#EF4444;color:#fff;border:none;padding:14px 40px;border-radius:8px;font-size:16px;font-weight:600;cursor:pointer;">🚪 Выйти из системы</button>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    // ============================================================
    // ПРОВЕРКА СЕССИИ
    // ============================================================
    async function checkSession() {
        if (isSessionEnded) return false;
        if (isCheckingSession) return true;
        if (!supabaseClient) return true;

        isCheckingSession = true;

        const savedUser = localStorage.getItem('currentUser');
        if (!savedUser) {
            isCheckingSession = false;
            showSessionEndedModal('Пожалуйста, войдите в систему.');
            return false;
        }

        try {
            const user = JSON.parse(savedUser);

            const { data, error } = await supabaseClient
                .from('users')
                .select('id, session_version, active_session_id, is_active, force_change, invite_code')
                .eq('id', user.id)
                .single();

            if (error || !data) {
                console.warn('⚠️ Ошибка проверки сессии:', error?.message || 'Нет данных');
                isCheckingSession = false;
                return true;
            }

            // 1. Активность пользователя
            if (data.is_active === false) {
                isCheckingSession = false;
                showSessionEndedModal('Ваш аккаунт был удалён или заблокирован.');
                return false;
            }

            // 1.5. force_change → фото 2 (заблокирован + invite_code)
            if (data.force_change === true) {
                isCheckingSession = false;
                showBlockedModal(data.invite_code);
                return false;
            }

            // 2. Активная сессия (сравнение)
            if (data.active_session_id && data.active_session_id !== deviceSessionId) {
                isCheckingSession = false;
                showSessionEndedModal('Вы вошли на другом устройстве. Текущая сессия завершена.');
                return false;
            }

            // 3. Версия сессии (смена пароля)
            if (user.session_version !== undefined && data.session_version !== undefined) {
                if (data.session_version !== user.session_version) {
                    isCheckingSession = false;
                    showSessionEndedModal('Пароль или логин были изменены. Войдите заново.');
                    return false;
                }
            }

            isCheckingSession = false;
            return true;
        } catch (e) {
            isCheckingSession = false;
            return true;
        }
    }

    function loadUser() {
        const savedUser = localStorage.getItem('currentUser');
        if (!savedUser) return null;
        try {
            currentUser = JSON.parse(savedUser);
            return currentUser;
        } catch (e) {
            localStorage.removeItem('currentUser');
            return null;
        }
    }

    function logout() {
        localStorage.removeItem('currentUser');
        stopAutoRefresh();
        window.location.href = '/';
    }

    function startAutoRefresh() {
        if (sessionCheckInterval) clearInterval(sessionCheckInterval);
        sessionCheckInterval = setInterval(checkSession, SESSION_CHECK_INTERVAL);
    }

    function stopAutoRefresh() {
        if (sessionCheckInterval) {
            clearInterval(sessionCheckInterval);
            sessionCheckInterval = null;
        }
    }

    async function initSession() {
        initSupabase();
        getDeviceSessionId();

        // 1. МГНОВЕННО: если есть сохранённый пользователь — пускаем сразу
        const user = loadUser();
        if (!user) {
            window.location.href = '/';
            return false;
        }

        // 2. Сразу говорим, что всё ок (страница рендерится дальше)
        console.log('✅ Мгновенный вход (кэш):', user.name || user.login);

        // 3. Фоном проверяем сессию на сервере (не блокирует загрузку)
        //    Если сессия невалидна — покажет модалку поверх страницы.
        //    Если интернета нет — checkSession вернёт true и пустит дальше.
        setTimeout(function() {
            checkSession().catch(function(e) {
                console.warn('⚠️ Фоновая проверка сессии:', e && e.message);
            });
        }, 300);

        startAutoRefresh();
        return true;
    }

    // ============================================================
    // РЕГИСТРАЦИЯ СЕССИИ (вызывать после логина)
    // ============================================================
    async function registerSession(userId) {
        if (!supabaseClient || !userId) return false;
        try {
            const { error } = await supabaseClient
                .from('users')
                .update({ active_session_id: deviceSessionId })
                .eq('id', userId);
            if (error) {
                console.warn('⚠️ registerSession:', error.message);
                return false;
            }
            return true;
        } catch (e) {
            console.warn('⚠️ registerSession:', e);
            return false;
        }
    }

    document.addEventListener('visibilitychange', function() {
        if (document.visibilityState === 'visible' && !isSessionEnded) {
            checkSession();
        }
    });

    window.addEventListener('online', function() {
        if (!isSessionEnded) checkSession();
    });

    window.addEventListener('beforeunload', stopAutoRefresh);

    window.Session = {
        init: initSession,
        check: checkSession,
        logout: logout,
        getUser: () => currentUser || loadUser(),
        isSessionEnded: () => isSessionEnded,
        getDeviceId: () => deviceSessionId,
        showModal: showSessionEndedModal,
        showBlocked: showBlockedModal,
        registerSession: registerSession,
        supabase: () => supabaseClient
    };

    console.log('✅ Модуль сессии загружен');
})();