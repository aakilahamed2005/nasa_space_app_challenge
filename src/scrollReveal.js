// Content stays visible by default; only entering items receive a short animation.
// One observer replaces continuous scroll handlers and is disposed on route changes.
export function setupScrollReveal(root) {
  if (!root || !window.IntersectionObserver || typeof root.animate !== 'function') return;

  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pending = new Set(root.querySelectorAll([
    '.mission-facts > div',
    '.mission-article section > .kicker',
    '.mission-article section > h2',
    '.mission-article section > p',
    '.science-section',
    '.instrument-list > details',
    '.timeline > li',
    '.legacy-note',
    '.mission-check',
    '.mission-sources li',
    '.mission-next',
  ].join(',')));
  const animations = new Map();
  const observer = new IntersectionObserver(entries => {
    let order = 0;
    for (const entry of entries) {
      const node = entry.target;
      if (!entry.isIntersecting || !pending.has(node)) continue;
      pending.delete(node);
      observer.unobserve(node);
      const focused = document.activeElement;
      if (preference.matches || (root.contains(focused) && (node.contains(focused) || focused.contains(node)))) continue;
      const animation = node.animate([
        {opacity:0, transform:'translateY(18px)'},
        {opacity:1, transform:'translateY(0)'},
      ], {
        duration:560,
        delay:Math.min(order++, 3) * 45,
        easing:'cubic-bezier(0.22, 1, 0.36, 1)',
        fill:'backwards',
      });
      animations.set(node, animation);
      animation.onfinish = () => { animations.delete(node); animation.cancel(); };
    }
  }, {threshold:0.08, rootMargin:'0px 0px -24px 0px'});

  const stopAnimations = () => {
    animations.forEach(animation => animation.cancel());
    animations.clear();
  };
  const applyPreference = () => {
    observer.disconnect();
    if (preference.matches) stopAnimations();
    else pending.forEach(node => observer.observe(node));
  };
  const revealFocused = event => {
    // Section jumps and tabbing never leave the active control faded out.
    for (const node of pending) {
      if (node.contains(event.target) || event.target.contains(node)) {
        pending.delete(node);
        observer.unobserve(node);
      }
    }
    for (const [node, animation] of animations) {
      if (node.contains(event.target) || event.target.contains(node)) {
        animation.cancel();
        animations.delete(node);
      }
    }
  };
  applyPreference();
  preference.addEventListener('change', applyPreference);
  root.addEventListener('focusin', revealFocused);
  return () => {
    observer.disconnect();
    stopAnimations();
    preference.removeEventListener('change', applyPreference);
    root.removeEventListener('focusin', revealFocused);
  };
}
