let scroller = null;

export function scrollPageTo(target, {immediate = false} = {}) {
  if (target == null) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (scroller) {
    const offset = typeof target === 'number' ? 0 : -(parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
    scroller.resize();
    scroller.scrollTo(target, {offset, immediate:immediate || reduceMotion});
  } else {
    const behavior = immediate || reduceMotion ? 'instant' : 'smooth';
    if (typeof target === 'number') window.scrollTo({top:target, behavior});
    else target.scrollIntoView({behavior});
  }
}

export function setupSmoothScrolling() {
  const preference = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
  let disposed = false;
  let revision = 0;
  const update = async () => {
    const current = ++revision;
    scroller?.destroy();
    scroller = null;
    if (!preference.matches) return;
    try {
      const {default:Lenis} = await import('lenis');
      if (disposed || current !== revision || !preference.matches) return;
      scroller = new Lenis({
        autoRaf:true,
        lerp:0.1,
        smoothWheel:true,
        syncTouch:false,
        anchors:false, // Hash routes belong to the SPA; section links use scrollPageTo.
        respectReducedMotion:true,
        prevent:node => node.classList.contains('model'),
      });
    } catch { /* Native scrolling remains available if the optional chunk fails. */ }
  };
  const keyboard = event => {
    if (scroller && ['Tab','ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)) {
      scroller.scrollTo(scroller.actualScroll, {immediate:true});
    }
  };
  const repeatLink = event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href^="#/"]');
    if (!link || link.target || link.hasAttribute('download') || link.hash !== window.location.hash) return;
    event.preventDefault();
    const section = new URLSearchParams(link.hash.split('?')[1]).get('section');
    scrollPageTo(section ? document.getElementById(section) : 0);
  };
  update();
  preference.addEventListener('change', update);
  window.addEventListener('keydown', keyboard);
  document.addEventListener('click', repeatLink);
  return () => {
    disposed = true;
    revision++;
    preference.removeEventListener('change', update);
    window.removeEventListener('keydown', keyboard);
    document.removeEventListener('click', repeatLink);
    scroller?.destroy();
    scroller = null;
  };
}
