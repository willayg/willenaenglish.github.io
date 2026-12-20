// Authenticated Game Scores RPC; auth.uid() supplies the student, never the payload.
import {createPwaTracker,isInstalledLaunch} from './pwa-tracker.js?v=2';
const RPC='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/record_student_app_installation_event';
const KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';

export function classifyLaunch({inApp, marker, appKey, sameAppNavigation}) {
  if (inApp) return marker === appKey ? 'standalone_launch' : null;
  return sameAppNavigation ? null : 'browser_launch';
}

export function startPwaTelemetry({appKey,scope}) {
  if (window !== window.top) return null; // Never count embeds as an app opening.
  const url = new URL(location.href);
  const marker = url.searchParams.get('pwa_launch');
  const inApp = isInstalledLaunch();
  let sameAppNavigation = false;
  try {
    const ref = new URL(document.referrer);
    sameAppNavigation = ref.origin === url.origin &&
      (appKey === 'willena' ? /^\/students\/(?:dashboard(?:\.html)?\/?|login(?:\.html)?\/?)$/.test(ref.pathname) : ref.pathname.startsWith(scope));
  } catch {}
  const launchEvent = classifyLaunch({inApp,marker,appKey,sameAppNavigation});
  // Consume the manifest marker; reloads and in-app navigation are not new launches.
  if (marker === appKey) {
    url.searchParams.delete('pwa_launch');
    try { history.replaceState(history.state, '', url); } catch {}
  }
  let sessionPromise;
  function session() {
    if (sessionPromise) return sessionPromise;
    const api = window.WillenaAPI;
    sessionPromise = (async () => {
      const token = api?.getLocalAccessToken?.();
      if (token) {
        try {
          const claim = JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
          if (claim.exp * 1000 > Date.now() + 5000) return token;
        } catch {}
      }
      if (!api?.fetch) return null;
      const response = await api.fetch('/.netlify/functions/supabase_auth?action=refresh', {
        credentials:'include', cache:'no-store', signal:AbortSignal.timeout(7000)
      });
      if (!response.ok) return null;
      return (await response.json()).access_token || null;
    })().catch(() => null);
    return sessionPromise;
  }
  const tracker = createPwaTracker({appKey,launchEvent,observeInstall:false,send:async event => {
    const token = await session();
    if (!token) throw Error('No session');
    const response = await fetch(RPC,{method:'POST',credentials:'omit',cache:'no-store',
      headers:{apikey:KEY,Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify(Object.fromEntries(Object.entries(event).map(([key,value])=>['p_'+key,value]))),
      signal:AbortSignal.timeout(7000),keepalive:true});
    if (!response.ok) throw Error('Install telemetry unavailable');
  }});
  void tracker.launch();
  return tracker;
}
