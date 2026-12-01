import assert from "node:assert/strict";
import test from "node:test";

const SUPABASE_URL = process.env.SUPABASE_URL;
const ANON_KEY = process.env.SUPABASE_ANON_KEY;
const PARENT_JWT = process.env.TEST_PARENT_JWT;
const COACH_JWT = process.env.TEST_COACH_JWT;

async function restQuery(path, jwt, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: options.method || "GET",
    headers: {
      apikey: ANON_KEY,
      Authorization: `Bearer ${jwt}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
}

test("parent cannot read base tables directly after 023", { skip: !SUPABASE_URL || !PARENT_JWT }, async () => {
  const studentsRes = await restQuery("students?select=id,risk", PARENT_JWT);
  assert.equal(studentsRes.status, 200);
  assert.deepEqual(studentsRes.data, [], "parent must see 0 rows on base students table");

  const tasksRes = await restQuery("study_tasks?select=id,meta", PARENT_JWT);
  assert.equal(tasksRes.status, 200);
  assert.deepEqual(tasksRes.data, [], "parent must see 0 rows on base study_tasks table");

  const sessionsRes = await restQuery("coaching_sessions?select=id,meeting_url", PARENT_JWT);
  assert.equal(sessionsRes.status, 200);
  assert.deepEqual(sessionsRes.data, [], "parent must see 0 rows on base coaching_sessions table");

  const logsRes = await restQuery("daily_question_logs?select=id,notes", PARENT_JWT);
  assert.equal(logsRes.status, 200);
  assert.deepEqual(logsRes.data, [], "parent must see 0 rows on base daily_question_logs table");
});

test("parent can read safe columns from security_barrier views", { skip: !SUPABASE_URL || !PARENT_JWT }, async () => {
  const viewRes = await restQuery("parent_students_view?select=id,user_id,full_name,goal", PARENT_JWT);
  assert.equal(viewRes.status, 200);
  assert.ok(Array.isArray(viewRes.data));

  const sensitiveProbe = await restQuery("parent_students_view?select=risk", PARENT_JWT);
  assert.equal(sensitiveProbe.status, 400, "risk column must not exist on parent_students_view");
});

test("coach snapshot version history is capped at 5 per key", { skip: !SUPABASE_URL || !COACH_JWT }, async () => {
  const key = `test-quota-key-${"x".repeat(24)}`;
  for (let i = 0; i < 7; i += 1) {
    const pushRes = await restQuery("rpc/push_workspace_snapshot", COACH_JWT, {
      method: "POST",
      body: { p_workspace_key: key, p_payload: { version: i, pad: "a".repeat(1024) } },
    });
    assert.ok(pushRes.status >= 200 && pushRes.status < 300);
  }

  const listRes = await restQuery("rpc/list_workspace_snapshot_versions", COACH_JWT, {
    method: "POST",
    body: { p_workspace_key: key },
  });
  assert.equal(listRes.status, 200);
  assert.ok(listRes.data.length <= 5, "versions per key must be capped at 5");
});
