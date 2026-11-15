import React, {useEffect, useRef, useState} from 'react';

export default function OrbitalHero({description}) {
  const scene = useRef(null);
  const [still, setStill] = useState(true);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    const updatePreference = () => setStill(preference.matches || Boolean(connection?.saveData));
    const updateVisibility = () => setTabVisible(!document.hidden);
    updatePreference();
    updateVisibility();
    preference.addEventListener('change', updatePreference);
    connection?.addEventListener('change', updatePreference);
    document.addEventListener('visibilitychange', updateVisibility);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(scene.current);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', updatePreference);
      connection?.removeEventListener('change', updatePreference);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    const node = scene.current;
    if (still) {
      node.style.setProperty('--earth-parallax', '0px');
      node.style.setProperty('--spacecraft-parallax', '0px');
      return;
    }
    if (!visible || !tabVisible) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const {top, height, width} = node.getBoundingClientRect();
      const distance = Math.min(Math.max(-top, 0), height);
      const depth = width <= 650 ? .12 : .22;
      node.style.setProperty('--earth-parallax', `${distance * depth}px`);
      node.style.setProperty('--spacecraft-parallax', `${distance * depth * .5}px`);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, {passive: true});
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [still, visible, tabVisible]);

  return <>
    <div ref={scene} className="orbital-scene" data-still={still} data-running={!still && visible && tabVisible}
      role="img" aria-label={description}>
      <div className="orbital-earth-depth">
        <div className="orbital-earth orbital-earth-first"><img src="/hero-earth.webp" width="1041" height="693" alt="" fetchPriority="high" decoding="async"/></div>
        <div className="orbital-earth orbital-earth-next" aria-hidden="true"><img src="/hero-earth.webp" width="1041" height="693" alt="" decoding="async"/></div>
      </div>
      <div className="orbital-spacecraft-depth">
        <div className="orbital-spacecraft"><img src="/hero-hubble-cutout.webp" width="1100" height="826" alt="" decoding="async"/></div>
      </div>
    </div>
    <div className="orbital-footer">
      <p className="orbital-credit">Animated composite · NASA imagery<br/>
        <a href="https://spaceplace.nasa.gov/big-bang/en/" target="_blank" rel="noreferrer">Hubble</a>
        <span aria-hidden="true"> / </span>
        <a href="https://www.nasa.gov/image-article/earths-horizon-clouds-over-south-pacific-ocean/" target="_blank" rel="noreferrer">Earth</a>
      </p>
    </div>
  </>;
}
