// Shared teacher-session repair helper.
// Verifies the access cookie and uses the refresh-token cookie when needed.

const REFRESH_INTERVAL = 1000 * 60 * 35; // 35 minutes
const MIN_FOCUS_REFRESH_AGE = 1000 * 60 * 15;

let refreshTimer = null;
let lastRefreshAt = 0;
let refreshInFlight = null;

async function sessionRequest() {
  const path = '/.netlify/functions/supabase_auth?action=whoami&_=' + Date.now();

  if (window.WillenaAPI && typeof window.WillenaAPI.fetch === 'function') {
    return window.WillenaAPI.fetch(path, {
      method: 'GET',
      cache: 'no-store',
    });
  }

  return fetch(path, {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
}

async function refreshRequest() {
  const path = '/.netlify/functions/supabase_auth?action=refresh&_=' + Date.now();

  if (window.WillenaAPI && typeof window.WillenaAPI.fetch === 'function') {
    return window.WillenaAPI.fetch(path, {
      method: 'GET',
      cache: 'no-store',
    });
  }

  return fetch(path, {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
}

// All staff callers use this single refresh path. Keep the existing HttpOnly
// refresh cookie; do not introduce a second browser refresh-token mechanism.
let credentialRefreshInFlight = null;
export function refreshTeacherCredentials() {
  if (credentialRefreshInFlight) return credentialRefreshInFlight;
  const perform = async () => {
    const response = await refreshRequest();
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.success && data.access_token) {
      window.WillenaAPI?.setLocalTokens?.(data.access_token, data.refresh_token || '');
    }
    return { ok: response.ok, status: response.status, data };
  };
  // Same-origin tabs and embedded tools may otherwise rotate the same cookie
  // concurrently. Web Locks is optional; older browsers retain single-flight.
  credentialRefreshInFlight = (async () => {
    if (typeof navigator.locks?.request === 'function') {
      return navigator.locks.request('willena-staff-auth-refresh', perform);
    }
    return perform();
  })().finally(() => { credentialRefreshInFlight = null; });
  return credentialRefreshInFlight;
}

function redirectAuthenticatedLogin(data) {
  if (!/\/Teachers\/(?:login|signin)(?:\.html)?\/?$/i.test(window.location.pathname)) return;
  if (!data?.success) return;

  const params = new URLSearchParams(window.location.search);
  const requested = params.get('redirect');
  const target = requested && requested.startsWith('/') && !/^https?:/i.test(requested)
    ? requested
    : '/Teachers/index.html';

  window.location.replace(target);
}

let sessionCheckInFlight = null;

// Return null only for an explicitly rejected session. Temporary outages remain distinguishable.
export function ensureTeacherSession() {
  if (sessionCheckInFlight) return sessionCheckInFlight;
  sessionCheckInFlight = (async () => {
    try {
      let response = await sessionRequest();
      let data = await response.json().catch(() => ({}));
      if (response.ok && data.success && data.user_id) {
        lastRefreshAt = Date.now();
        return data;
      }
      if (response.status !== 401 && response.status !== 403) {
        return { success: false, temporary: true, reason: 'whoami_unavailable' };
      }

      const refreshed = await refreshTeacherCredentials();
      const refreshData = refreshed.data;
      if (!refreshed.ok || !refreshData.success) {
        // Another tab may have renewed the session while this request waited.
        const retry = await sessionRequest();
        const retryData = await retry.json().catch(() => ({}));
        if (retry.ok && retryData.success && retryData.user_id) {
          lastRefreshAt = Date.now();
          return retryData;
        }
        // The worker uses "Refresh failed" for network errors AND rejected tokens.
        // Only an explicitly absent/invalid refresh credential plus a rejected
        // identity check is definitive; ambiguous failures retain the login.
        const reason = String(refreshData.message || refreshData.error || '');
        if ((retry.status === 401 || retry.status === 403) &&
            /^(?:no refresh token|invalid refresh token|refresh token not found)$/i.test(reason)) return null;
        return { success: false, temporary: true, reason: 'refresh_unavailable' };
      }

      response = await sessionRequest();
      data = await response.json().catch(() => ({}));
      if (response.ok && data.success && data.user_id) {
        lastRefreshAt = Date.now();
        return data;
      }
      // A successful refresh followed by a failed verification is inconsistent,
      // not evidence that the user deliberately logged out.
      if (response.status === 401 || response.status === 403) {
        return { success: false, temporary: true, reason: 'verification_unavailable' };
      }
      return { success: false, temporary: true, reason: 'verification_unavailable' };
    } catch (error) {
      console.debug('[auth-refresh] teacher session check temporarily unavailable', error);
      return { success: false, temporary: true, reason: 'network_error' };
    }
  })().finally(() => { sessionCheckInFlight = null; });
  return sessionCheckInFlight;
}

async function repairSession() {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const data = await ensureTeacherSession();

      if (!data?.success) {
        console.debug('[auth-refresh] teacher session repair did not succeed');
        return false;
      }

      console.debug('[auth-refresh] teacher session verified or repaired');
      try {
        window.dispatchEvent(new CustomEvent('auth:refreshed'));
      } catch {}

      redirectAuthenticatedLogin(data);
      return true;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

function scheduleRefresh() {
  if (refreshTimer) clearInterval(refreshTimer);
  refreshTimer = setInterval(repairSession, REFRESH_INTERVAL);
}

function repairAfterReturning() {
  if (document.visibilityState === 'hidden') return;
  const elapsed = Date.now() - lastRefreshAt;
  if (!lastRefreshAt || elapsed >= MIN_FOCUS_REFRESH_AGE) {
    repairSession();
  }
}

export function ensureAuthRefresh() {
  if (window.__authRefreshInitialized) return;
  window.__authRefreshInitialized = true;

  repairSession().finally(scheduleRefresh);

  window.addEventListener('focus', repairAfterReturning);
  document.addEventListener('visibilitychange', repairAfterReturning);
  window.addEventListener('online', repairAfterReturning);
}

if (typeof window !== 'undefined') {
  window.ensureAuthRefresh = ensureAuthRefresh;
  window.ensureTeacherSession = ensureTeacherSession;
}
