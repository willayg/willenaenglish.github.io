const ALLOWED_ORIGINS = new Set([
  'https://staging.willenaenglish.com',
  'https://teachers.willenaenglish.com',
  'https://willenaenglish.github.io',
  'http://localhost:8888',
]);

const LEVELS = new Set(['S1','S2','1','2','3','4','5','6','7','8','9','10','Mixed']);

function cors(origin='') {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.has(origin) ? origin : 'https://staging.willenaenglish.com',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
  };
}

function json(origin, status, body) {
  return new Response(JSON.stringify(body), { status, headers: cors(origin) });
}

function bearer(req) {
  const value = req.headers.get('Authorization') || '';
  if (value.startsWith('Bearer ')) return value.slice(7).trim();
  const cookie = req.headers.get('Cookie') || '';
  const match = cookie.match(/(?:^|;\s*)sb_access=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

async function supabaseFetch(base, key, path, init={}) {
  const headers = new Headers(init.headers || {});
  headers.set('apikey', key);
  headers.set('Authorization', `Bearer ${key}`);
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const res = await fetch(`${base}${path}`, { ...init, headers });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) throw new Error(data?.message || data?.error_description || data?.error || `Supabase ${res.status}`);
  return data;
}

async function supabaseFetchAll(base, key, path, init={}, pageSize=1000) {
  const method = String(init.method || 'GET').toUpperCase();
  if (method !== 'GET') return supabaseFetch(base, key, path, init);
  const separator = path.includes('?') ? '&' : '?';
  const out = [];
  let offset = 0;
  while (true) {
    const rows = await supabaseFetch(base, key, `${path}${separator}limit=${pageSize}&offset=${offset}`, init);
    if (!Array.isArray(rows)) throw new Error('Supabase paginated query returned invalid data');
    out.push(...rows);
    if (rows.length < pageSize) break;
    offset += pageSize;
    if (offset > 100000) throw new Error('Supabase pagination safety limit exceeded');
  }
  return out;
}

async function requireApprovedUser(req, env) {
  const token = bearer(req);
  if (!token) throw Object.assign(new Error('Not signed in'), { status: 401 });
  const userRes = await fetch(`${env.SCORES_SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${token}`,
    },
  });
  if (!userRes.ok) throw Object.assign(new Error('Invalid session'), { status: 401 });
  const user = await userRes.json();
  const rows = await supabaseFetch(
    env.SCORES_SUPABASE_URL,
    env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=id,role,approved,username,name&limit=1`
  );
  const profile = rows?.[0];
  if (!profile || profile.approved === false) throw Object.assign(new Error('Account not approved'), { status: 403 });
  return { user, profile };
}

async function requireAdmin(req, env) {
  const actor = await requireApprovedUser(req, env);
  if (String(actor.profile.role).toLowerCase() !== 'admin') {
    throw Object.assign(new Error('Admins only'), { status: 403 });
  }
  return actor.user;
}

function cleanLevel(raw, hasBooks) {
  if (hasBooks) return null;
  const value = String(raw || '').trim();
  if (!value) return null;
  if (!LEVELS.has(value)) throw Object.assign(new Error('Invalid level'), { status: 400 });
  return value;
}

async function validateBooks(env, rawBooks) {
  const cleaned = (Array.isArray(rawBooks) ? rawBooks : []).slice(0, 3).map(raw => {
    const title = String(raw?.title || raw?.book_title || '').trim().replace(/\s+/g, ' ');
    if (!title) return null;
    const catalog = raw?.source_type === 'catalog' && raw?.book_id;
    return {
      requested_id: catalog ? String(raw.book_id) : null,
      book_title: title,
      source_type: catalog ? 'catalog' : 'manual',
    };
  }).filter(Boolean);

  const ids = cleaned.filter(b => b.requested_id).map(b => b.requested_id);
  let catalogMap = new Map();
  if (ids.length) {
    const filter = ids.map(encodeURIComponent).join(',');
    const rows = await supabaseFetch(
      env.CONTENT_SUPABASE_URL,
      env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
      `/rest/v1/content_books?id=in.(${filter})&select=id,title,public_level,internal_level_id,content_series(name,publisher)`
    );
    catalogMap = new Map((rows || []).map(row => [String(row.id), row]));
    if (catalogMap.size !== new Set(ids).size) {
      throw Object.assign(new Error('One or more curriculum books no longer exist'), { status: 400 });
    }
  }

  return cleaned.map(book => {
    if (book.source_type === 'manual') {
      return {
        book_id: null,
        book_title: book.book_title,
        source_type: 'manual',
        catalog_series: null,
        catalog_level: null,
        resolved_at: null,
      };
    }
    const row = catalogMap.get(book.requested_id);
    return {
      book_id: row.id,
      book_title: row.title,
      source_type: 'catalog',
      catalog_series: row.content_series?.name || null,
      catalog_level: row.public_level != null ? String(row.public_level) : row.internal_level_id != null ? String(row.internal_level_id) : null,
      resolved_at: new Date().toISOString(),
    };
  });
}

async function listClasses(env) {
  const classes = await supabaseFetch(
    env.SCORES_SUPABASE_URL,
    env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
    '/rest/v1/classes?status=eq.active&select=id,name,display_name,status,level,room,capacity,notes,created_at,updated_at&order=name.asc'
  );
  const ids = (classes || []).map(c => c.id);
  let assignments = [];
  if (ids.length) {
    assignments = await supabaseFetch(
      env.SCORES_SUPABASE_URL,
      env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
      `/rest/v1/class_book_assignments?class_id=in.(${ids.map(encodeURIComponent).join(',')})&status=eq.active&select=id,class_id,book_id,book_title,source_type,catalog_series,catalog_level,resolved_at,status,created_at&order=created_at.asc`
    );
  }
  const byClass = new Map();
  for (const item of assignments || []) {
    if (!byClass.has(item.class_id)) byClass.set(item.class_id, []);
    byClass.get(item.class_id).push(item);
  }
  return (classes || []).map(c => ({ ...c, books: (byClass.get(c.id) || []).slice(0, 3) }));
}

async function searchBooks(env, q) {
  const term = String(q || '').trim();
  if (term.length < 2) return [];
  const rows = await supabaseFetch(
    env.CONTENT_SUPABASE_URL,
    env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/content_books?status=eq.active&title=ilike.*${encodeURIComponent(term)}*&select=id,title,book_number,public_level,internal_level_id,content_series(name,publisher)&order=title.asc&limit=12`
  );
  return (rows || []).map(b => ({
    book_id: b.id,
    title: b.title,
    series: b.content_series?.name || '',
    publisher: b.content_series?.publisher || '',
    level: b.public_level != null ? String(b.public_level) : b.internal_level_id != null ? String(b.internal_level_id) : '',
  }));
}

async function listLevelTests(env, archived=false) {
  const archiveFilter = archived ? 'not.is.null' : 'is.null';
  const internalRows = await supabaseFetch(
    env.SCORES_SUPABASE_URL,
    env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/student_assessment_attempts?archived_at=${archiveFilter}&select=id,student_id,assessment_key,status,test_version,setup,total_questions,answered_count,correct_count,recommended_level,duration_seconds,started_at,completed_at,updated_at,admin_opened_at,archived_at,metadata&order=started_at.desc&limit=250`
  );
  const publicRows = await supabaseFetch(
    env.SCORES_SUPABASE_URL,
    env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/prospective_level_test_attempts?archived_at=${archiveFilter}&select=id,candidate_id,status,test_version,setup,recommended_level,display_level,total_questions,correct_count,duration_seconds,started_at,completed_at,updated_at,admin_opened_at,archived_at,metadata&order=started_at.desc&limit=250`
  );
  const internalIds = (internalRows || []).map(row => row.id).filter(Boolean);
  const publicIds = (publicRows || []).map(row => row.id).filter(Boolean);
  const studentIds = [...new Set((internalRows || []).map(row => row.student_id).filter(Boolean))];
  const candidateIds = [...new Set((publicRows || []).map(row => row.candidate_id).filter(Boolean))];
  let profiles = [];
  let candidates = [];
  let skillRows = [];
  let publicResponses = [];

  if (studentIds.length) {
    profiles = await supabaseFetch(
      env.SCORES_SUPABASE_URL,
      env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
      `/rest/v1/profiles?id=in.(${studentIds.map(encodeURIComponent).join(',')})&select=id,name,korean_name,username,grade,school,class`
    );
  }
  if (candidateIds.length) {
    candidates = await supabaseFetch(
      env.SCORES_SUPABASE_URL,
      env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
      `/rest/v1/prospective_level_test_candidates?id=in.(${candidateIds.map(encodeURIComponent).join(',')})&select=id,student_name,school_name,school_grade`
    );
  }
  if (internalIds.length) {
    const rows = await supabaseFetchAll(
      env.SCORES_SUPABASE_URL,
      env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
      `/rest/v1/student_assessment_skill_results?attempt_id=in.(${internalIds.map(encodeURIComponent).join(',')})&select=attempt_id,skill_key,questions_seen,questions_correct,score_percent&order=attempt_id.asc,skill_key.asc`
    );
    skillRows.push(...rows);
  }
  if (publicIds.length) {
    const rows = await supabaseFetchAll(
      env.SCORES_SUPABASE_URL,
      env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
      `/rest/v1/prospective_level_test_skill_results?attempt_id=in.(${publicIds.map(encodeURIComponent).join(',')})&select=attempt_id,skill_key,questions_seen,questions_correct,score_percent&order=attempt_id.asc,skill_key.asc`
    );
    skillRows.push(...rows);
    publicResponses = await supabaseFetchAll(
      env.SCORES_SUPABASE_URL,
      env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
      `/rest/v1/prospective_level_test_responses?attempt_id=in.(${publicIds.map(encodeURIComponent).join(',')})&select=attempt_id,answer_index&order=attempt_id.asc,answer_index.asc`
    );
  }

  const profileById = new Map((profiles || []).map(row => [String(row.id), row]));
  const candidateById = new Map((candidates || []).map(row => [String(row.id), row]));
  const skillsByAttempt = new Map();
  const publicAnswerCounts = new Map();
  for (const row of skillRows || []) {
    const key = String(row.attempt_id);
    if (!skillsByAttempt.has(key)) skillsByAttempt.set(key, []);
    skillsByAttempt.get(key).push({
      skill: row.skill_key,
      questions_seen: Number(row.questions_seen) || 0,
      questions_correct: Number(row.questions_correct) || 0,
      score_percent: Number(row.score_percent) || 0,
    });
  }
  for (const row of publicResponses || []) {
    const key = String(row.attempt_id);
    publicAnswerCounts.set(key, (publicAnswerCounts.get(key) || 0) + 1);
  }

  const internal = (internalRows || []).map(row => {
    const profile = profileById.get(String(row.student_id)) || {};
    const metadata = row.metadata && typeof row.metadata === 'object' ? row.metadata : {};
    return {
      id: row.id,
      source: 'internal',
      assessment_key: row.assessment_key,
      student_id: row.student_id,
      student_name: profile.name || profile.korean_name || profile.username || 'Student',
      korean_name: profile.korean_name || null,
      username: profile.username || null,
      grade: profile.grade || null,
      school: profile.school || null,
      class_name: metadata.class_at_test || profile.class || null,
      status: row.status,
      test_version: row.test_version,
      total_questions: Number(row.total_questions) || 0,
      answered_count: Number(row.answered_count) || 0,
      correct_count: Number(row.correct_count) || 0,
      recommended_level: Number(metadata?.manual_report?.overall ?? row.recommended_level) || null,
      duration_seconds: Number(row.duration_seconds) || 0,
      started_at: row.started_at,
      completed_at: row.completed_at,
      updated_at: row.updated_at,
      archived_at: row.archived_at,
      setup: row.setup || {},
      is_new: !row.admin_opened_at,
      skills: skillsByAttempt.get(String(row.id)) || [],
    };
  });
  const prospective = (publicRows || []).map(row => {
    const candidate = candidateById.get(String(row.candidate_id)) || {};
    const setup = row.setup && typeof row.setup === 'object' ? row.setup : {};
    const visitor = setup.source === 'willena-visitor' || setup.source === 'willena-manual';
    return {
      id: row.id,
      source: visitor ? 'visitor' : 'prospective',
      candidate_id: row.candidate_id,
      student_name: candidate.student_name || 'Prospective student',
      grade: candidate.school_grade || null,
      school: candidate.school_name || null,
      class_name: null,
      status: row.status,
      test_version: row.test_version,
      total_questions: Number(row.total_questions) || 0,
      answered_count: publicAnswerCounts.get(String(row.id)) || 0,
      correct_count: Number(row.correct_count) || 0,
      recommended_level: Number(row.metadata?.manual_report?.overall ?? row.recommended_level ?? row.display_level) || null,
      duration_seconds: Number(row.duration_seconds) || 0,
      started_at: row.started_at,
      completed_at: row.completed_at,
      updated_at: row.updated_at,
      archived_at: row.archived_at,
      setup,
      is_new: !row.admin_opened_at,
      skills: skillsByAttempt.get(String(row.id)) || [],
    };
  });
  return [...internal, ...prospective]
    .sort((a, b) => new Date(b.started_at || b.updated_at || 0) - new Date(a.started_at || a.updated_at || 0))
    .slice(0, 250);
}

async function setLevelTestArchived(env, body) {
  const source = String(body?.source || '');
  const attemptId = String(body?.attempt_id || '').trim();
  if (!['internal', 'prospective', 'visitor'].includes(source) || !attemptId) {
    throw Object.assign(new Error('Invalid level test request'), { status: 400 });
  }
  const table = source === 'internal' ? 'student_assessment_attempts' : 'prospective_level_test_attempts';
  const archivedAt = body.archived ? new Date().toISOString() : null;
  const rows = await supabaseFetch(
    env.SCORES_SUPABASE_URL,
    env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/${table}?id=eq.${encodeURIComponent(attemptId)}&select=id`,
    {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ archived_at: archivedAt }),
    }
  );
  if (!rows?.length) throw Object.assign(new Error('Level test not found'), { status: 404 });
  return archivedAt;
}

function responseSkill(type, metadata={}) {
  const normalizedType = String(type || '').trim().toLowerCase();
  if (normalizedType.includes('unscramble') || normalizedType.includes('sentence_build') || normalizedType === 'sentence_making') {
    return 'sentence_building';
  }
  const inferred = ({
    vocabulary: 'vocabulary', grammar: 'grammar', grammar_error: 'grammar',
    question_response: 'grammar', listening: 'listening', reading: 'reading',
    speaking: 'speaking', writing: 'writing',
  })[normalizedType];
  if (inferred) return inferred;
  const stored = String(metadata?.skill || '').trim().toLowerCase();
  if (stored.includes('unscramble') || stored.includes('sentence_build') || stored === 'sentence_making') return 'sentence_building';
  return stored || 'other';
}

async function levelTestDetail(env, body) {
  const source = String(body?.source || '');
  const attemptId = String(body?.attempt_id || '').trim();
  if (!['internal', 'prospective', 'visitor'].includes(source) || !attemptId) {
    throw Object.assign(new Error('Invalid level test request'), { status: 400 });
  }
  const internal = source === 'internal';
  const attemptTable = internal ? 'student_assessment_attempts' : 'prospective_level_test_attempts';
  const responseTable = internal ? 'student_assessment_responses' : 'prospective_level_test_responses';
  const skillTable = internal ? 'student_assessment_skill_results' : 'prospective_level_test_skill_results';
  const attempts = await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY, `/rest/v1/${attemptTable}?id=eq.${encodeURIComponent(attemptId)}&select=*&limit=1`);
  const attempt = attempts?.[0];
  if (!attempt) throw Object.assign(new Error('Level test not found'), { status: 404 });
  const responses = await supabaseFetchAll(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY, `/rest/v1/${responseTable}?attempt_id=eq.${encodeURIComponent(attemptId)}&select=answer_index,assessment_item_id,assessment_source_key,question_level,item_type,prompt_snapshot,selected_answer,correct_answer,is_correct,response_time_ms,metadata&order=answer_index.asc`);
  const skills = await supabaseFetchAll(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY, `/rest/v1/${skillTable}?attempt_id=eq.${encodeURIComponent(attemptId)}&select=skill_key,questions_seen,questions_correct,score_percent&order=skill_key.asc`);
  let person = {};
  if (internal) {
    const rows = await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY, `/rest/v1/profiles?id=eq.${encodeURIComponent(attempt.student_id)}&select=id,name,korean_name,username,grade,school,class,phone,email&limit=1`);
    person = rows?.[0] || {};
  } else {
    const rows = await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY, `/rest/v1/prospective_level_test_candidates?id=eq.${encodeURIComponent(attempt.candidate_id)}&select=id,student_name,school_name,school_grade,phone,email,metadata&limit=1`);
    person = rows?.[0] || {};
  }
  if (!attempt.admin_opened_at) {
    await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY, `/rest/v1/${attemptTable}?id=eq.${encodeURIComponent(attemptId)}`, {
      method: 'PATCH', body: JSON.stringify({ admin_opened_at: new Date().toISOString() }),
    });
  }
  const candidate = internal ? {
    student_name: person.name || person.korean_name || person.username || 'Student',
    korean_name: person.korean_name || null,
    username: person.username || null,
    school_name: person.school || null,
    school_grade: person.grade || null,
    class_name: attempt.metadata?.class_at_test || person.class || null,
    phone: person.phone || null,
    email: person.email || null,
    metadata: attempt.metadata || {},
  } : {
    student_name: person.student_name || 'Prospective student',
    korean_name: null, username: null,
    school_name: person.school_name || null,
    school_grade: person.school_grade || null,
    class_name: null, phone: person.phone || null, email: person.email || null,
    metadata: person.metadata || {},
  };
  return {
    source,
    attempt: { ...attempt, display_level: attempt.display_level || attempt.recommended_level },
    candidate,
    responses: (responses || []).map(row => ({ ...row, question_id: row.assessment_item_id, question_type: row.item_type, skill: responseSkill(row.item_type, row.metadata) })),
    skills: (skills || []).map(row => ({ skill: row.skill_key, questions_seen: Number(row.questions_seen) || 0, questions_correct: Number(row.questions_correct) || 0, score_percent: Number(row.score_percent) || 0 })),
  };
}



function cleanManualReport(raw) {
  const skills = ['vocabulary','grammar','listening','reading','sentence_building','speaking','writing'];
  const levels = {};
  for (const key of skills) {
    const value = raw?.skillLevels?.[key];
    levels[key] = value == null || value === '' ? null : Math.max(1, Math.min(14, Math.round(Number(value) || 1)));
  }
  const vals = Object.values(levels).filter(Number.isFinite);
  const computed = vals.length ? Math.round((vals.reduce((a,b)=>a+b,0)/vals.length)*2)/2 : 1;
  const overall = Math.max(1, Math.min(14, Number(raw?.overall) || computed));
  const hasPhonicsScore = Object.hasOwn(raw || {}, 'phonicsScore');
  const phonicsScore = raw?.phonicsScore ?? null;
  if (hasPhonicsScore && phonicsScore !== null &&
      (!Number.isInteger(phonicsScore) || phonicsScore < 0 || phonicsScore > 100)) {
    throw Object.assign(new Error('Phonics score must be a whole number from 0 to 100.'), { status: 400 });
  }
  const skillNotes = {};
  for (const key of skills) skillNotes[key] = String(raw?.skillNotes?.[key] || '').trim().slice(0,2000);
  return {
    student_name: String(raw?.student_name || '').trim().slice(0,120),
    school_name: String(raw?.school_name || '').trim().slice(0,160),
    school_grade: String(raw?.school_grade || '').trim().slice(0,80),
    language: raw?.language === 'en' ? 'en' : 'ko',
    overall,
    overallNote: String(raw?.overallNote || '').trim().slice(0,4000),
    skillLevels: levels,
    skillNotes,
    ...(hasPhonicsScore ? { phonicsScore } : {}),
  };
}

async function saveManualLevelTest(env, body, actor) {
  const source = String(body?.source || '');
  const attemptId = String(body?.attempt_id || '').trim();
  if (!['internal','prospective','visitor'].includes(source) || !attemptId) {
    throw Object.assign(new Error('Invalid manual report request'), { status: 400 });
  }
  const internal = source === 'internal';
  const table = internal ? 'student_assessment_attempts' : 'prospective_level_test_attempts';
  const rows = await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/${table}?id=eq.${encodeURIComponent(attemptId)}&select=*&limit=1`);
  const attempt = rows?.[0];
  if (!attempt) throw Object.assign(new Error('Level test not found'), { status: 404 });
  const report = cleanManualReport(body?.report || {});
  const oldMeta = attempt.metadata && typeof attempt.metadata === 'object' ? attempt.metadata : {};
  const original = oldMeta.manual_report_original || {
    recommended_level: attempt.recommended_level ?? null,
    display_level: attempt.display_level ?? null,
    confirmed_level: attempt.confirmed_level ?? null,
  };
  if (!Object.hasOwn(report, 'phonicsScore') && Object.hasOwn(oldMeta.manual_report || {}, 'phonicsScore')) {
    report.phonicsScore = oldMeta.manual_report.phonicsScore;
  }
  const saved = { ...report, mode:'override', saved_at:new Date().toISOString(), saved_by:actor?.id || null };
  const levelInt = Math.max(1, Math.min(14, Math.round(report.overall)));
  const patch = {
    metadata: { ...oldMeta, manual_report_original: original, manual_report: saved },
    recommended_level: levelInt,
    updated_at: new Date().toISOString(),
  };
  if (internal) {
    patch.confirmed_level = levelInt;
    patch.reviewed_at = new Date().toISOString();
    patch.reviewed_by = actor?.id || null;
  } else {
    patch.display_level = levelInt;
  }
  await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/${table}?id=eq.${encodeURIComponent(attemptId)}`, { method:'PATCH', body:JSON.stringify(patch) });
  return levelTestDetail(env, { source, attempt_id: attemptId });
}

async function createManualLevelTest(env, body, actor) {
  const report = cleanManualReport(body?.report || {});
  if (!report.student_name) throw Object.assign(new Error('Student name is required'), { status: 400 });
  const now = new Date().toISOString();
  const candidates = await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
    '/rest/v1/prospective_level_test_candidates', {
      method:'POST', headers:{Prefer:'return=representation'},
      body:JSON.stringify([{
        student_name:report.student_name, school_name:report.school_name || '', school_grade:report.school_grade || '',
        status:'completed', source:'willena-manual', started_at:now, completed_at:now,
        metadata:{manual_report:true, created_by:actor?.id || null}
      }])
    });
  const candidate = candidates?.[0];
  if (!candidate) throw new Error('Could not create manual test student');
  const levelInt = Math.max(1, Math.min(14, Math.round(report.overall)));
  const attempts = await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY,
    '/rest/v1/prospective_level_test_attempts', {
      method:'POST', headers:{Prefer:'return=representation'},
      body:JSON.stringify([{
        candidate_id:candidate.id, status:'completed', test_version:'manual-report-v1',
        setup:{source:'willena-manual'}, recommended_level:levelInt, display_level:levelInt,
        total_questions:0, correct_count:0, started_at:now, completed_at:now,
        metadata:{manual_report:{...report,mode:'manual',saved_at:now,saved_by:actor?.id || null}}
      }])
    });
  const attempt = attempts?.[0];
  if (!attempt) throw new Error('Could not create manual level test');
  return levelTestDetail(env, { source:'visitor', attempt_id:attempt.id });
}


/**
 * Enrol a visitor level-test candidate as an ordinary student.
 * The original prospective attempt and its answers remain untouched.
 * Only admins can reach this action (enforced by the main router).
 */
async function enrollVisitorStudent(env, body) {
  const attemptId = String(body?.attempt_id || '').trim();
  const username = String(body?.username || '').trim().toLowerCase();
  const password = String(body?.password || '');
  const englishName = String(body?.name || '').trim();
  const koreanName = String(body?.korean_name || '').trim();
  const className = String(body?.class_name || '').trim();
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) throw Object.assign(new Error('Username must be 3–40 letters, digits, dots, underscores or hyphens'), {status:400});
  if (password.length < 8) throw Object.assign(new Error('Password must be at least 8 characters'), {status:400});
  if (!attemptId || !englishName || !className) throw Object.assign(new Error('Test, English name and class are required'), {status:400});
  const base = env.SCORES_SUPABASE_URL, key = env.SCORES_SUPABASE_SERVICE_ROLE_KEY;
  const attempts = await supabaseFetch(base, key,
    `/rest/v1/prospective_level_test_attempts?id=eq.${encodeURIComponent(attemptId)}&select=id,candidate_id,setup,metadata&limit=1`);
  const attempt = attempts?.[0];
  if (!attempt) throw Object.assign(new Error('Visitor test not found'), {status:404});
  const setup = attempt.setup && typeof attempt.setup === 'object' ? attempt.setup : {};
  if (setup.source !== 'willena-visitor' && setup.source !== 'willena-manual')
    throw Object.assign(new Error('Only visitor tests can be enrolled here'), {status:400});
  const candidates = await supabaseFetch(base, key,
    `/rest/v1/prospective_level_test_candidates?id=eq.${encodeURIComponent(attempt.candidate_id)}&select=id,student_name,school_name,school_grade,phone,metadata&limit=1`);
  const candidate = candidates?.[0];
  if (!candidate) throw Object.assign(new Error('Visitor record not found'), {status:404});
  const priorId = candidate.metadata?.enrolled_student_id || attempt.metadata?.enrolled_student_id;
  if (priorId) return {already_enrolled:true,user_id:priorId};
  const existing = await supabaseFetch(base,key,
    `/rest/v1/profiles?username=eq.${encodeURIComponent(username)}&select=id&limit=1`);
  if (existing?.length) throw Object.assign(new Error('Username is already in use'), {status:409});
  const email = `${username}@stu.willena`;
  const authResponse = await fetch(`${base}/auth/v1/admin/users`, {
    method:'POST',
    headers:{apikey:key,Authorization:`Bearer ${key}`,'Content-Type':'application/json'},
    body:JSON.stringify({email,password,email_confirm:true,user_metadata:{role:'student',username}})
  });
  const authBody = await authResponse.json().catch(()=>({}));
  const newId = authBody.id || authBody.user?.id;
  if (!authResponse.ok || !newId) throw Object.assign(new Error(authBody.msg || authBody.message || 'Could not create student login'), {status:400});
  let profileSaved = false;
  try {
    const profile = {
      id:newId,email,username,name:englishName,korean_name:koreanName || candidate.student_name || null,
      role:'student',approved:true,class:className,
      grade:String(body.grade || candidate.school_grade || '').trim() || null,
      school:String(body.school || candidate.school_name || '').trim() || null,
      phone:String(body.phone || candidate.phone || '').trim() || null
    };
    await supabaseFetch(base,key,'/rest/v1/profiles',{
      method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(profile)
    });
    profileSaved = true;
    const enrolledAt = new Date().toISOString();
    await supabaseFetch(base,key,`/rest/v1/prospective_level_test_candidates?id=eq.${encodeURIComponent(candidate.id)}`,{
      method:'PATCH',headers:{Prefer:'return=minimal'},
      body:JSON.stringify({metadata:{...(candidate.metadata || {}),enrolled_student_id:newId,enrolled_at:enrolledAt}})
    });
    await supabaseFetch(base,key,`/rest/v1/prospective_level_test_attempts?id=eq.${encodeURIComponent(attemptId)}`,{
      method:'PATCH',headers:{Prefer:'return=minimal'},
      body:JSON.stringify({metadata:{...(attempt.metadata || {}),enrolled_student_id:newId,enrolled_at:enrolledAt}})
    });
    return {user_id:newId,username,visitor_attempt_id:attemptId};
  } catch(error) {
    // If enrolment linkage failed after profile creation, do not delete an actual
    // student account; surface the error so the admin can reconcile it.
    if (!profileSaved) {
      await fetch(`${base}/auth/v1/admin/users/${encodeURIComponent(newId)}`,{
        method:'DELETE',headers:{apikey:key,Authorization:`Bearer ${key}`}
      }).catch(()=>{});
    }
    throw error;
  }
}

async function createClass(env, body) {
  const name = String(body.name || '').trim().replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 80) throw Object.assign(new Error('Class name must be 2–80 characters'), { status: 400 });
  const books = await validateBooks(env, body.books);
  const level = cleanLevel(body.level, books.length > 0);
  const existing = await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY, `/rest/v1/classes?name=ilike.${encodeURIComponent(name)}&select=id&limit=1`);
  if (existing?.length) throw Object.assign(new Error('Class name already exists'), { status: 409 });

  const created = await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY, '/rest/v1/classes', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify([{ name, display_name: name, legacy_class_name: name, status: 'active', level }]),
  });
  const row = created?.[0];
  if (books.length) {
    await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY, '/rest/v1/class_book_assignments', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(books.map(book => ({ class_id: row.id, ...book, started_at: new Date().toISOString().slice(0,10), status: 'active', notes: book.source_type === 'manual' ? 'Unresolved manual book; link to curriculum catalog when available.' : null }))),
    });
  }
  return (await listClasses(env)).find(c => c.id === row.id);
}

async function updateClass(env, body) {
  const classId = String(body.class_id || '').trim();
  if (!classId) throw Object.assign(new Error('Missing class ID'), { status: 400 });
  const books = await validateBooks(env, body.books);
  const level = cleanLevel(body.level, books.length > 0);

  await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY, `/rest/v1/classes?id=eq.${encodeURIComponent(classId)}`, {
    method: 'PATCH', body: JSON.stringify({ level, updated_at: new Date().toISOString() })
  });
  await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY, `/rest/v1/class_book_assignments?class_id=eq.${encodeURIComponent(classId)}&status=eq.active`, {
    method: 'PATCH', body: JSON.stringify({ status: 'archived', finished_at: new Date().toISOString().slice(0,10) })
  });
  if (books.length) {
    await supabaseFetch(env.SCORES_SUPABASE_URL, env.SCORES_SUPABASE_SERVICE_ROLE_KEY, '/rest/v1/class_book_assignments', {
      method: 'POST',
      body: JSON.stringify(books.map(book => ({ class_id: classId, ...book, started_at: new Date().toISOString().slice(0,10), status: 'active', notes: book.source_type === 'manual' ? 'Unresolved manual book; link to curriculum catalog when available.' : null }))),
    });
  }
  const found = (await listClasses(env)).find(c => c.id === classId);
  if (!found) throw Object.assign(new Error('Class not found'), { status: 404 });
  return found;
}


function wbNorm(value) {
  return String(value ?? '').trim().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').toLowerCase();
}
function wbParseJson(value, fallback={}) {
  if (value && typeof value === 'object') return value;
  try { return value ? JSON.parse(value) : fallback; } catch { return fallback; }
}
function wbCanAccess(row, actor) {
  const isAdmin = String(actor.profile.role || '').toLowerCase() === 'admin';
  if (isAdmin) return true;
  if (row.created_by && String(row.created_by) === String(actor.user.id)) return true;
  const username = String(actor.profile.username || '').trim().toLowerCase();
  return !row.created_by && username && String(row.creator_username || '').trim().toLowerCase() === username;
}
async function wbBookUnitMaps(env, collections) {
  const bookIds = [...new Set((collections || []).map(r => r.book_id).filter(Boolean))];
  const unitIds = [...new Set((collections || []).map(r => r.unit_id).filter(Boolean))];
  const books = bookIds.length ? await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/content_books?id=in.(${bookIds.map(encodeURIComponent).join(',')})&select=id,title`) : [];
  const units = unitIds.length ? await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/content_units?id=in.(${unitIds.map(encodeURIComponent).join(',')})&select=id,unit_number,title`) : [];
  return {
    books: new Map((books || []).map(r => [String(r.id), r])),
    units: new Map((units || []).map(r => [String(r.id), r])),
  };
}
function wbLegacyRow(row, maps) {
  const meta = row.metadata && typeof row.metadata === 'object' ? row.metadata : {};
  const legacy = meta.legacy && typeof meta.legacy === 'object' ? meta.legacy : {};
  const book = maps.books.get(String(row.book_id || ''));
  const unit = maps.units.get(String(row.unit_id || ''));
  return {
    _content_db: true,
    user_id: row.id,
    creator_id: row.created_by || null,
    title: row.name || '',
    username: row.creator_username || legacy.username || '',
    created_at: row.created_at,
    updated_at: row.updated_at,
    worksheet_type: 'wordtest',
    layout: meta.layout || 'default',
    book: book?.title || legacy.book || '',
    unit: unit?.unit_number != null ? String(unit.unit_number) : (legacy.unit || ''),
    language_point: legacy.language_point || [],
    notes: legacy.notes || '',
  };
}
async function listWordBuilders(env, actor, params) {
  const rows = await supabaseFetchAll(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
    '/rest/v1/collections?collection_type=eq.word_builder&select=id,name,created_by,creator_username,created_at,updated_at,book_id,unit_id,metadata&order=updated_at.desc');
  const allRequested = params.get('all') === '1';
  // Any approved teacher may browse the shared Word Builder library when all=1.
  // Write/delete permissions remain creator/admin-only in the mutation handlers.
  let filtered = allRequested ? (rows || []) : (rows || []).filter(row => wbCanAccess(row, actor));
  const maps = await wbBookUnitMaps(env, filtered);
  filtered = filtered.map(row => wbLegacyRow(row, maps));
  const creatorId = String(params.get('creator_id') || '').trim();
  const creatorUsername = String(params.get('creator_username') || params.get('created_by') || '').trim().toLowerCase();
  const search = String(params.get('search') || '').trim().toLowerCase();
  const book = String(params.get('book') || '').trim().toLowerCase();
  const unit = String(params.get('unit') || '').trim().toLowerCase();
  const layout = String(params.get('layout') || '').trim().toLowerCase();
  if (creatorId) filtered = filtered.filter(r => String(r.creator_id || '') === creatorId);
  if (creatorUsername) filtered = filtered.filter(r => String(r.username || '').toLowerCase() === creatorUsername);
  if (search) filtered = filtered.filter(r => [r.title,r.book,r.unit].some(v => String(v || '').toLowerCase().includes(search)));
  if (book) filtered = filtered.filter(r => String(r.book || '').toLowerCase().includes(book));
  if (unit) filtered = filtered.filter(r => String(r.unit || '').toLowerCase().includes(unit));
  if (layout) filtered = filtered.filter(r => String(r.layout || '').toLowerCase() === layout);
  const total = filtered.length;
  const offset = Math.max(0, Number(params.get('offset')) || 0);
  const limit = Math.min(1000, Math.max(1, Number(params.get('limit')) || 50));
  return {
    data: filtered.slice(offset, offset + limit),
    total,
    current_user: {
      id: actor.user.id,
      username: actor.profile.username || '',
      name: actor.profile.name || actor.profile.username || ''
    }
  };
}
async function getWordBuilder(env, actor, id) {
  const collections = await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/collections?id=eq.${encodeURIComponent(id)}&collection_type=eq.word_builder&select=id,name,created_by,creator_username,created_at,updated_at,book_id,unit_id,metadata&limit=1`);
  const row = collections?.[0];
  if (!row) throw Object.assign(new Error('Word Builder file not found'), { status: 404 });
  // Reading is shared across approved teachers. Saving/deleting still enforces
  // creator/admin ownership separately.
  const items = await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/collection_items?collection_id=eq.${encodeURIComponent(id)}&select=id,content_id,lexical_sense_id,position,settings&order=position.asc,created_at.asc`);
  const lexIds = [...new Set((items || []).map(i => i.content_id).filter(Boolean))];
  const lexical = lexIds.length ? await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/lexical_entries?id=in.(${lexIds.map(encodeURIComponent).join(',')})&select=id,canonical_text,translation_ko`) : [];
  const lexMap = new Map((lexical || []).map(x => [String(x.id), x]));
  const maps = await wbBookUnitMaps(env, [row]);
  const base = wbLegacyRow(row, maps);
  const meta = row.metadata || {};
  const words = [];
  const targets = [];
  const images = {};
  (items || []).forEach((item, index) => {
    const lex = lexMap.get(String(item.content_id)) || {};
    const st = item.settings && typeof item.settings === 'object' ? item.settings : {};
    const eng = st.display_english || lex.canonical_text || '';
    const kor = st.display_korean || lex.translation_ko || '';
    words.push(`${eng}, ${kor}`);
    targets.push({
      lexical_entry_id: item.content_id || null,
      lexical_sense_id: item.lexical_sense_id || null,
      position: Number.isFinite(Number(item.position)) ? Number(item.position) : index + 1,
      english: eng,
      korean: kor,
    });
    if (st.image) images[`${String(eng).toLowerCase()}_${index}`] = { ...st.image, word: eng, index };
  });
  const fallbackImages = meta.legacy_images_snapshot && typeof meta.legacy_images_snapshot === 'object' ? meta.legacy_images_snapshot : {};
  return {
    ...base,
    words,
    targets,
    settings: JSON.stringify(meta.worksheet_settings || {}),
    images: JSON.stringify(Object.keys(images).length ? images : fallbackImages),
    passage_text: meta.passage_text || '',
  };
}
async function wbResolveBookUnit(env, bookText, unitText) {
  const book = String(bookText || '').trim();
  let bookId = null, unitId = null;
  if (book) {
    const rows = await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
      `/rest/v1/content_books?title=ilike.${encodeURIComponent(book)}&select=id,title&limit=2`);
    if (rows?.length === 1) bookId = rows[0].id;
  }
  const unit = String(unitText || '').trim();
  if (bookId && /^\d+$/.test(unit)) {
    const rows = await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
      `/rest/v1/content_units?book_id=eq.${encodeURIComponent(bookId)}&unit_number=eq.${Number(unit)}&select=id&limit=1`);
    if (rows?.[0]) unitId = rows[0].id;
  }
  return { bookId, unitId };
}
async function saveWordBuilder(env, actor, body) {
  const words = Array.isArray(body.words) ? body.words : String(body.words || '').split('\n').filter(Boolean);
  const parsed = words.map(line => {
    const text = String(line || '').trim();
    const comma = text.indexOf(',');
    const eng = (comma >= 0 ? text.slice(0, comma) : text).trim();
    const kor = (comma >= 0 ? text.slice(comma + 1) : text).trim();
    return { line: text, eng, kor };
  }).filter(x => x.eng);
  const allLex = await supabaseFetchAll(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
    '/rest/v1/lexical_entries?select=id,canonical_text,normalized_text,translation_ko,entry_type');
  let lexMap = new Map();
  for (const row of allLex || []) {
    const key = wbNorm(row.normalized_text || row.canonical_text);
    if (!lexMap.has(key)) lexMap.set(key, []);
    lexMap.get(key).push(row);
  }
  const missing = [];
  const seenMissing = new Set();
  for (const w of parsed) {
    const key = wbNorm(w.eng);
    if (!lexMap.has(key) && !seenMissing.has(key)) {
      seenMissing.add(key);
      missing.push({
        canonical_text: w.eng,
        entry_type: /\s/.test(w.eng) ? 'fixed_expression' : 'word',
        translation_ko: w.kor || null,
        metadata: { source: 'word_builder', authored_from_teacher_tool: true },
        status: 'review',
      });
    }
  }
  if (missing.length) {
    await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY, '/rest/v1/lexical_entries', {
      method: 'POST',
      headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify(missing),
    });
    const refreshed = await supabaseFetchAll(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
      '/rest/v1/lexical_entries?select=id,canonical_text,normalized_text,translation_ko,entry_type');
    lexMap = new Map();
    for (const row of refreshed || []) {
      const key = wbNorm(row.normalized_text || row.canonical_text);
      if (!lexMap.has(key)) lexMap.set(key, []);
      lexMap.get(key).push(row);
    }
  }
  const senses = await supabaseFetchAll(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
    '/rest/v1/lexical_senses?select=id,lexical_entry_id,translation_ko,normalized_translation_ko');
  let senseMap = new Map();
  for (const row of senses || []) {
    senseMap.set(String(row.lexical_entry_id) + '|' + wbNorm(row.normalized_translation_ko || row.translation_ko), row);
  }
  const missingSenses = [];
  const seenSenseKeys = new Set();
  for (const w of parsed) {
    if (!w.kor) continue;
    const candidates = lexMap.get(wbNorm(w.eng)) || [];
    const exact = candidates.find(x => wbNorm(x.translation_ko) === wbNorm(w.kor));
    const lex = exact || candidates[0];
    if (!lex) continue;
    const key = String(lex.id) + '|' + wbNorm(w.kor);
    if (!senseMap.has(key) && !seenSenseKeys.has(key)) {
      seenSenseKeys.add(key);
      missingSenses.push({
        lexical_entry_id: lex.id,
        translation_ko: w.kor,
        is_primary: false,
        source: 'word_builder',
        metadata: { authored_from_teacher_tool: true },
        status: 'review',
      });
    }
  }
  if (missingSenses.length) {
    await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY, '/rest/v1/lexical_senses', {
      method: 'POST',
      headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify(missingSenses),
    });
    const refreshedSenses = await supabaseFetchAll(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
      '/rest/v1/lexical_senses?select=id,lexical_entry_id,translation_ko,normalized_translation_ko');
    senseMap = new Map();
    for (const row of refreshedSenses || []) {
      senseMap.set(String(row.lexical_entry_id) + '|' + wbNorm(row.normalized_translation_ko || row.translation_ko), row);
    }
  }

  const settings = wbParseJson(body.settings, {});
  const images = wbParseJson(body.images, {});
  const imageByIndex = new Map();
  Object.values(images || {}).forEach(img => {
    if (img && Number.isFinite(Number(img.index))) imageByIndex.set(Number(img.index), img);
  });
  const { bookId, unitId } = await wbResolveBookUnit(env, body.book, body.unit);
  const metadata = {
    source_app: 'word_builder',
    storage_schema_version: 3,
    layout: body.layout || 'default',
    worksheet_settings: settings,
    passage_text: body.passage_text || '',
    legacy: {
      book: body.book || null,
      unit: body.unit || null,
      notes: body.notes || null,
      language_point: Array.isArray(body.language_point) ? body.language_point : (body.language_point ? [body.language_point] : []),
      username: actor.profile.username || null,
    },
  };
  let collectionId = String(body.user_id || '').trim();
  if (collectionId) {
    const current = await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
      `/rest/v1/collections?id=eq.${encodeURIComponent(collectionId)}&collection_type=eq.word_builder&select=id,created_by,creator_username&limit=1`);
    if (!current?.[0]) collectionId = '';
    else if (!wbCanAccess(current[0], actor)) throw Object.assign(new Error('Not allowed'), { status: 403 });
  }
  if (collectionId) {
    await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
      `/rest/v1/collections?id=eq.${encodeURIComponent(collectionId)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          name: body.title || 'Untitled Word Builder',
          book_id: bookId, unit_id: unitId, metadata,
          created_by: actor.user.id, creator_username: actor.profile.username || null,
        }),
      });
  } else {
    const created = await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY, '/rest/v1/collections', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify([{
        name: body.title || 'Untitled Word Builder',
        slug: `word-builder-${crypto.randomUUID()}`,
        collection_type: 'word_builder',
        book_id: bookId, unit_id: unitId, metadata, status: 'draft',
        created_by: actor.user.id, creator_username: actor.profile.username || null,
      }]),
    });
    collectionId = created?.[0]?.id;
  }
  if (!collectionId) throw new Error('Failed to save Word Builder collection');
  await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/collection_items?collection_id=eq.${encodeURIComponent(collectionId)}`, { method: 'DELETE' });
  const itemRows = parsed.map((w, index) => {
    const candidates = lexMap.get(wbNorm(w.eng)) || [];
    const exact = candidates.find(x => wbNorm(x.translation_ko) === wbNorm(w.kor));
    const lex = exact || candidates[0];
    if (!lex) throw new Error(`Could not resolve lexical entry: ${w.eng}`);
    const itemSettings = { display_english: w.eng, display_korean: w.kor, legacy_word_line: w.line };
    if (imageByIndex.has(index)) itemSettings.image = imageByIndex.get(index);
    const sense = w.kor ? senseMap.get(String(lex.id) + '|' + wbNorm(w.kor)) : null;
    return { collection_id: collectionId, content_type: 'lexical_entry', content_id: lex.id, lexical_sense_id: sense?.id || null, position: index + 1, section_name: 'Vocabulary', settings: itemSettings };
  });
  if (itemRows.length) {
    await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY, '/rest/v1/collection_items', {
      method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(itemRows),
    });
  }
  const targets = itemRows.map((item, index) => ({
    lexical_entry_id: item.content_id || null,
    lexical_sense_id: item.lexical_sense_id || null,
    position: Number.isFinite(Number(item.position)) ? Number(item.position) : index + 1,
    english: parsed[index]?.eng || '',
    korean: parsed[index]?.kor || '',
  }));
  return {
    id: collectionId,
    title: body.title || 'Untitled Word Builder',
    book_id: bookId || null,
    unit_id: unitId || null,
    targets,
  };
}
async function deleteWordBuilder(env, actor, id) {
  const rows = await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/collections?id=eq.${encodeURIComponent(id)}&collection_type=eq.word_builder&select=id,created_by,creator_username&limit=1`);
  const row = rows?.[0];
  if (!row) throw Object.assign(new Error('Word Builder file not found'), { status: 404 });
  if (!wbCanAccess(row, actor)) throw Object.assign(new Error('Not allowed'), { status: 403 });
  await supabaseFetch(env.CONTENT_SUPABASE_URL, env.CONTENT_SUPABASE_SERVICE_ROLE_KEY,
    `/rest/v1/collections?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    try {
      if (!env.SCORES_SUPABASE_SERVICE_ROLE_KEY || !env.CONTENT_SUPABASE_SERVICE_ROLE_KEY) {
        return json(origin, 503, { success: false, error: 'Worker secrets are not configured' });
      }
      const url = new URL(req.url);
      const action = url.searchParams.get('action') || '';
      if (action.startsWith('word_builder_')) {
        const actor = await requireApprovedUser(req, env);
        if (req.method === 'GET' && action === 'word_builder_list') {
          const result = await listWordBuilders(env, actor, url.searchParams);
          return json(origin, 200, { success: true, ...result });
        }
        if (req.method === 'GET' && action === 'word_builder_get') {
          return json(origin, 200, { success: true, worksheet: await getWordBuilder(env, actor, url.searchParams.get('id') || '') });
        }
        if (req.method === 'POST' && action === 'word_builder_save') {
          const body = await req.json().catch(() => null);
          if (!body) return json(origin, 400, { success: false, error: 'Invalid JSON' });
          return json(origin, 200, { success: true, ...(await saveWordBuilder(env, actor, body)) });
        }
        if (req.method === 'POST' && action === 'word_builder_delete') {
          const body = await req.json().catch(() => null);
          if (!body?.id) return json(origin, 400, { success: false, error: 'Missing id' });
          await deleteWordBuilder(env, actor, body.id);
          return json(origin, 200, { success: true });
        }
        return json(origin, 405, { success: false, error: 'Method not allowed' });
      }
      const adminActor = await requireAdmin(req, env);
      if (req.method === 'GET' && action === 'search_books') return json(origin, 200, { success: true, books: await searchBooks(env, url.searchParams.get('q')) });
      if (req.method === 'GET' && action === 'list_level_tests') return json(origin, 200, { success: true, tests: await listLevelTests(env) });
      if (req.method === 'GET' && action === 'list_archived_level_tests') return json(origin, 200, { success: true, tests: await listLevelTests(env, true) });
      if (req.method === 'GET') return json(origin, 200, { success: true, classes: await listClasses(env) });
      if (req.method !== 'POST') return json(origin, 405, { success: false, error: 'Method not allowed' });
      const body = await req.json().catch(() => null);
      if (!body) return json(origin, 400, { success: false, error: 'Invalid JSON' });
      if (body.action === 'enroll_visitor_student') return json(origin, 201, { success: true, ...await enrollVisitorStudent(env, body) });
      if (body.action === 'level_test_detail') return json(origin, 200, { success: true, ...await levelTestDetail(env, body) });
      if (body.action === 'save_manual_level_test') return json(origin, 200, { success: true, ...await saveManualLevelTest(env, body, adminActor) });
      if (body.action === 'create_manual_level_test') return json(origin, 201, { success: true, ...await createManualLevelTest(env, body, adminActor) });
      if (body.action === 'set_level_test_archived') return json(origin, 200, { success: true, archived_at: await setLevelTestArchived(env, body) });
      if (action === 'update_class') return json(origin, 200, { success: true, class: await updateClass(env, body) });
      return json(origin, 201, { success: true, class: await createClass(env, body) });
    } catch (error) {
      return json(origin, error.status || 500, { success: false, error: error.message || 'Unexpected error' });
    }
  }
};
