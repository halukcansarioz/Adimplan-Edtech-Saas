// Kurum ve öğrenci izolasyonu testi. Migration'ları bellekteki Postgres'e (PGlite)
// uygular. Tablo izinleri bilerek tamamen açılır: veriyi yalnızca RLS korumalıdır.
// 009 canlıya uygulanmadığı için dışarıda tutulur.
// Çalıştırma: cd tests/rls && npm ci && npm test
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import fs from 'node:fs';

const dir = new URL('../../supabase/migrations/', import.meta.url);
const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(`
create role anon nologin; create role authenticated nologin;
-- Supabase defines this role before migrations grant permissions to it.
create role service_role nologin bypassrls;
create schema auth;
create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz,
  raw_user_meta_data jsonb default '{}', raw_app_meta_data jsonb default '{}');
create function auth.jwt() returns jsonb language sql stable as
  $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
create function auth.role() returns text language sql stable as $$ select auth.jwt()->>'role' $$;
grant usage on schema auth, public to anon, authenticated;
grant execute on all functions in schema auth to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;`);
for (const file of fs.readdirSync(dir).sort()) {
  if (file.startsWith('009')) continue;
  // Canlıdaki subscriptions tablosunda provider_ref yok; 021 kendisi eklemeli.
  if (file.startsWith('021')) await db.exec('alter table public.subscriptions drop column if exists provider_ref');
  await db.exec(fs.readFileSync(new URL(file, dir), 'utf8'));
}
await db.exec('grant all on all tables in schema public to authenticated');

// 037: bu geçişin ele aldığı kurallarda auth.uid()/auth.role() (select ...) içinde olmalı (geçişler yüklendikten hemen sonra).
{
  const tables = ['attendance_records', 'book_progress', 'coaching_sessions', 'daily_mood_logs', 'daily_question_logs',
    'exam_catalog', 'exam_subjects', 'exam_topics', 'memberships', 'messages', 'mistake_vault', 'notifications',
    'payment_records', 'pomodoro_sessions', 'profiles', 'student_curriculum_progress', 'students'];
  const left = (await db.query(`select tablename, policyname from pg_policies where schemaname = 'public'
    and tablename = any($1)
    and ((coalesce(qual,'') ~ 'auth\\.(uid|jwt|role)\\(\\)' and coalesce(qual,'') !~ '(?i)select auth\\.')
      or (coalesce(with_check,'') ~ 'auth\\.(uid|jwt|role)\\(\\)' and coalesce(with_check,'') !~ '(?i)select auth\\.'))`, [tables])).rows;
  globalThis.__unwrapped037 = left;
}

let failures = 0;
let checks = 0;
function check(name, ok, detail) {
  checks++;
  if (!ok) { failures++; console.log('HATA', name, detail === undefined ? '' : JSON.stringify(detail)); }
}
const one = async (sql, params) => (await db.query(sql, params)).rows[0];
const insert = async (table, row) => {
  const keys = Object.keys(row);
  return one(`insert into public.${table} (${keys}) values (${keys.map((_, i) => '$' + (i + 1))}) returning *`,
    Object.values(row));
};
async function as(userId, sql, params = []) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: userId, role: 'authenticated' })]);
  await db.exec('set role authenticated');
  try {
    const result = await db.query(sql, params);
    return { rows: result.rows, affected: result.affectedRows };
  } catch (error) {
    return { error: error.message };
  } finally {
    await db.exec('reset role');
  }
}

const user = (n) => `00000000-0000-0000-0000-0000000000${n}`;
const U = { ownerA: user('a0'), coachA: user('a1'), studentA: user('a2'), peerA: user('a3'),
  ownerB: user('b0'), studentB: user('b2') };
for (const [name, id] of Object.entries(U)) {
  await db.query('insert into auth.users(id, email) values ($1, $2)', [id, `${name}@t.com`]);
  await insert('profiles', { id, full_name: name });
}
const A = (await insert('tenants', { name: 'A', slug: 'a' })).id;
const B = (await insert('tenants', { name: 'B', slug: 'b' })).id;
for (const [tenant_id, name, role] of [[A, 'ownerA', 'owner'], [A, 'coachA', 'coach'], [A, 'studentA', 'student'],
  [A, 'peerA', 'student'], [B, 'ownerB', 'owner'], [B, 'studentB', 'student']]) {
  await insert('memberships', { tenant_id, user_id: U[name], role });
}

// A kurumuna, studentA'ya ait birer satır.
const t = { tenant_id: A };
const own = { tenant_id: A, student_id: U.studentA };
const record = (await insert('students', { ...t, user_id: U.studentA, full_name: 'studentA' })).id;
const subject = (await insert('exam_subjects', { name: 'Test', code: 'TEST-RLS' })).id;
const topic = (await insert('exam_topics', { subject_id: subject, name: 'Konu' })).id;
const attempt = (await insert('exam_attempts', { tenant_id: A, student_id: record, exam_name: 'D1' })).id;
await insert('study_tasks', { tenant_id: A, student_id: record, title: 'Görev' });
await insert('exam_topic_stats', { tenant_id: A, student_id: record, attempt_id: attempt, topic_id: topic });
await insert('pomodoro_sessions', { ...own, duration_minutes: 25 });
await insert('mistake_vault', { ...own, question_note: 'not' });
const rows = {};
async function seed(table, base) {
  // Zorunlu ve varsayılanı olmayan kalan sütunları türüne göre doldurur.
  const columns = (await db.query(`
    select a.attname as name, format_type(a.atttypid, null) as type,
      (select pg_get_constraintdef(c.oid) from pg_constraint c
        where c.conrelid = a.attrelid and c.contype = 'c' and c.conkey = array[a.attnum] limit 1) as rule
    from pg_attribute a
    where a.attrelid = ('public.' || $1)::regclass and a.attnum > 0 and not a.attisdropped
      and a.attnotnull and not a.atthasdef`, [table])).rows;
  const row = { ...base };
  for (const c of columns) {
    if (c.name in row) continue;
    const allowed = c.rule && /'([^']*)'/.exec(c.rule);
    if (allowed) row[c.name] = allowed[1];
    else if (/int|numeric/.test(c.type)) row[c.name] = 1;
    else if (c.type === 'boolean') row[c.name] = false;
    else if (c.type === 'date') row[c.name] = '2026-01-01';
    else if (c.type.startsWith('timestamp')) row[c.name] = '2026-01-01T10:00:00Z';
    else if (c.type === 'uuid') throw new Error(`${table}.${c.name} için test verisi tanımlayın`);
    else row[c.name] = 'test';
  }
  rows[table] = await insert(table, row);
  return rows[table];
}
for (const table of ['daily_question_logs', 'daily_mood_logs', 'book_progress', 'attendance_records']) {
  await seed(table, own);
}
const progress = (await seed('student_curriculum_progress', own)).id;
const session = (await seed('coaching_sessions', { ...own, coach_id: U.coachA })).id;
const payment = (await seed('payment_records', own)).id;
await seed('coaching_session_notes', { ...t, session_id: session });
await seed('curriculum_progress_notes', { ...t, progress_id: progress });
await seed('payment_record_notes', { ...t, payment_id: payment });
await seed('class_groups', t);
await seed('task_templates', t);
await seed('announcements', { ...t, target_role: 'coach' });
await seed('institution_announcements', { ...t, author_id: U.ownerA, title: 'Duyuru', body: 'Metin', audience: 'all' });
await seed('messages', { ...t, sender_id: U.studentA, recipient_id: U.ownerA });
await seed('organization_requests', { user_id: U.ownerA, tenant_id: A });
await seed('invitations', { ...t, email: 'x@t.com', invited_by: U.ownerA, token_hash: new Uint8Array([1]) });
await seed('subscriptions', t);
await seed('student_invites', { ...t, token: 'test-invite-a', coach_id: U.coachA });
await seed('attendance_logs', { ...own, coach_id: U.coachA });
await insert('subscriptions', { tenant_id: B });
await insert('student_invites', { tenant_id: B, token: 'test-invite-b', coach_id: U.ownerB });
await insert('attendance_logs', { tenant_id: B, student_id: U.ownerB, coach_id: U.ownerB });
await seed('coach_student_messages', { ...own, sender_role: 'coach', sender_name: 'Koc A', body: 'Merhaba A' });
await insert('coach_student_messages', { tenant_id: B, student_id: U.ownerB, sender_role: 'coach', sender_name: 'Koc B', body: 'Merhaba B' });
await seed('billing_events', {
  ...t, provider: 'test', provider_event_id: 'seed-event', event_type: 'test', payload_sha256: 'a'.repeat(64),
});
await seed('parent_student_links', { ...t, student_id: record, parent_email: 'parent@t.com' });
await seed('student_topic_progress', { ...t, student_id: record, subject: 'Matematik', topic: 'Seed konu' });
await seed('student_goals', { ...t, student_id: record, title: 'Seed hedef', target_value: 100 });
await seed('student_resources', { ...t, student_id: record, title: 'Seed kitap', total_units: 10 });
await seed('student_wrong_entries', { ...t, student_id: record, subject: 'Mat', topic: 'Seed', solved_count: 10, wrong_count: 2 });

await seed('student_private_notes', { ...t, student_id: record, body: 'gizli not' });
await seed('student_extra_work', { ...t, student_id: record, subject: 'Mat', question_count: 10 });
await seed('student_exam_targets', { ...t, student_id: record, exam_type: 'TYT', target_net: 80 });
await seed('notifications', {
  ...t, recipient_user_id: U.studentA, student_id: record,
  notification_type: 'task_assigned', title: 'Görev atandı', dedupe_key: 'seed-task-assigned',
});
await seed('audit_logs', {
  ...t, actor_id: U.coachA, actor_role: 'coach', action: 'INSERT', entity_table: 'study_tasks',
});
const unprotected = (await db.query(`select relname from pg_class
  where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`)).rows;
check('her tabloda RLS açık', unprotected.length === 0, unprotected);

// Yeni bir tenant_id'li tablo eklenirse otomatik denetlenir; verisi yoksa test kalır.
const tables = (await db.query(`select c.relname as name from pg_class c
  join pg_attribute a on a.attrelid = c.oid and a.attname = 'tenant_id' and not a.attisdropped
  where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' order by 1`)).rows.map((r) => r.name);

// Yalnızca RPC üzerinden erişilen tablolar; personel de doğrudan göremez.
const rpcOnly = ['invitations', 'organization_requests', 'billing_events'];
// Yalnızca öğrencinin kendisinin okuyabildiği tablolar; kurum personeli bile okuyamaz.
const staffBlind = ['student_private_notes'];

for (const table of tables) {
  const count = `select count(*)::int as n from public.${table} where tenant_id = $1`;
  const total = (await one(count, [A])).n;
  check(`${table}: test verisi var`, total > 0);
  if (!rpcOnly.includes(table) && !staffBlind.includes(table)) {
    const staff = await as(U.ownerA, count, [A]);
    check(`${table}: kendi kurum sahibi görür`, staff.rows?.[0].n === total, staff);
  }
  const columns = (await db.query(`select attname from pg_attribute where attrelid = ('public.' || $1)::regclass
    and attnum > 0 and not attisdropped and attgenerated = ''`, [table])).rows.map((r) => r.attname);
  const copy = (await one(`select to_jsonb(x) as row from public.${table} x where tenant_id = $1 limit 1`, [A])).row;
  if ('id' in copy) copy.id = crypto.randomUUID();

  for (const outsider of ['ownerB', 'studentB']) {
    const read = await as(U[outsider], count, [A]);
    check(`${table}: ${outsider} okuyamaz`, read.rows?.[0].n === 0, read);
    const update = await as(U[outsider], `update public.${table} set tenant_id = tenant_id where tenant_id = $1`, [A]);
    check(`${table}: ${outsider} güncelleyemez`, !update.error && update.affected === 0, update);
    const remove = await as(U[outsider], `delete from public.${table} where tenant_id = $1`, [A]);
    check(`${table}: ${outsider} silemez`, !remove.error && remove.affected === 0, remove);
    const add = await as(U[outsider], `insert into public.${table} (${columns})
      select ${columns} from jsonb_populate_record(null::public.${table}, $1::jsonb)`, [JSON.stringify(copy)]);
    check(`${table}: ${outsider} ekleyemez`, add.error?.includes('row-level security'), add);
  }
  check(`${table}: satır sayısı değişmedi`, (await one(count, [A])).n === total);

  // Aynı kurumdaki başka öğrenci, kişisel ve personele özel kayıtları göremez.
  if (!['memberships', 'class_groups'].includes(table)) {
    const peer = await as(U.peerA, count, [A]);
    check(`${table}: aynı kurumdaki başka öğrenci göremez`, peer.rows?.[0].n === 0, peer);
  }
}

const ids = (result) => result.rows?.map((r) => r.id).sort();
const expected = (...names) => names.map((n) => U[n]).sort();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let result = await as(U.peerA, 'select user_id as id from public.memberships');
check('öğrenci üye listesinde yalnızca kendisini ve personeli görür',
  same(ids(result), expected('peerA', 'ownerA', 'coachA')), result);
result = await as(U.peerA, 'select id from public.profiles');
check('öğrenci yalnızca kendi ve personel profillerini görür',
  same(ids(result), expected('peerA', 'ownerA', 'coachA')), result);
result = await as(U.coachA, 'select id from public.profiles');
check('koç kendi kurumundaki herkesi, yalnızca onları görür',
  same(ids(result), expected('ownerA', 'coachA', 'studentA', 'peerA')), result);
result = await as(U.ownerB, 'select id from public.tenants');
check('kurum sahibi yalnızca kendi kurumunu görür', same(ids(result), [B]), result);
result = await as(U.ownerB, 'select count(*)::int as n from public.student_topic_heatmap where tenant_id = $1', [A]);
check('ısı haritası görünümü kurum dışına veri vermez', result.rows?.[0].n === 0, result);

// Gerçek izinlerle (013): öğrenci yalnızca kendi adına ve kendi kurumuna kayıt ekler.
await db.exec(fs.readFileSync(new URL('013_student_log_grants.sql', dir), 'utf8'));
const logs = {
  pomodoro_sessions: 'insert into public.pomodoro_sessions (tenant_id, student_id, duration_minutes) values ($1, $2, 25)',
  daily_question_logs: "insert into public.daily_question_logs (tenant_id, student_id, subject) values ($1, $2, 'Mat')",
};
for (const [table, sql] of Object.entries(logs)) {
  result = await as(U.studentA, sql, [A, U.studentA]);
  check(`${table}: öğrenci kendi kaydını ekler`, !result.error, result);
  for (const [name, tenant, student] of [['başkasının adına', A, U.peerA], ['başka kuruma', B, U.studentA]]) {
    result = await as(U.studentA, sql, [tenant, student]);
    check(`${table}: ${name} ekleyemez`, result.error?.includes('row-level security'), result);
  }
  result = await as(U.coachA, `select count(*)::int as n from public.${table} where student_id = $1`, [U.studentA]);
  check(`${table}: koç öğrencisinin kaydını görür`, result.rows?.[0].n === 2, result);
  for (const verb of [`delete from public.${table}`, `update public.${table} set tenant_id = tenant_id`]) {
    result = await as(U.studentA, verb);
    check(`${table}: güncelleme ve silme izni yok`, result.error?.includes('permission denied'), result);
  }
}

// Bulut yedeği (014): yalnızca personel, yalnızca kendi yedeği.
const push = (who, key, data = '{"v":1}') =>
  as(U[who], 'select public.push_workspace_snapshot($1, $2::jsonb)', [key, data]);
const pull = (who, key) => as(U[who], 'select payload from public.pull_workspace_snapshot($1)', [key]);
const key = (n) => `ws-${String(n).padStart(24, '0')}`;
for (const fn of ['push_workspace_snapshot(text, jsonb)', 'pull_workspace_snapshot(text)']) {
  const row = await one("select has_function_privilege('anon', $1, 'execute') as allowed", [`public.${fn}`]);
  check(`yedek: giriş yapmayan ${fn} çağıramaz`, row.allowed === false);
}
result = await push('studentA', key(1));
check('yedek: öğrenci yedekleyemez', result.error?.includes('not_allowed'), result);
result = await push('coachA', key(1));
check('yedek: koç yedekler', !result.error, result);
result = await push('coachA', key(1), '{"v":2}');
check('yedek: koç kendi yedeğini günceller', !result.error, result);
result = await pull('coachA', key(1));
check('yedek: koç kendi yedeğini çeker', result.rows?.[0]?.payload.v === 2, result);
for (const other of ['ownerA', 'ownerB', 'studentA']) {
  result = await pull(other, key(1));
  check(`yedek: ${other} başkasının yedeğini okuyamaz`, result.rows?.length === 0, result);
  result = await push(other, key(1), '{"v":9}');
  check(`yedek: ${other} başkasının yedeğine yazamaz`, result.error?.includes('not_allowed'), result);
}
for (let n = 2; n <= 5; n++) await push('coachA', key(n));
result = await push('coachA', key(6));
check('yedek: hesap başına en fazla 5 anahtar', result.error?.includes('too_many_snapshots'), result);
result = await push('coachA', key(5));
check('yedek: sınırda mevcut anahtar güncellenir', !result.error, result);

// KVKK kayıtları (015): herkes yalnızca kendininkini görür; talepleri platform yöneticisi sonuçlandırır.
async function asAdmin(sql, params = []) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U.ownerB, role: 'authenticated', app_metadata: { platform_admin: true } })]);
  await db.exec('set role authenticated');
  try { return { rows: (await db.query(sql, params)).rows }; } catch (e) { return { error: e.message }; }
  finally { await db.exec('reset role'); }
}
const feedback = await insert('product_feedback', {
  user_id: U.studentA, category: 'Genel Görüş', message: 'Haftalık planı kolay buldum', page_path: '/app.html',
});
result = await as(U.studentA, 'select id from public.product_feedback where id = $1', [feedback.id]);
check('geri bildirim: gönderen kendi kaydını görür', result.rows?.length === 1, result);
result = await as(U.studentA,
  `insert into public.product_feedback (user_id, category, message) values ($1, 'Genel Görüş', 'x') returning id`,
  [U.studentA]);
check('geri bildirim: oturum sahibi kayıt gönderebilir', result.rows?.length === 1, result);
result = await as(U.studentB, 'select id from public.product_feedback where id = $1', [feedback.id]);
check('geri bildirim: başka kullanıcı kaydı göremez', result.rows?.length === 0, result);
result = await as(U.studentB,
  `insert into public.product_feedback (user_id, category, message) values ($1, 'Genel Görüş', 'x')`, [U.studentA]);
check('geri bildirim: başka kullanıcı adına kayıt oluşturamaz', Boolean(result.error), result);
result = await as(U.studentA,
  `insert into public.product_feedback (user_id, category, message) values ($1, 'Geçersiz', 'x')`, [U.studentA]);
check('geri bildirim: bilinmeyen kategori kabul edilmez', Boolean(result.error), result);
result = await asAdmin('select id from public.product_feedback where id = $1', [feedback.id]);
check('geri bildirim: platform yöneticisi kayıtları inceler', result.rows?.length === 1, result);
await db.exec('set role anon');
const anonFeedback = await db.query('select * from public.product_feedback').then(() => null, (e) => e.message);
await db.exec('reset role');
check('geri bildirim: anonim kullanıcı okuyamaz', anonFeedback?.includes('permission denied'), anonFeedback);
for (const fn of ['record_consent(text, timestamptz)', 'create_data_request(text, text)', 'list_data_requests()',
  'resolve_data_request(uuid, text, text)', 'my_consents()', 'my_data_requests()', 'cancel_data_request(uuid)']) {
  const row = await one("select has_function_privilege('anon', $1, 'execute') as allowed", [`public.${fn}`]);
  check(`kvkk: giriş yapmayan ${fn} çağıramaz`, row.allowed === false);
}
for (let i = 0; i < 2; i++) await as(U.peerA, "select public.record_consent('v1', now() + interval '1 day')");
result = await as(U.peerA, 'select * from public.my_consents()');
check('kvkk: aynı sürüm bir kez kaydedilir', result.rows?.length === 1, result);
check('kvkk: gelecekteki onay zamanı yok sayılır',
  (await one('select claimed_accepted_at as t from public.consent_records where user_id = $1', [U.peerA])).t === null);
result = await as(U.ownerA, 'select * from public.my_consents()');
check('kvkk: başkasının onayı görünmez', result.rows?.length === 0, result);
for (const table of ['consent_records', 'data_requests']) {
  await db.exec(`revoke all on public.${table} from authenticated`);
  result = await as(U.ownerA, `select * from public.${table}`);
  check(`kvkk: ${table} doğrudan okunamaz`, result.error?.includes('permission denied'), result);
}
await as(U.peerA, "select public.create_data_request('delete', 'silin')");
result = await as(U.peerA, "select public.create_data_request('delete')");
check('kvkk: aynı türde ikinci bekleyen talep olmaz', result.error?.includes('already_pending'), result);
const requestId = (await as(U.peerA, 'select id from public.my_data_requests()')).rows[0].id;
result = await as(U.ownerA, 'select * from public.my_data_requests()');
check('kvkk: başkasının talebi görünmez', result.rows?.length === 0, result);
result = await as(U.ownerA, 'select public.cancel_data_request($1)', [requestId]);
check('kvkk: başkasının talebi iptal edilemez', result.error?.includes('not_allowed'), result);
for (const sql of ['select * from public.list_data_requests()',
  `select public.resolve_data_request('${requestId}', 'completed')`]) {
  result = await as(U.ownerA, sql);
  check('kvkk: kurum sahibi platform yöneticisi değildir', result.error?.includes('not_allowed'), result);
}
result = await asAdmin('select * from public.list_data_requests()');
check('kvkk: platform yöneticisi bekleyen talebi görür', result.rows?.[0]?.email === 'peerA@t.com', result);
result = await asAdmin("select public.resolve_data_request($1, 'rejected', ' ')", [requestId]);
check('kvkk: ret gerekçesiz olmaz', result.error?.includes('note_required'), result);
await db.query('delete from auth.users where id = $1', [U.peerA]);
const kept = await one('select user_id, status from public.data_requests where id = $1', [requestId]);
check('kvkk: hesap silinince talep kaydı kimliksiz kalır', kept?.user_id === null, kept);
result = await asAdmin("select public.resolve_data_request($1, 'completed')", [requestId]);
check('kvkk: silinen hesabın talebi sonuçlandırılır', !result.error, result);
check('kvkk: tamamlanan silme talebinde açıklama temizlenir',
  (await one('select details from public.data_requests where id = $1', [requestId])).details === null);

// 016: görev izinleri. Test başında tüm izinler açıldığı için migration yeniden uygulanır.
await db.exec(fs.readFileSync(new URL('016_study_task_grants.sql', dir), 'utf8'));
await db.exec(fs.readFileSync(new URL('016_study_task_grants.sql', dir), 'utf8'));
const mine = (await one('select id from public.students where tenant_id = $1 and user_id = $2', [A, U.studentA])).id;
const stranger = (await insert('students', { tenant_id: B, user_id: U.studentB, full_name: 'studentB' })).id;
const add = 'insert into public.study_tasks (tenant_id, student_id, title) values ($1, $2, $3) returning *';
result = await as(U.coachA, add, [A, mine, 'Paragraf 20 soru']);
const task = result.rows?.[0];
check('görev: koç kendi öğrencisine görev verir', task?.coach_id === U.coachA && task?.status === 'pending', result);
result = await as(U.coachA, 'insert into public.study_tasks (tenant_id, student_id, title, coach_id) values ($1,$2,$3,$4)',
  [A, mine, 'x', U.ownerA]);
check('görev: veren kişi istemciden yazılamaz', result.error?.includes('permission denied'), result);
for (const [who, tenant, student, label] of [[U.studentA, A, mine, 'öğrenci kendine görev ekleyemez'],
  [U.ownerB, A, mine, 'başka kurum görev ekleyemez'], [U.coachA, A, stranger, 'başka kurumun öğrencisine verilemez'],
  [U.coachA, B, stranger, 'koç başka kuruma yazamaz']]) {
  result = await as(who, add, [tenant, student, 'x']);
  check(`görev: ${label}`, Boolean(result.error), result);
}
result = await as(U.coachA, add, [A, mine, '   ']);
check('görev: boş başlık reddedilir', Boolean(result.error), result);
result = await as(U.coachA, add, [A, mine, 'x'.repeat(201)]);
check('görev: çok uzun başlık reddedilir', Boolean(result.error), result);
const seen = 'select id from public.study_tasks where id = $1';
result = await as(U.studentA, seen, [task.id]);
check('görev: öğrenci kendi görevini görür', result.rows?.length === 1, result);
for (const who of [U.studentB, U.ownerB]) {
  result = await as(who, seen, [task.id]);
  check('görev: başka kurum göremez', result.rows?.length === 0, result);
}
const other = (await insert('students', { tenant_id: A, full_name: 'hesapsız' })).id;
const otherTask = (await as(U.coachA, add, [A, other, 'Başka öğrencinin görevi'])).rows[0].id;
result = await as(U.studentA, seen, [otherTask]);
check('görev: öğrenci aynı kurumdaki başkasının görevini göremez', result.rows?.length === 0, result);
const finish = "update public.study_tasks set status = 'completed' where id = $1 returning status";
result = await as(U.studentA, finish, [task.id]);
check('görev: öğrenci kendi görevini tamamlar', result.rows?.[0]?.status === 'completed', result);
for (const [who, id] of [[U.studentA, otherTask], [U.studentB, task.id], [U.ownerB, task.id]]) {
  result = await as(who, finish, [id]);
  check('görev: başkasının görevi güncellenemez', result.rows?.length === 0, result);
}
result = await as(U.studentA, "update public.study_tasks set title = 'değişti' where id = $1", [task.id]);
check('görev: öğrenci başlığı değiştiremez', result.error?.includes('only the status column'), result);
result = await as(U.coachA, 'update public.study_tasks set student_id = $2 where id = $1', [task.id, other]);
check('görev: görev başka öğrenciye taşınamaz', result.error?.includes('permission denied'), result);
for (const who of [U.studentA, U.ownerB]) {
  await as(who, 'delete from public.study_tasks where id = $1', [task.id]);
  check('görev: öğrenci ve başka kurum silemez', Boolean(await one(seen, [task.id])));
}
result = await as(U.coachA, 'delete from public.study_tasks where id = $1', [task.id]);
check('görev: koç siler', !result.error && !(await one(seen, [task.id])), result);
result = await as(U.coachA, 'truncate public.study_tasks');
check('görev: truncate yetkisi yok', result.error?.includes('permission denied'), result);
await db.exec('set role anon');
const anonRead = await db.query('select * from public.study_tasks').then(() => null, (e) => e.message);
await db.exec('reset role');
check('görev: giriş yapmayan okuyamaz', anonRead?.includes('permission denied'), anonRead);

// 017: deneme netleri. 016'da olduğu gibi gerçek izinler için migration yeniden uygulanır.
await db.exec(fs.readFileSync(new URL('017_exam_attempts_students.sql', dir), 'utf8'));
await db.exec(fs.readFileSync(new URL('017_exam_attempts_students.sql', dir), 'utf8'));
const addExam = `insert into public.exam_attempts (tenant_id, student_id, exam_name, exam_type, exam_date, total_net)
  values ($1, $2, $3, $4, '2026-11-28', $5) returning *`;
result = await as(U.coachA, addExam, [A, mine, 'TYT 1', 'TYT', 81.25]);
const exam = result.rows?.[0];
check('deneme: koç kendi öğrencisine net girer', Number(exam?.total_net) === 81.25, result);
result = await as(U.coachA, addExam, [A, other, 'LGS 1', 'LGS', -3.5]);
const otherExam = result.rows?.[0]?.id;
check('deneme: hesabı olmayan öğrenciye eksi net girilebilir', Boolean(otherExam), result);
for (const [who, tenant, student, label] of [[U.studentA, A, mine, 'öğrenci net ekleyemez'],
  [U.ownerB, A, mine, 'başka kurum ekleyemez'], [U.coachA, A, stranger, 'başka kurumun öğrencisine girilemez'],
  [U.coachA, B, stranger, 'koç başka kuruma yazamaz'], [U.coachA, A, U.studentA, 'profil kimliği kabul edilmez']]) {
  result = await as(who, addExam, [tenant, student, 'x', 'TYT', 1]);
  check(`deneme: ${label}`, Boolean(result.error), result);
}
for (const [name, type, net, label] of [['  ', 'TYT', 1, 'boş ad'], ['x'.repeat(121), 'TYT', 1, 'uzun ad'],
  ['x', 'SAT', 1, 'bilinmeyen tür'], ['x', 'TYT', 201, 'çok yüksek net'], ['x', 'TYT', -101, 'çok düşük net'],
  ['x', 'TYT', 'NaN', 'sayı olmayan net']]) {
  result = await as(U.coachA, addExam, [A, mine, name, type, net]);
  check(`deneme: ${label} reddedilir`, Boolean(result.error), result);
}
const seenExam = 'select id from public.exam_attempts where id = $1';
result = await as(U.studentA, seenExam, [exam.id]);
check('deneme: öğrenci kendi netini görür', result.rows?.length === 1, result);
for (const [who, id, label] of [[U.studentA, otherExam, 'aynı kurumdaki başka öğrencinin neti'],
  [U.studentB, exam.id, 'başka kurumun öğrencisi'], [U.ownerB, exam.id, 'başka kurum sahibi']]) {
  result = await as(who, seenExam, [id]);
  check(`deneme: ${label} görünmez`, result.rows?.length === 0, result);
}
for (const who of [U.studentA, U.coachA]) {
  result = await as(who, 'update public.exam_attempts set total_net = 100 where id = $1', [exam.id]);
  check('deneme: net güncelleme yetkisi yok', result.error?.includes('permission denied'), result);
}
for (const who of [U.studentA, U.ownerB]) {
  await as(who, 'delete from public.exam_attempts where id = $1', [exam.id]);
  check('deneme: öğrenci ve başka kurum silemez', Boolean(await one(seenExam, [exam.id])));
}
result = await as(U.coachA, 'delete from public.exam_attempts where id = $1', [exam.id]);
check('deneme: koç siler', !result.error && !(await one(seenExam, [exam.id])), result);
for (const sql of ['truncate public.exam_attempts', 'select * from public.exam_topic_stats',
  'select * from public.student_topic_heatmap']) {
  result = await as(U.coachA, sql);
  check(`deneme: yetki yok (${sql})`, result.error?.includes('permission denied'), result);
}
await db.exec('set role anon');
const anonExam = await db.query('select * from public.exam_attempts').then(() => null, (e) => e.message);
await db.exec('reset role');
check('deneme: giriş yapmayan okuyamaz', anonExam?.includes('permission denied'), anonExam);

// 018: koç–öğrenci mesajları.
await db.exec(fs.readFileSync(new URL('018_private_messages.sql', dir), 'utf8'));
await db.exec(fs.readFileSync(new URL('018_private_messages.sql', dir), 'utf8'));
const send = 'insert into public.messages (tenant_id, sender_id, recipient_id, body) values ($1, $2, $3, $4)';
const find = 'select id from public.messages where body = $1';
result = await as(U.coachA, send, [A, U.coachA, U.studentA, 'koçtan']);
check('mesaj: koç öğrencisine yazar', !result.error, result);
result = await as(U.studentA, send, [A, U.studentA, U.coachA, 'öğrenciden']);
check('mesaj: öğrenci koçuna yazar', !result.error, result);
const note = (await one(find, ['koçtan'])).id;
for (const who of [U.coachA, U.studentA]) {
  result = await as(who, find, ['koçtan']);
  check('mesaj: taraflar görür', result.rows?.length === 1, result);
}
for (const [who, label] of [[U.ownerA, 'kurum sahibi'], [U.ownerB, 'başka kurum sahibi'],
  [U.studentB, 'başka kurum öğrencisi']]) {
  result = await as(who, find, ['koçtan']);
  check(`mesaj: ${label} başkasının yazışmasını göremez`, result.rows?.length === 0, result);
}
const mate = user('a4');
await db.query('insert into auth.users(id, email) values ($1, $2)', [mate, 'mate@t.com']);
await insert('profiles', { id: mate, full_name: 'mate' });
await insert('memberships', { tenant_id: A, user_id: mate, role: 'student' });
await insert('students', { tenant_id: A, user_id: mate, full_name: 'mate' });
result = await as(mate, find, ['koçtan']);
check('mesaj: aynı kurumdaki başka öğrenci göremez', result.rows?.length === 0, result);
for (const [who, values, label] of [
  [U.ownerA, [A, U.coachA, U.studentA, 'x'], 'sahip başkasının adına yazamaz'],
  [U.studentA, [A, U.coachA, U.studentA, 'x'], 'öğrenci koç adına yazamaz'],
  [U.studentA, [A, U.studentA, mate, 'x'], 'öğrenci öğrenciye yazamaz'],
  [U.coachA, [A, U.coachA, U.ownerA, 'x'], 'personel arası yazışma kapalı'],
  [U.coachA, [A, U.coachA, U.studentB, 'x'], 'başka kurumun öğrencisine yazılamaz'],
  [U.ownerB, [A, U.ownerB, U.studentA, 'x'], 'başka kurum bu kuruma yazamaz'],
  [U.studentB, [B, U.studentB, U.coachA, 'x'], 'başka kurumun koçuna yazılamaz'],
  [U.coachA, [A, U.coachA, U.coachA, 'x'], 'kendine yazılamaz'],
  [U.coachA, [A, U.coachA, null, 'x'], 'alıcısız (toplu) mesaj yok'],
  [U.coachA, [A, U.coachA, U.studentA, '   '], 'boş mesaj reddedilir'],
  [U.coachA, [A, U.coachA, U.studentA, 'x'.repeat(2001)], 'çok uzun mesaj reddedilir']]) {
  result = await as(who, send, values);
  check(`mesaj: ${label}`, Boolean(result.error), result);
}
for (const column of ['created_at', 'read_at', 'is_broadcast']) {
  const value = column === 'is_broadcast' ? 'true' : "'2020-01-01'";
  result = await as(U.coachA, `insert into public.messages (tenant_id, sender_id, recipient_id, body, ${column})
    values ($1, $2, $3, 'x', ${value})`, [A, U.coachA, U.studentA]);
  check(`mesaj: ${column} istemciden yazılamaz`, result.error?.includes('permission denied'), result);
}
const markRead = 'update public.messages set read_at = now() where id = $1 returning id';
for (const who of [U.coachA, U.ownerA, mate, U.ownerB]) {
  result = await as(who, markRead, [note]);
  check('mesaj: yalnızca alıcı okundu işaretler', result.rows?.length === 0, result);
}
result = await as(U.studentA, markRead, [note]);
check('mesaj: alıcı okundu işaretler', result.rows?.length === 1, result);
for (const who of [U.coachA, U.studentA, U.ownerA]) {
  for (const sql of ["update public.messages set body = 'değişti'", 'delete from public.messages', 'truncate public.messages']) {
    result = await as(who, sql);
    check(`mesaj: yetki yok (${sql})`, result.error?.includes('permission denied'), result);
  }
}
await db.query('delete from public.memberships where tenant_id = $1 and user_id = $2', [A, U.coachA]);
result = await as(U.coachA, find, ['koçtan']);
check('mesaj: kurumdan çıkarılan koç eski yazışmayı göremez', result.rows?.length === 0, result);
result = await as(U.studentA, send, [A, U.studentA, U.coachA, 'x']);
check('mesaj: kurumdan çıkarılan koça yazılamaz', Boolean(result.error), result);
await db.exec('set role anon');
const anonMessages = await db.query('select * from public.messages').then(() => null, (e) => e.message);
const anonProbe = await db.query('select public.is_student_account($1, $2)', [A, U.studentA]).then(() => null, (e) => e.message);
await db.exec('reset role');
check('mesaj: giriş yapmayan okuyamaz', anonMessages?.includes('permission denied'), anonMessages);
check('mesaj: giriş yapmayan öğrenci sorgulayamaz', anonProbe?.includes('permission denied'), anonProbe);

// Destek e-postası (019): herkes yalnızca adresi okur; yalnızca platform yöneticisi değiştirir.
await db.exec('set role anon');
const anonSupport = await db.query('select email from public.support_settings').then((r) => r.rows, (e) => e.message);
const anonSupportAll = await db.query('select * from public.support_settings').then(() => null, (e) => e.message);
const anonSupportWrite = await db.query("update public.support_settings set email = 'x@y.com'").then(() => null, (e) => e.message);
await db.exec('reset role');
check('destek: giriş yapmayan adresi okur', anonSupport?.[0]?.email === 'halukcansarioz19@gmail.com', anonSupport);
check('destek: diğer sütunlar kapalı', anonSupportAll?.includes('permission denied'), anonSupportAll);
check('destek: giriş yapmayan yazamaz', anonSupportWrite?.includes('permission denied'), anonSupportWrite);
const anonSet = await one("select has_function_privilege('anon', 'public.set_support_email(text)', 'execute') as allowed");
check('destek: giriş yapmayan değiştirme işlevini çağıramaz', anonSet.allowed === false);
const setSupport = 'select public.set_support_email($1) as email';
for (const who of [U.ownerA, U.coachA, U.studentA]) {
  result = await as(who, setSupport, ['kotu@example.com']);
  check('destek: yönetici olmayan değiştiremez', result.error?.includes('not_allowed'), result);
  // Test tüm tablo izinlerini açtığı için burada yazmayı yalnızca RLS engeller.
  result = await as(who, "update public.support_settings set email = 'kotu@example.com' returning email");
  check('destek: tabloya doğrudan yazılamaz', Boolean(result.error) || result.rows?.length === 0, result);
  result = await as(who, 'delete from public.support_settings returning email');
  check('destek: kayıt silinemez', Boolean(result.error) || result.rows?.length === 0, result);
}
for (const bad of ['', 'yok', 'a@b', 'a@b.com?cc=c@d.com', 'a@b.com, c@d.com', `${'a'.repeat(250)}@b.com`, null]) {
  result = await asAdmin(setSupport, [bad]);
  check('destek: geçersiz adres reddedilir', result.error?.includes('invalid_email'), [bad, result]);
}
result = await asAdmin(setSupport, ['  yeni@example.com ']);
check('destek: yönetici değiştirir', result.rows?.[0]?.email === 'yeni@example.com', result);
const saved = await db.query('select email, updated_by from public.support_settings');
check('destek: tek satır kalır, değiştiren kaydedilir',
  saved.rows.length === 1 && saved.rows[0].email === 'yeni@example.com' && saved.rows[0].updated_by === U.ownerB, saved.rows);

// Site içeriği (020): herkes okur; yalnızca platform yöneticisi, denetlenmiş biçimde değiştirir.
await db.exec('set role anon');
const anonContent = await db.query('select content from public.site_content').then((r) => r.rows, (e) => e.message);
const anonContentMeta = await db.query('select updated_by from public.site_content').then(() => null, (e) => e.message);
const anonContentWrite = await db.query("update public.site_content set content = '{}'").then(() => null, (e) => e.message);
await db.exec('reset role');
check('içerik: giriş yapmayan okur', anonContent?.length === 1 && JSON.stringify(anonContent[0].content) === '{}', anonContent);
check('içerik: diğer sütunlar kapalı', anonContentMeta?.includes('permission denied'), anonContentMeta);
check('içerik: giriş yapmayan yazamaz', anonContentWrite?.includes('permission denied'), anonContentWrite);
const anonContentSet = await one("select has_function_privilege('anon', 'public.set_site_content(jsonb)', 'execute') as allowed");
check('içerik: giriş yapmayan değiştirme işlevini çağıramaz', anonContentSet.allowed === false);
const setContent = 'select public.set_site_content($1::jsonb) as content';
for (const who of [U.ownerA, U.coachA, U.studentA]) {
  result = await as(who, setContent, ['{"whatsapp":"905000000000"}']);
  check('içerik: yönetici olmayan değiştiremez', result.error?.includes('not_allowed'), result);
  result = await as(who, "update public.site_content set content = '{}' returning content");
  check('içerik: tabloya doğrudan yazılamaz', Boolean(result.error) || result.rows?.length === 0, result);
  result = await as(who, 'delete from public.site_content returning content');
  check('içerik: kayıt silinemez', Boolean(result.error) || result.rows?.length === 0, result);
}
const faq = { q: 'Soru?', a: 'Cevap.' };
const badContents = [
  null, [], 'x', { extra: 1 }, { texts: [] }, { texts: { 'a b': 'x' } }, { texts: { heroTitle: 5 } },
  { texts: { heroTitle: 'x'.repeat(601) } }, { hidden: {} }, { hidden: ['yok'] }, { hidden: [['faq']] }, { hidden: [1] },
  { faqs: [] }, { faqs: {} }, { faqs: Array(31).fill(faq) }, { faqs: ['x'] }, { faqs: [{ q: 'Soru?' }] },
  { faqs: [{ q: '   ', a: 'x' }] }, { faqs: [{ q: 'x', a: 'y'.repeat(1501) }] }, { faqs: [{ q: 'x', a: null }] },
];
for (const bad of badContents) {
  result = await asAdmin(setContent, [bad === null ? null : JSON.stringify(bad)]);
  check('içerik: bozuk içerik reddedilir', result.error?.includes('invalid_content'), [JSON.stringify(bad)?.slice(0, 80), result]);
}
for (const phone of ['', '05001112233', '90500111223x', '905001112233?text=a', 905001112233, null]) {
  result = await asAdmin(setContent, [JSON.stringify({ whatsapp: phone })]);
  check('içerik: geçersiz numara reddedilir', result.error?.includes('invalid_phone'), [phone, result]);
}
const goodContent = {
  texts: { heroTitle: 'Yeni başlık <b>' }, hidden: ['faq', 'quote'],
  faqs: Array(30).fill({ q: 'ş'.repeat(200), a: 'ğ'.repeat(1500) }), whatsapp: '905001112233',
};
result = await asAdmin(setContent, [JSON.stringify(goodContent)]);
check('içerik: yönetici en uzun geçerli içeriği kaydeder', result.rows?.[0]?.content?.whatsapp === '905001112233', result.error);
const storedContent = await db.query('select content, updated_by from public.site_content');
check('içerik: tek satır kalır, değiştiren kaydedilir',
  storedContent.rows.length === 1 && storedContent.rows[0].updated_by === U.ownerB
    && storedContent.rows[0].content.texts.heroTitle === 'Yeni başlık <b>', storedContent.rows.length);
result = await asAdmin(setContent, ['{}']);
check('içerik: boş içerik varsayılana döndürür', JSON.stringify(result.rows?.[0]?.content) === '{}', result);

// Fonksiyon izinleri: 013 yeniden çalıştırılsa da kapalı fonksiyonlar açılmaz.
const canRun = async (fn) => (await one("select has_function_privilege('authenticated', $1, 'execute') as ok", [fn])).ok;
const closed = ['public.can_invite(uuid,uuid,text)', 'public.write_audit_log()',
  'public.apply_billing_event(text,text,uuid,text,text,text,integer,text,text,timestamptz,timestamptz)'];
await db.exec(fs.readFileSync(new URL('013_revoke_anon_function_exec.sql', dir), 'utf8'));
for (const fn of closed) check('izin: giriş yapmış kullanıcı çalıştıramaz', !(await canRun(fn)), fn);
check('izin: davet oluşturma açık kalır', await canRun('public.create_invitation(uuid,text,text,uuid)'));

// 021: veli bildirimi, ödeme kaydı ve kurum silme.
const parent = user('c1');
await db.query('insert into auth.users(id, email, email_confirmed_at) values ($1, $2, now())', [parent, 'veli@t.com']);
const C = (await insert('tenants', { name: 'C', slug: 'c' })).id;
const child = (await insert('students', { tenant_id: C, full_name: 'cocuk' })).id;
await insert('parent_student_links', { tenant_id: C, student_id: child, parent_email: 'veli@t.com' });
await insert('study_tasks', { tenant_id: C, student_id: child, title: 'Veli görevi' });
const parentNotes = 'select id from public.notifications where tenant_id = $1';
check('veli: bağlıyken bildirimi görür', (await as(parent, parentNotes, [C])).rows?.length === 1);
await db.query('delete from public.parent_student_links where tenant_id = $1', [C]);
check('veli: bağlantı kaldırılınca bildirimi göremez', (await as(parent, parentNotes, [C])).rows?.length === 0);
result = await as(parent, 'update public.notifications set read_at = now() where tenant_id = $1', [C]);
check('veli: bağlantı kaldırılınca bildirimi değiştiremez', result.affected === 0, result);

await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: 'service_role' })]);
const bill = () => db.query(`select public.apply_billing_event('test', 'evt-1', $1, 'paid', 'orta', 'active', 15,
  'ref-1', $2) as state`, [C, 'b'.repeat(64)]).then((r) => r.rows[0].state, (e) => e.message);
let billed = await bill();
check('ödeme kaydı: olay uygulanır', billed === 'applied', billed);
billed = await bill();
check('ödeme kaydı: aynı olay tekrar uygulanmaz', billed === 'duplicate', billed);
await db.query("select set_config('request.jwt.claims', '', false)");

// 039: davet önizlemesi yalnızca davetin yazıldığı e-postaya kurum adı ve rolü gösterir, veri değiştirmez.
{
  const [inviter, invitee, stranger, member] = [user('e1'), user('e2'), user('e3'), user('e4')];
  for (const [id, mail] of [[inviter, 'sahip@d.com'], [invitee, 'ogrenci@d.com'], [stranger, 'baska@d.com'], [member, 'uye@d.com']]) {
    await db.query('insert into auth.users(id, email, email_confirmed_at) values ($1, $2, now())', [id, mail]);
    await insert('profiles', { id, full_name: mail });
  }
  const D = (await insert('tenants', { name: 'Davet Kurumu', slug: 'davet-kurumu' })).id;
  const E = (await insert('tenants', { name: 'Diger Kurum', slug: 'diger-kurum' })).id;
  await insert('memberships', { tenant_id: D, user_id: inviter, role: 'owner' });
  await insert('memberships', { tenant_id: E, user_id: member, role: 'coach' });
  const made = await as(inviter, "select public.create_invitation($1, 'ogrenci@d.com', 'student') as token", [D]);
  const token = made.rows?.[0]?.token;
  check('davet önizleme: davet oluşturuldu', typeof token === 'string' && token.length > 20, made);
  const preview = (who, t) => as(who, 'select * from public.preview_invitation($1)', [t]);
  let r = await preview(invitee, token);
  check('davet önizleme: doğru e-posta kurum adını ve rolü görür',
    r.rows?.[0]?.state === 'valid' && r.rows[0].tenant_name === 'Davet Kurumu' && r.rows[0].role === 'student', r);
  r = await preview(stranger, token);
  check('davet önizleme: başka e-posta kurum adını ve rolü göremez',
    r.rows?.[0]?.state === 'email_mismatch' && r.rows[0].tenant_name === null && r.rows[0].role === null, r);
  r = await preview(invitee, 'yanlis-kod');
  check('davet önizleme: bilinmeyen kod geçersiz', r.rows?.[0]?.state === 'invalid' && r.rows[0].tenant_name === null, r);
  const memberMade = await as(inviter, "select public.create_invitation($1, 'uye@d.com', 'student') as token", [D]);
  r = await preview(member, memberMade.rows?.[0]?.token);
  check('davet önizleme: zaten üye olan kişi ayrıntı görmez',
    r.rows?.[0]?.state === 'already_member' && r.rows[0].tenant_name === null, r);
  const before = await one("select accepted_at, revoked_at from public.invitations where email = 'ogrenci@d.com'");
  check('davet önizleme: davet durumunu değiştirmez', before.accepted_at === null && before.revoked_at === null, before);
  await db.query("update public.invitations set revoked_at = now() where email = 'ogrenci@d.com'");
  r = await preview(invitee, token);
  check('davet önizleme: iptal edilen davet geçersiz', r.rows?.[0]?.state === 'invalid', r);
  await db.query("update public.invitations set revoked_at = null, expires_at = now() - interval '1 minute' where email = 'ogrenci@d.com'");
  r = await preview(invitee, token);
  check('davet önizleme: süresi dolan davet geçersiz', r.rows?.[0]?.state === 'invalid', r);
  await db.query("select set_config('request.jwt.claims', '', false)");
  check('davet önizleme: anonim kullanıcı çalıştıramaz',
    !(await one("select has_function_privilege('anon', 'public.preview_invitation(text)', 'execute') as ok")).ok);
  check('davet önizleme: giriş yapmış kullanıcı çalıştırabilir', await canRun('public.preview_invitation(text)'));
}

// 041: veli e-posta rızası varsayılan kapalıdır; yalnızca doğrulanmış hesap kendi tercihini fonksiyonla değiştirir.
{
  const [pa, pb, unverified] = [user('f7'), user('f8'), user('f9')];
  await db.query('insert into auth.users(id, email, email_confirmed_at) values ($1, $2, now())', [pa, 'Veli.A@t.com ']);
  await db.query('insert into auth.users(id, email, email_confirmed_at) values ($1, $2, now())', [pb, 'veli.b@t.com']);
  await db.query('insert into auth.users(id, email, email_confirmed_at) values ($1, $2, null)', [unverified, 'dogrulanmamis@t.com']);
  let r = await as(pa, 'select count(*)::int as n from public.parent_email_prefs');
  check('veli rızası: kayıt yokken rıza yok (varsayılan kapalı)', r.rows?.[0]?.n === 0, r);
  r = await as(pa, 'select public.set_parent_digest_pref(true)');
  check('veli rızası: doğrulanmış veli rızayı açabilir', !r.error, r);
  r = await as(pa, 'select email, weekly_digest from public.parent_email_prefs');
  check('veli rızası: e-posta hesaptan alınır, küçük harfle',
    r.rows?.length === 1 && r.rows[0].email === 'veli.a@t.com' && r.rows[0].weekly_digest === true, r);
  r = await as(pb, 'select count(*)::int as n from public.parent_email_prefs');
  check('veli rızası: başka veli tercihi göremez', r.rows?.[0]?.n === 0, r);
  r = await as(pa, 'select public.set_parent_digest_pref(false)');
  r = await as(pa, 'select weekly_digest from public.parent_email_prefs');
  check('veli rızası: kapatılabilir', r.rows?.length === 1 && r.rows[0].weekly_digest === false, r);
  r = await as(unverified, 'select public.set_parent_digest_pref(true)');
  check('veli rızası: doğrulanmamış e-posta rıza veremez', !!r.error, r);
  r = await as(pa, 'select public.set_parent_digest_pref(null)');
  check('veli rızası: boş değer reddedilir', !!r.error, r);
  r = await as(pa, "insert into public.parent_email_prefs(user_id, email, weekly_digest) values ($1, 'x@t.com', true)", [pb]);
  check('veli rızası: tabloya doğrudan yazılamaz', !!r.error, r);
  await db.query("select set_config('request.jwt.claims', '', false)");
  check('veli rızası: anonim çalıştıramaz',
    !(await one("select has_function_privilege('anon', 'public.set_parent_digest_pref(boolean)', 'execute') as ok")).ok);
  check('veli rızası: giriş yapmış kullanıcı çalıştırabilir', await canRun('public.set_parent_digest_pref(boolean)'));
}

// 042: haftalık veli özeti yalnızca personel tarafından, yalnızca kendi kurumunun velilerine gider; haftada bir kez.
{
  const [coach, stu, outsider] = [user('e5'), user('e6'), user('e7')];
  for (const [id, mail] of [[coach, 'e5@d.com'], [stu, 'e6@d.com'], [outsider, 'e7@d.com']]) {
    await db.query('insert into auth.users(id, email, email_confirmed_at) values ($1, $2, now())', [id, mail]);
    await insert('profiles', { id, full_name: mail });
  }
  const H = (await insert('tenants', { name: 'Ozet H', slug: 'ozet-h' })).id;
  const I = (await insert('tenants', { name: 'Ozet I', slug: 'ozet-i' })).id;
  await insert('memberships', { tenant_id: H, user_id: coach, role: 'coach' });
  await insert('memberships', { tenant_id: H, user_id: stu, role: 'student' });
  await insert('memberships', { tenant_id: I, user_id: outsider, role: 'coach' });
  const sH = (await insert('students', { tenant_id: H, user_id: stu, full_name: 'Ozet Ogrenci' })).id;
  await insert('students', { tenant_id: H, full_name: 'Velisiz' });
  await insert('parent_student_links', { tenant_id: H, student_id: sH, parent_email: 'ozet-veli@d.com' });
  await db.query("insert into public.study_tasks (tenant_id, student_id, title, due_date, status) values ($1, $2, 'a', (now() at time zone 'Europe/Istanbul')::date, 'completed'), ($1, $2, 'b', (now() at time zone 'Europe/Istanbul')::date, 'pending'), ($1, $2, 'c', (now() at time zone 'Europe/Istanbul')::date - 30, 'pending')", [H, sH]);
  const send = (who, tenant) => as(who, 'select public.send_weekly_parent_digest($1) as n', [tenant]);
  let r = await send(stu, H);
  check('haftalık özet: öğrenci gönderemez', r.error?.includes('not_allowed'), r);
  r = await send(outsider, H);
  check('haftalık özet: başka kurumun koçu gönderemez', r.error?.includes('not_allowed'), r);
  r = await send(coach, H);
  check('haftalık özet: koç bağlı veliye bir bildirim gönderir', r.rows?.[0]?.n === 1, r);
  const note = await one("select title, body, recipient_email from public.notifications where notification_type = 'weekly_digest' and tenant_id = $1", [H]);
  check('haftalık özet: metin sunucuda hesaplanır (2 görevden 1 tamamlandı, 1 geciken)',
    note.recipient_email === 'ozet-veli@d.com' && note.body.includes('2 görevden 1 tanesi') && note.body.includes('Geciken görev sayısı: 1'), note);
  r = await send(coach, H);
  check('haftalık özet: aynı hafta ikinci kez gönderilmez', r.rows?.[0]?.n === 0, r);
  const total = Number((await one("select count(*) as n from public.notifications where notification_type = 'weekly_digest'")).n);
  check('haftalık özet: velisi olmayan öğrenciye bildirim yok', total === 1, total);
  await db.query("select set_config('request.jwt.claims', '', false)");
  check('haftalık özet: anonim çalıştıramaz',
    !(await one("select has_function_privilege('anon', 'public.send_weekly_parent_digest(uuid)', 'execute') as ok")).ok);
}

// 040: duyurular yalnızca kurum personeli tarafından yayınlanır; bildirim yalnızca doğru kişilere gider.
{
  const [owner, coach, stu, stuNoAcc, stuArch, other, outsider] =
    [user('f0'), user('f1'), user('f2'), user('f3'), user('f4'), user('f5'), user('f6')];
  for (const [id, mail] of [[owner, 'f0@d.com'], [coach, 'f1@d.com'], [stu, 'f2@d.com'], [stuArch, 'f4@d.com'],
    [other, 'f5@d.com'], [outsider, 'f6@d.com']]) {
    await db.query('insert into auth.users(id, email, email_confirmed_at) values ($1, $2, now())', [id, mail]);
    await insert('profiles', { id, full_name: mail });
  }
  const F = (await insert('tenants', { name: 'Duyuru F', slug: 'duyuru-f' })).id;
  const G = (await insert('tenants', { name: 'Duyuru G', slug: 'duyuru-g' })).id;
  await insert('memberships', { tenant_id: F, user_id: owner, role: 'owner' });
  await insert('memberships', { tenant_id: F, user_id: coach, role: 'coach' });
  await insert('memberships', { tenant_id: F, user_id: stu, role: 'student' });
  await insert('memberships', { tenant_id: F, user_id: stuArch, role: 'student' });
  await insert('memberships', { tenant_id: G, user_id: other, role: 'student' });
  await insert('memberships', { tenant_id: G, user_id: outsider, role: 'coach' });
  const sActive = (await insert('students', { tenant_id: F, user_id: stu, full_name: 'Aktif' })).id;
  await insert('students', { tenant_id: F, full_name: 'Hesapsız' });
  const sArch = (await insert('students', { tenant_id: F, user_id: stuArch, full_name: 'Arşiv' })).id;
  await db.query('update public.students set archived_at = now() where id = $1', [sArch]);
  await insert('students', { tenant_id: G, user_id: other, full_name: 'Baska Kurum' });
  await insert('parent_student_links', { tenant_id: F, student_id: sActive, parent_email: 'veli-f@d.com' });
  await insert('parent_student_links', { tenant_id: F, student_id: sArch, parent_email: 'veli-arsiv@d.com' });
  const publish = (who, tenant, title, body, aud) =>
    as(who, 'select public.publish_announcement($1, $2, $3, $4) as id', [tenant, title, body, aud]);
  const countNotes = async (id, where = '') => Number((await one(
    `select count(*) as n from public.notifications where notification_type = 'announcement'
     and dedupe_key like $1 ${where}`, ['ann:' + id + ':%'])).n);

  let r = await publish(stu, F, 'Merhaba', 'Metin', 'all');
  check('duyuru: öğrenci yayınlayamaz', r.error?.includes('not_allowed'), r);
  r = await publish(outsider, F, 'Merhaba', 'Metin', 'all');
  check('duyuru: başka kurumun koçu yayınlayamaz', r.error?.includes('not_allowed'), r);
  r = await publish(coach, F, 'Merhaba', 'Metin', 'herkes');
  check('duyuru: geçersiz hedef kitle reddedilir', r.error?.includes('invalid_audience'), r);
  r = await publish(coach, F, '   ', 'Metin', 'all');
  check('duyuru: boş başlık reddedilir', r.error?.includes('invalid_text'), r);
  r = await publish(coach, F, 'x'.repeat(121), 'Metin', 'all');
  check('duyuru: çok uzun başlık reddedilir', r.error?.includes('invalid_text'), r);
  r = await publish(coach, F, 'Merhaba', 'y'.repeat(1001), 'all');
  check('duyuru: çok uzun metin reddedilir', r.error?.includes('invalid_text'), r);

  r = await publish(coach, F, 'Hafta sonu deneme', 'Cumartesi 10:00', 'all');
  const annAll = r.rows?.[0]?.id;
  check('duyuru: koç hepsine yayınlar', typeof annAll === 'string', r);
  check('duyuru: aktif öğrenci ve velisi bildirim alır, hesapsız ve arşivli almaz', (await countNotes(annAll)) === 2,
    await countNotes(annAll));
  check('duyuru: öğrenci bildirimi kendi kullanıcısına gider', (await countNotes(annAll, 'and recipient_user_id is not null')) === 1);
  check('duyuru: veli bildirimi yalnızca bağlı veli e-postasına gider',
    (await countNotes(annAll, "and recipient_email = 'veli-f@d.com'")) === 1
    && (await countNotes(annAll, "and recipient_email = 'veli-arsiv@d.com'")) === 0);
  check('duyuru: alıcı sayısı kaydedilir',
    (await one('select recipient_count as n from public.institution_announcements where id = $1', [annAll])).n === 2);
  const seen = await as(stu, "select title from public.notifications where notification_type = 'announcement'");
  check('duyuru: öğrenci kendi bildirimini görür', seen.rows?.length === 1 && seen.rows[0].title === 'Hafta sonu deneme', seen);
  const otherSeen = await as(other, "select id from public.notifications where notification_type = 'announcement'");
  check('duyuru: başka kurumun öğrencisi hiçbir duyuru bildirimi görmez', otherSeen.rows?.length === 0, otherSeen);
  const annRows = await as(coach, 'select id from public.institution_announcements where tenant_id = $1', [F]);
  check('duyuru: personel kendi kurumunun duyurularını görür', annRows.rows?.length === 1, annRows);
  const annOutsider = await as(outsider, 'select id from public.institution_announcements where tenant_id = $1', [F]);
  check('duyuru: başka kurumun personeli duyuruları göremez', annOutsider.rows?.length === 0, annOutsider);
  const annStudent = await as(stu, 'select id from public.institution_announcements');
  check('duyuru: öğrenci duyuru tablosunu okuyamaz', annStudent.rows?.length === 0, annStudent);
  const direct = await as(coach, "insert into public.institution_announcements (tenant_id, author_id, title, body, audience) values ($1, $2, 'a', 'b', 'all')", [F, coach]);
  check('duyuru: tabloya doğrudan yazılamaz', !!direct.error, direct);

  r = await publish(owner, F, 'Yalnız öğrenciler', 'Metin', 'students');
  check('duyuru: yalnızca öğrencilere → veliye gitmez',
    (await countNotes(r.rows?.[0]?.id)) === 1 && (await countNotes(r.rows?.[0]?.id, 'and recipient_email is not null')) === 0);
  r = await publish(owner, F, 'Yalnız veliler', 'Metin', 'parents');
  check('duyuru: yalnızca velilere → öğrenciye gitmez',
    (await countNotes(r.rows?.[0]?.id)) === 1 && (await countNotes(r.rows?.[0]?.id, 'and recipient_user_id is not null')) === 0);

  // Geri çekme: yazan veya kurum sahibi; okunmuş bildirim kalır.
  await db.query("update public.notifications set read_at = now() where dedupe_key like $1 and recipient_email is not null", ['ann:' + annAll + ':%']);
  r = await as(outsider, 'select public.retract_announcement($1)', [annAll]);
  check('duyuru: başka kurumun koçu geri çekemez', !!r.error, r);
  r = await as(stu, 'select public.retract_announcement($1)', [annAll]);
  check('duyuru: öğrenci geri çekemez', !!r.error, r);
  r = await as(coach, 'select public.retract_announcement($1)', [annAll]);
  check('duyuru: yazan koç geri çeker', !r.error, r);
  check('duyuru: geri çekilince okunmamış bildirim silinir, okunmuş kalır', (await countNotes(annAll)) === 1,
    await countNotes(annAll));
  r = await as(coach, 'select public.retract_announcement($1)', [annAll]);
  check('duyuru: ikinci kez geri çekilemez', !!r.error, r);

  // Günlük sınır: bugüne kadar 4 duyuru yayınlandı (1 geri çekilen dahil); 10'a kadar izin, 11. reddedilir.
  let last;
  for (let i = 0; i < 7; i++) last = await publish(owner, F, 'Sınır ' + i, 'Metin', 'students');
  check('duyuru: günlük 10. duyuru yayınlanır', !last.error, last);
  last = await publish(owner, F, 'Sınır son', 'Metin', 'students');
  check('duyuru: günlük sınır aşılınca reddedilir', last.error?.includes('too_many_announcements'), last);
  r = await publish(outsider, G, 'Baska kurum', 'Metin', 'students');
  check('duyuru: sınır kurum başınadır (başka kurum yayınlayabilir)', !r.error, r);

  await db.query("select set_config('request.jwt.claims', '', false)");
  for (const fn of ['publish_announcement(uuid,text,text,text)', 'retract_announcement(uuid)']) {
    check('duyuru: anonim kullanıcı çalıştıramaz',
      !(await one("select has_function_privilege('anon', $1, 'execute') as ok", ['public.' + fn])).ok, fn);
    check('duyuru: giriş yapmış kullanıcı çalıştırabilir', await canRun('public.' + fn), fn);
  }
}

await insert('study_tasks', { tenant_id: C, student_id: child, title: 'Silinecek' });
const removed = await db.query('delete from public.tenants where id = $1', [C]).then(() => 'ok', (e) => e.message);
check('kurum silme: denetim kaydı silmeyi engellemez', removed === 'ok', removed);

// 023: veli görünümleri. Yeni nesnelere yazma yetkisi varsayılan olarak açık bir
// projede bile (bu testin ayarı) görünümler yalnızca okunabilmeli.
await db.exec(fs.readFileSync(new URL('023_parent_column_isolation_and_backup_quota.sql', dir), 'utf8'));
const mother = user('c2');
const outsider = user('c3');
for (const [id, email] of [[mother, 'anne@t.com'], [outsider, 'disaridan@t.com']]) {
  await db.query('insert into auth.users(id, email, email_confirmed_at) values ($1, $2, now())', [id, email]);
}
const V = (await insert('tenants', { name: 'V', slug: 'v' })).id;
const kid = (await insert('students', { tenant_id: V, full_name: 'cocuk-v', risk: 'high' })).id;
await insert('parent_student_links', { tenant_id: V, student_id: kid, parent_email: 'anne@t.com' });
await insert('study_tasks', { tenant_id: V, student_id: kid, title: 'v görevi' });

for (const view of ['parent_students_view', 'parent_study_tasks_view', 'parent_coaching_sessions_view']) {
  for (const right of ['insert', 'update', 'delete', 'truncate']) {
    const granted = (await one('select has_table_privilege($1, $2, $3) as ok',
      ['authenticated', 'public.' + view, right])).ok;
    check('veli görünümü: yazma yetkisi yok', !granted, [view, right]);
  }
}
result = await as(outsider, "insert into public.parent_students_view(tenant_id, full_name) values ($1, 'sahte')", [V]);
check('veli görünümü: ilgisiz kullanıcı öğrenci ekleyemez', Boolean(result.error), result);
result = await as(mother, 'delete from public.parent_students_view where id = $1', [kid]);
check('veli görünümü: veli öğrenciyi silemez', Boolean(result.error), result);
check('veli görünümü: veli bağlı öğrenciyi okur',
  (await as(mother, 'select full_name from public.parent_students_view')).rows?.length === 1);
check('veli görünümü: ilgisiz kullanıcı satır göremez',
  (await as(outsider, 'select full_name from public.parent_students_view')).rows?.length === 0);
for (const table of ['students', 'study_tasks']) {
  result = await as(mother, `select * from public.${table} where tenant_id = $1`, [V]);
  check('veli: ana tabloyu okuyamaz', result.rows?.length === 0, [table, result]);
}
result = await as(mother, 'select * from public.parent_learning_summary()');
check('veli özeti: bağlı öğrencinin analizi gelir',
  result.rows?.length === 1 && result.rows[0].student_id === kid && result.rows[0].task_total === 1, result);
check('veli özeti: risk bilgisi yok',
  result.rows?.length === 1 && !Object.keys(result.rows[0]).some((k) => k.startsWith('risk')), result);
check('veli özeti: ilgisiz kullanıcıya boş döner',
  (await as(outsider, 'select * from public.parent_learning_summary()')).rows?.length === 0);
check('veli özeti: anonim çalıştıramaz', !(await one(
  "select has_function_privilege('anon', p.oid, 'execute') as ok from pg_proc p where proname = 'parent_learning_summary'"))?.ok);

// 024: konu takibi. Yazma yalnızca personel; öğrenci kendi satırını okur; veli ve başka kurum göremez.
const tpOwn = (await one('select id from public.students where user_id = $1', [U.studentA])).id;
const tpPeer = (await insert('students', { tenant_id: A, full_name: 'peerA-konu' })).id;
const tpRow = (await insert('student_topic_progress', { tenant_id: A, student_id: tpOwn, subject: 'Mat', topic: 'Konu1', completed: true })).id;
await insert('student_topic_progress', { tenant_id: A, student_id: tpPeer, subject: 'Mat', topic: 'Konu1' });
result = await as(U.ownerA, 'select id from public.student_topic_progress');
check('konu takibi: personel kurumun satırlarını görür', result.rows?.length === 3, result);
result = await as(U.ownerA, 'insert into public.student_topic_progress(tenant_id, student_id, subject, topic) values ($1, $2, $3, $4)', [A, tpOwn, 'Fiz', 'Optik']);
check('konu takibi: personel ekleyebilir', !result.error, result);
result = await as(U.ownerA, 'update public.student_topic_progress set completed = false where id = $1', [tpRow]);
check('konu takibi: personel güncelleyebilir', result.affected === 1, result);
result = await as(U.studentA, 'select student_id from public.student_topic_progress');
check('konu takibi: öğrenci yalnızca kendi satırlarını okur',
  result.rows?.length === 3 && result.rows.every((r) => r.student_id === tpOwn), result);
result = await as(U.studentA, 'update public.student_topic_progress set completed = true where id = $1', [tpRow]);
check('konu takibi: öğrenci yazamaz', !result.error && result.affected === 0, result);
result = await as(U.studentA, 'insert into public.student_topic_progress(tenant_id, student_id, subject, topic) values ($1, $2, $3, $4)', [A, tpOwn, 'Kim', 'X']);
check('konu takibi: öğrenci ekleyemez', Boolean(result.error), result);
result = await as(U.ownerB, 'select id from public.student_topic_progress');
check('konu takibi: başka kurum göremez', result.rows?.length === 0, result);
result = await as(U.ownerB, 'insert into public.student_topic_progress(tenant_id, student_id, subject, topic) values ($1, $2, $3, $4)', [B, tpOwn, 'Mat', 'Z']);
check('konu takibi: başka kurum öğrencisine kayıt eklenemez', Boolean(result.error), result);
result = await as(mother, 'select id from public.student_topic_progress');
check('konu takibi: veli göremez', result.rows?.length === 0, result);
result = await as(U.ownerA, 'insert into public.student_topic_progress(tenant_id, student_id, subject, topic) values ($1, $2, $3, $4)', [A, tpOwn, 'Mat', 'Konu1']);
check('konu takibi: aynı konu iki kez eklenemez', Boolean(result.error), result);

// 025: hedefler ve kaynaklar.
const gRow = (await insert('student_goals', { tenant_id: A, student_id: tpOwn, title: 'Net 80', target_value: 80 })).id;
const rRow = (await insert('student_resources', { tenant_id: A, student_id: tpOwn, title: 'Kitap', total_units: 20 })).id;
for (const table of ['student_goals', 'student_resources']) {
  result = await as(U.ownerA, `select id from public.${table}`);
  check(`${table}: personel okur`, result.rows?.length >= 2, result);
  result = await as(U.studentA, `select id from public.${table}`);
  check(`${table}: öğrenci yalnızca kendi satırlarını okur`, result.rows?.length === 2, result);
  if (table === 'student_resources') {
    result = await as(U.studentA, `delete from public.${table} where id = $1`, [rRow]);
    check(`${table}: öğrenci kendi kaynağını silebilir`, !result.error && result.affected === 1, result);
  } else {
    result = await as(U.studentA, `delete from public.${table}`);
    check(`${table}: öğrenci silemez`, !result.error && result.affected === 0, result);
  }
  result = await as(mother, `select id from public.${table}`);
  check(`${table}: veli göremez`, result.rows?.length === 0, result);
  result = await as(U.ownerB, `select id from public.${table}`);
  check(`${table}: başka kurum göremez`, result.rows?.length === 0, result);
}
result = await as(U.studentA, 'update public.student_goals set current_value = 80 where id = $1', [gRow]);
check('student_goals: öğrenci güncelleyemez', !result.error && result.affected === 0, result);
result = await as(U.studentA, 'insert into public.student_resources(tenant_id, student_id, title, total_units) values ($1, $2, $3, $4) returning id', [A, tpOwn, 'Öğrenci kitabı', 10]);
check('student_resources: öğrenci kendi kaynağını ekleyebilir', !result.error && result.rows?.length === 1, result);
const rStudentRow = result.rows?.[0]?.id;
result = await as(U.studentA, 'update public.student_resources set done_units = 5 where id = $1', [rStudentRow]);
check('student_resources: öğrenci kendi ilerlemesini güncelleyebilir', !result.error && result.affected === 1, result);
const rStaffRow = (await insert('student_resources', { tenant_id: A, student_id: tpOwn, title: 'Koç kitabı', total_units: 20 })).id;
result = await as(U.ownerA, 'update public.student_resources set done_units = 21 where id = $1', [rStaffRow]);
check('student_resources: tamamlanan toplamı aşamaz', Boolean(result.error), result);
result = await as(U.ownerA, 'update public.student_resources set done_units = 20 where id = $1', [rStaffRow]);
check('student_resources: personel güncelleyebilir', result.affected === 1, result);
result = await as(U.studentA, 'delete from public.student_resources where id = $1', [rStudentRow]);
check('student_resources: öğrenci kendi kaynağını silebilir', !result.error && result.affected === 1, result);
result = await as(U.ownerA, 'insert into public.student_goals(tenant_id, student_id, title, target_value) values ($1, $2, $3, 0)', [A, tpOwn, 'Sıfır hedef']);
check('student_goals: sıfır hedef reddedilir', Boolean(result.error), result);
result = await as(U.ownerB, 'insert into public.student_goals(tenant_id, student_id, title, target_value) values ($1, $2, $3, 5)', [B, tpOwn, 'Çapraz']);
check('student_goals: başka kurum öğrencisine eklenemez', Boolean(result.error), result);

// 031: yanlış kayıtları.
const wRow = (await insert('student_wrong_entries', { tenant_id: A, student_id: tpOwn, subject: 'Mat', topic: 'Problemler', solved_count: 20, wrong_count: 5, blank_count: 2 })).id;
result = await as(U.ownerA, 'select id from public.student_wrong_entries');
check('yanlış kayıtları: personel okur', result.rows?.length >= 2, result);
result = await as(U.studentA, 'select id from public.student_wrong_entries');
check('yanlış kayıtları: öğrenci yalnızca kendi satırlarını okur', result.rows?.length === 2, result);
result = await as(U.studentA, 'delete from public.student_wrong_entries');
check('yanlış kayıtları: öğrenci silemez', !result.error && result.affected === 0, result);
result = await as(mother, 'select id from public.student_wrong_entries');
check('yanlış kayıtları: veli göremez', result.rows?.length === 0, result);
result = await as(U.ownerB, 'select id from public.student_wrong_entries');
check('yanlış kayıtları: başka kurum göremez', result.rows?.length === 0, result);
result = await as(U.ownerA, 'update public.student_wrong_entries set wrong_count = 19, blank_count = 5 where id = $1', [wRow]);
check('yanlış kayıtları: yanlış+boş çözülenden büyük olamaz', Boolean(result.error), result);
result = await as(U.ownerA, 'insert into public.student_wrong_entries(tenant_id, student_id, subject, topic, solved_count) values ($1, $2, $3, $4, 0)', [A, tpOwn, 'Mat', 'Sıfır']);
check('yanlış kayıtları: sıfır çözülen reddedilir', Boolean(result.error), result);
result = await as(U.ownerB, 'insert into public.student_wrong_entries(tenant_id, student_id, subject, topic, solved_count) values ($1, $2, $3, $4, 5)', [B, tpOwn, 'Mat', 'Çapraz']);
check('yanlış kayıtları: başka kurum öğrencisine eklenemez', Boolean(result.error), result);
// 030: öğrenci arşivi yalnızca personel tarafından yapılır.
const arch = (await insert('students', { tenant_id: A, full_name: 'arsiv-testi' })).id;
result = await as(U.ownerA, 'update public.students set archived_at = now() where id = $1', [arch]);
check('arşiv: personel arşive alabilir', result.affected === 1, result);
result = await as(U.ownerB, 'update public.students set archived_at = null where id = $1', [arch]);
check('arşiv: başka kurum çıkaramaz', !result.error && result.affected === 0, result);
result = await as(U.studentA, 'update public.students set archived_at = now() where id = $1', [tpOwn]);
check('arşiv: öğrenci kendini arşivleyemez', Boolean(result.error) || result.affected === 0, result);

// 032: kişisel not yalnızca öğrencinin; ekstra çalışmayı öğrenci yazar, personel okur.
const noteOwn = await as(U.studentA, 'select body from public.student_private_notes');
check('kişisel not: öğrenci kendi notunu okur', noteOwn.rows?.length === 1 && noteOwn.rows[0].body === 'gizli not', noteOwn);
for (const who of ['ownerA', 'coachA', 'peerA', 'ownerB']) {
  result = await as(U[who], 'select body from public.student_private_notes');
  check(`kişisel not: ${who} okuyamaz`, result.rows?.length === 0, result);
  result = await as(U[who], "update public.student_private_notes set body = 'ele geçirildi'");
  check(`kişisel not: ${who} değiştiremez`, !result.error && result.affected === 0, result);
}
result = await as(mother, 'select body from public.student_private_notes');
check('kişisel not: veli okuyamaz', result.rows?.length === 0, result);
result = await as(U.studentA, "update public.student_private_notes set body = 'yeni' where student_id = $1", [tpOwn]);
check('kişisel not: öğrenci günceller', result.affected === 1, result);
result = await as(U.studentA, "update public.student_private_notes set body = $1 where student_id = $2", ['x'.repeat(2001), tpOwn]);
check('kişisel not: 2000 karakterden uzun reddedilir', Boolean(result.error), result);
result = await as(U.studentA, "insert into public.student_private_notes(tenant_id, student_id, body) values ($1, $2, 'baskasi')", [A, tpPeer]);
check('kişisel not: öğrenci başkası adına not yazamaz', Boolean(result.error), result);

result = await as(U.studentA, "insert into public.student_extra_work(tenant_id, student_id, subject, question_count) values ($1, $2, 'Fiz', 30)", [A, tpOwn]);
check('ekstra çalışma: öğrenci kendi kaydını ekler', !result.error, result);
result = await as(U.studentA, "insert into public.student_extra_work(tenant_id, student_id, subject, question_count) values ($1, $2, 'Fiz', 30)", [A, tpPeer]);
check('ekstra çalışma: öğrenci başkası adına ekleyemez', Boolean(result.error), result);
result = await as(U.studentA, "insert into public.student_extra_work(tenant_id, student_id, subject) values ($1, $2, 'Boş')", [A, tpOwn]);
check('ekstra çalışma: soru ve süre ikisi de sıfır reddedilir', Boolean(result.error), result);
result = await as(U.ownerA, 'select id from public.student_extra_work');
check('ekstra çalışma: personel okur', result.rows?.length >= 2, result);
result = await as(U.ownerA, "update public.student_extra_work set subject = 'degisti'");
check('ekstra çalışma: personel değiştiremez', !result.error && result.affected === 0, result);
result = await as(U.peerA, 'select id from public.student_extra_work');
check('ekstra çalışma: başka öğrenci göremez', result.rows?.length === 0, result);
result = await as(mother, 'select id from public.student_extra_work');
check('ekstra çalışma: veli göremez', result.rows?.length === 0, result);
result = await as(U.ownerB, 'select id from public.student_extra_work');
check('ekstra çalışma: başka kurum göremez', result.rows?.length === 0, result);

result = await as(U.studentA, "insert into public.student_exam_targets(tenant_id, student_id, exam_type, target_net) values ($1, $2, 'AYT', 70)", [A, tpOwn]);
check('hedef net: öğrenci kendi hedefini ekler', !result.error, result);
result = await as(U.studentA, "insert into public.student_exam_targets(tenant_id, student_id, exam_type, target_net) values ($1, $2, 'AYT', 70)", [A, tpPeer]);
check('hedef net: öğrenci başkası adına ekleyemez', Boolean(result.error), result);
result = await as(U.studentA, "insert into public.student_exam_targets(tenant_id, student_id, exam_type, target_net) values ($1, $2, 'TYT', 0)", [A, tpOwn]);
check('hedef net: sıfır ya da geçersiz hedef reddedilir', Boolean(result.error), result);
result = await as(U.ownerA, 'select id from public.student_exam_targets');
check('hedef net: personel okur', result.rows?.length >= 2, result);
result = await as(U.ownerA, "update public.student_exam_targets set target_net = 99");
check('hedef net: personel değiştiremez', !result.error && result.affected === 0, result);
result = await as(U.peerA, 'select id from public.student_exam_targets');
check('hedef net: başka öğrenci göremez', result.rows?.length === 0, result);
result = await as(mother, 'select id from public.student_exam_targets');
check('hedef net: bağlı olmayan veli göremez', result.rows?.length === 0, result);
result = await as(U.ownerB, 'select id from public.student_exam_targets');
check('hedef net: başka kurum göremez', result.rows?.length === 0, result);

// 033: plan kontenjanı veritabanında zorlanır; kaydı olmayan kurum sınırlanmaz.
const quotaTenant = (await insert('tenants', { name: 'Q', slug: 'q' })).id;
const quotaOwner = user('d0');
await db.query('insert into auth.users(id, email) values ($1, $2)', [quotaOwner, 'quota@t.com']);
await insert('profiles', { id: quotaOwner, full_name: 'quotaOwner' });
await insert('memberships', { tenant_id: quotaTenant, user_id: quotaOwner, role: 'owner' });
const addStudent = (name) => as(quotaOwner, 'insert into public.students(tenant_id, full_name) values ($1, $2)', [quotaTenant, name]);
for (const n of ['q1', 'q2', 'q3']) {
  result = await addStudent(n);
  check('kontenjan: kaydı olmayan kurum sınırlanmaz', !result.error, result);
}
await insert('subscriptions', { tenant_id: quotaTenant, plan_code: 'baslangic', student_limit: 4, status: 'active' });
result = await addStudent('q4');
check('kontenjan: limitin altında eklenir', !result.error, result);
result = await addStudent('q5');
check('kontenjan: limit dolunca eklenemez', result.error?.includes('student_quota_exceeded'), result);
await db.query('update public.subscriptions set student_limit = 5 where tenant_id = $1', [quotaTenant]);
result = await addStudent('q5');
check('kontenjan: limit artınca eklenir', !result.error, result);
const hasArchive = (await one("select count(*)::int as n from information_schema.columns where table_schema = 'public' and table_name = 'students' and column_name = 'archived_at'")).n === 1;
if (hasArchive) {
  await db.query("update public.students set archived_at = now() where tenant_id = $1 and full_name = 'q1'", [quotaTenant]);
  result = await addStudent('q6');
  check('kontenjan: arşivdeki öğrenci sayılmaz', !result.error, result);
}
result = await as(quotaOwner, 'select public.enforce_student_quota()');
check('kontenjan: tetikleyici işlevi doğrudan çağrılamaz', Boolean(result.error), result);
if (hasArchive) {
  result = await as(quotaOwner, "delete from public.students where tenant_id = $1 and full_name = 'q2'", [quotaTenant]);
  check('silme: aktif öğrenci kalıcı silinemez', result.error?.includes('student_not_archived'), result);
  result = await as(quotaOwner, "delete from public.students where tenant_id = $1 and full_name = 'q1' returning id", [quotaTenant]);
  check('silme: arşivdeki öğrenci silinebilir', !result.error && result.rows?.length === 1, result);
  result = await as(quotaOwner, 'select public.guard_student_hard_delete()');
  check('silme: koruma işlevi doğrudan çağrılamaz', Boolean(result.error), result);
}
await db.query("select set_config('request.jwt.claims', '{\"role\":\"service_role\"}', false)");
await db.query('update public.subscriptions set student_limit = 1 where tenant_id = $1', [quotaTenant]);
result = await db.query('insert into public.students(tenant_id, full_name) values ($1, $2) returning id', [quotaTenant, 'sunucu']).then(() => 'ok', (e) => e.message);
check('kontenjan: service_role sınırlanmaz', result === 'ok', result);
await db.query("select set_config('request.jwt.claims', '', false)");

// Sayfa sayacı: kimlik saklamaz, sadece platform yöneticisi okur.
{
  const viewer = user(41);
  await db.query("insert into auth.users(id, email) values ($1, 'pv@example.com') on conflict do nothing", [viewer]);
  let r = await as(viewer, "select public.record_page_view('/student.html', 'student')");
  check('sayaç: oturumlu kullanıcı sayabilir', !r.error, r);
  r = await as(viewer, "select public.record_page_view('/student.html', 'student')");
  r = await as(viewer, "select public.record_page_view('/../etc;drop', 'student')");
  check('sayaç: geçersiz yol sessizce yok sayılır', !r.error, r);
  const total = await one("select coalesce(sum(views),0)::int as n from public.page_view_counts where path = '/student.html'");
  check('sayaç: iki görüntüleme toplanır', total.n === 2, total);
  const bad = await one("select count(*)::int as n from public.page_view_counts where path like '%drop%'");
  check('sayaç: geçersiz yol kaydedilmez', bad.n === 0, bad);
  r = await as(viewer, 'select * from public.page_view_counts');
  check('sayaç: sıradan kullanıcı sayıları okuyamaz', !r.error && r.rows.length === 0, r);
  r = await as(viewer, "insert into public.page_view_counts(path, role, views) values ('/x', 'student', 999)");
  check('sayaç: doğrudan yazılamaz', Boolean(r.error), r);
}


// 038: yabancı anahtar indeksleri eklendi; indeks adı kurala göre.
{
  const idx = await one("select count(*)::int as n from pg_indexes where schemaname = 'public' and indexname in ('study_tasks_student_id_tenant_id_idx', 'messages_sender_id_idx', 'memberships_user_id_idx')");
  check('038: temel yabancı anahtar indeksleri var', idx.n === 3, idx);
  const grant = await one("select has_table_privilege('authenticated', 'public.exam_catalog', 'select') as ok");
  check('038: exam_catalog okuma izni var', grant.ok === true, grant);
}

check('037: ele alınan tablolarda sarmalanmamış auth fonksiyonu kalmadı', globalThis.__unwrapped037.length === 0, globalThis.__unwrapped037);
console.log(`${checks} kontrol, ${failures} hata`);
process.exit(failures ? 1 : 0);
