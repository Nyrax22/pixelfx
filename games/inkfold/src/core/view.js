// The part of the screen the game draws on. It is always played in landscape: while a phone or tablet is held upright the
// whole picture is turned by a quarter, also where the browser cannot turn or lock the screen itself (iPhone).
export const view = { w: innerWidth, h: innerHeight, turned: false };
const subs = [], hand = matchMedia('(pointer: coarse)');
let last = '';
export function fit() {
  const W = innerWidth, H = innerHeight, t = hand.matches && H > W, k = `${W}x${H}${t}`; if (k === last || !W || !H) return; last = k; view.turned = t; view.w = t ? H : W; view.h = t ? W : H;
  const R = document.documentElement; R.style.setProperty('--w', view.w + 'px'); R.style.setProperty('--h', view.h + 'px'); R.style.setProperty('--vw', view.w / 100 + 'px'); R.classList.toggle('turned', t); for (const f of subs) f();
}
// Runs f whenever the size changes.
export const onFit = (f) => { subs.push(f); };
// Where a pointer is on the picture.
export const ptX = (e) => (view.turned ? e.clientY : e.clientX);
export const ptY = (e) => (view.turned ? innerWidth - e.clientX : e.clientY);
export function rectOf(el) { const r = el.getBoundingClientRect(); return view.turned ? { left: r.top, top: innerWidth - r.right, width: r.height, height: r.width } : { left: r.left, top: r.top, width: r.width, height: r.height }; }
const again = () => { fit(); setTimeout(fit, 120); setTimeout(fit, 500); };
addEventListener('resize', fit); addEventListener('orientationchange', again); document.addEventListener('fullscreenchange', again); window.visualViewport?.addEventListener('resize', fit); fit();

// Fills the whole screen and holds it in landscape where the browser can. Has to be called from a tap.
export const canFill = () => !!(document.fullscreenEnabled && document.documentElement.requestFullscreen);
export async function fill() {
  if (!canFill()) return false; try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { return false; } try { await screen.orientation?.lock?.('landscape'); } catch { /* the picture turns by itself */ } return true;
}
export const unfill = () => { try { screen.orientation?.unlock?.(); if (document.fullscreenElement) document.exitFullscreen(); } catch { /* fine */ } };
export const isHand = () => hand.matches;
