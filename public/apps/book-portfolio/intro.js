// Seb Neil reference: three credits across the middle, a large lower-right
// counter, then a curved upward curtain revealing the prepared gallery.
export function createIntro(onLeaveEnd) {
  const overlay = document.createElement('div');
  overlay.className = 'loading-mask';
  overlay.tabIndex = -1;
  overlay.setAttribute('aria-label','포트폴리오 인트로');
  overlay.innerHTML = `<div class="loading-panel"><div class="loading-surface">
    <div class="loading-credits" data-step="0"><span>임동영</span><span>출판 마케터를 향해</span><span>based in Seoul</span><div class="loading-ink" aria-hidden="true"><span>임동영</span><span>출판 마케터를 향해</span><span>based in Seoul</span></div></div>
    <div class="loading-counter" role="progressbar" aria-label="포트폴리오 준비" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="loading-number">0</span><span class="loading-percent">%</span></div>
    <a class="loading-skip" href="#gallery/index">인트로 건너뛰고 Index 보기</a>
  </div></div>`;
  document.body.classList.add('gallery-intro-active');
  const surroundings = [...document.querySelectorAll('.header,main,.footer')].map(element => ({element,inert:element.inert}));
  surroundings.forEach(({element}) => { element.inert = true; });
  document.body.append(overlay);
  overlay.focus({preventScroll:true});
  const number = overlay.querySelector('.loading-number');
  const counter = overlay.querySelector('.loading-counter');
  const credits = overlay.querySelector('.loading-credits');
  // The user explicitly requested this entrance even when reduced motion is set.
  const preference = {matches:false};
  const began = performance.now();
  let assetsReady = false, disposed = false, leaving = false, frame = 0, removeTimer = 0, completionTime = 0;
  let springRoot = 8;
  for (let i = 0; i < 12; i++) {
    const exp = Math.exp(-springRoot);
    springRoot -= ((1 + springRoot) * exp - .001) / (-springRoot * exp);
  }
  const frequency = springRoot / 5.5;
  function setValue(value) {
    number.textContent = String(value);
    counter.setAttribute('aria-valuenow',String(value));
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    clearTimeout(removeTimer);
    overlay.removeEventListener('transitionend',transitionFinished);
    overlay.remove();
    surroundings.forEach(({element,inert}) => { element.inert = inert; });
    document.body.classList.remove('gallery-intro-active');
  }
  function finish() {
    if (disposed) return;
    const hadFocus = overlay.contains(document.activeElement);
    dispose();
    onLeaveEnd?.();
    if (hadFocus) document.querySelector('main')?.focus({preventScroll:true});
  }
  function transitionFinished(event) {
    if (event.target === overlay && event.propertyName === 'transform') finish();
  }
  function leave() {
    if (leaving || disposed) return;
    leaving = true;
    setValue(100);
    cancelAnimationFrame(frame);
    overlay.classList.add('is-leaving');
    overlay.addEventListener('transitionend',transitionFinished);
    removeTimer = setTimeout(finish,preference.matches ? 0 : 580);
  }
  overlay.addEventListener('keydown',event => {
    if (event.key === 'Escape') { event.preventDefault(); finish(); }
    if (event.key === 'Tab') { event.preventDefault(); overlay.querySelector('a').focus(); }
  });
  let previousStep = -1, previousValue = -1;
  function tick(now) {
    if (disposed) return;
    const elapsed = (now - began) * 1.25;
    credits.style.setProperty('--reveal', `${preference.matches ? 100 : Math.max(0,Math.min(100,(elapsed - 700) / 36))}%`);
    const step = preference.matches ? 3 : Math.min(3,Math.floor(elapsed / 650));
    if (step !== previousStep) { credits.dataset.step = String(step); previousStep = step; }
    const seconds = elapsed / 1000;
    let value = Math.min(99,Math.round((1 - (1 + frequency * seconds) * Math.exp(-frequency * seconds)) * 100));
    if (assetsReady && elapsed >= (preference.matches ? 100 : 4800)) {
      value = 100;
      if (!completionTime) completionTime = now;
    }
    if (value !== previousValue) { setValue(value); previousValue = value; }
    if (completionTime && now - completionTime >= (preference.matches ? 0 : 240)) leave();
    if (!leaving) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  return {ready:() => { assetsReady = true; },dispose};
}
