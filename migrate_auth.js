const { createClient } = require('@supabase/supabase-js');
const url = 'https://selbolepupendprhixas.supabase.co';
const serviceKey = process.argv[2];
if (!serviceKey || serviceKey.length < 50) {
    console.error('❌ Ключ не передан или слишком короткий. Длина:', (serviceKey || '').length);
    process.exit(1);
}
const sb = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });

async function main() {
    const { data: users, error } = await sb
        .from('users')
        .select('id, login, auth_email, password_hash, role, auth_id')
        .not('login', 'is', null);
    if (error) { console.error('Ошибка чтения users:', error); return; }
    console.log('Найдено пользователей с login:', users.length);

    for (const u of users) {
        console.log('\n→ ' + u.login + ' (' + u.auth_email + ')');
        if (!u.password_hash) { console.log('  ⚠️ нет password_hash — пропуск'); continue; }
        if (u.auth_id) { console.log('  ℹ️ уже мигрирован, auth_id =', u.auth_id); continue; }

        const { data: created, error: createErr } = await sb.auth.admin.createUser({
            email: u.auth_email,
            password_hash: u.password_hash,
            email_confirm: true,
            user_metadata: { login: u.login, role: u.role }
        });

        let authId = null;
        if (createErr) {
            if (createErr.message && createErr.message.toLowerCase().includes('already')) {
                console.log('  ℹ️ уже есть в auth — ищем');
                const { data: list } = await sb.auth.admin.listUsers();
                const found = list.users.find(x => x.email === u.auth_email);
                if (found) authId = found.id;
            } else {
                console.error('  ❌ createUser:', createErr.message);
                continue;
            }
        } else {
            authId = created.user.id;
        }

        if (!authId) { console.log('  ❌ auth_id не получен'); continue; }

        const { error: updErr } = await sb.from('users').update({ auth_id: authId }).eq('id', u.id);
        if (updErr) { console.error('  ❌ update auth_id:', updErr.message); continue; }
        console.log('  ✅ auth_id =', authId);
    }
    console.log('\n=== ГОТОВО ===');
}

main().catch(e => console.error('FATAL:', e));