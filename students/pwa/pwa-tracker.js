/* Shared PWA telemetry. Explicit initialization; no automatic network calls.
 * A caller supplies an authenticated transport: send(event) => Promise.
 * Transport must derive student identity from the verified session, not the payload.
 */
const APPS = new Set(['willena','worlds_beyond','exam_trap']);
const EVENTS = new Set(['browser_launch','standalone_launch','installed','prompt_shown','prompt_dismissed','prompt_accepted']);
const instances = new Map();
let volatileDevice;
function deviceId() {
  const key = 'willena:pwa-telemetry-device:v1';
  try {
    let id = localStorage.getItem(key);
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      id = crypto.randomUUID(); localStorage.setItem(key,id);
    }
    return id;
  } catch { return volatileDevice ||= crypto.randomUUID(); }
}
export function platform() {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1)) return 'ios';
  return /Windows|Macintosh|Linux|CrOS/i.test(ua) ? 'desktop' : 'other';
}
export function isInstalledLaunch() {
  return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches ||
    (matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement && !document.webkitFullscreenElement);
}
export function createPwaTracker({appKey,send,launchEvent,observeInstall=true}) {
  if (!APPS.has(appKey) || typeof send !== 'function') throw new TypeError('Invalid PWA tracker configuration');
  if (instances.has(appKey)) return instances.get(appKey);
  const id = deviceId();
  const launchType = launchEvent === undefined ? (isInstalledLaunch() ? 'standalone_launch' : 'browser_launch') : launchEvent;
  let queue = Promise.resolve();
  let stopped = false;
  let launchRecorded = false;
  function record(event) {
    if (stopped || !EVENTS.has(event)) return Promise.resolve(false);
    const payload = {app_key:appKey,device_id:id,platform:platform(),event,event_id:crypto.randomUUID()};
    queue = queue.then(async () => {
      try { await send(payload); return true; } catch { return false; }
    });
    return queue;
  }
  let launchPending;
  function launch() {
    if (!launchType) return Promise.resolve(false);
    if (launchRecorded) return Promise.resolve(true);
    if (launchPending) return launchPending;
    launchPending = record(launchType).then(ok => {
      launchRecorded = ok; launchPending = null; return ok;
    });
    return launchPending;
  }
  const installed = () => { void record('installed'); };
  if (observeInstall) window.addEventListener('appinstalled',installed);
  const tracker = {launch,record,dispose() {
    stopped = true; window.removeEventListener('appinstalled',installed); instances.delete(appKey);
  }};
  instances.set(appKey,tracker);
  return tracker;
}
