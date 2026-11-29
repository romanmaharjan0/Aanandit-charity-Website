import { useCallback, useEffect, useRef, useState } from 'react';

const SLIDES = [
  ['/images/hero-child.jpg', 'A young child smiling'],
  ['/images/hero-meals.png', 'Children sharing a meal at the centre'],
  ['/images/hero-school-supplies.png', 'A child receiving school supplies from volunteers'],
  ['/images/hero-learning.jpeg', 'Children learning together through play'],
  ['/images/hero-community-garden.jpg', 'Community members working together in a vegetable garden'],
  ['/images/hero-tailoring.jpg', 'A woman building sewing skills with a child nearby'],
  ['/images/hero-skills-training.jpg', 'Students taking part in practical skills training']
];

// Photo slider: changes every 3 seconds, pauses on hover/focus or when the tab is hidden.
export default function HeroSlider() {
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState(() => new Set([0]));
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(typeof document !== 'undefined' && document.hidden);
  const [resetKey, setResetKey] = useState(0);
  const wrapRef = useRef(null);

  const show = useCallback((index) => setActive((index + SLIDES.length) % SLIDES.length), []);

  // Once a slide has been shown, load it eagerly from then on.
  useEffect(() => {
    setLoaded((s) => (s.has(active) ? s : new Set(s).add(active)));
  }, [active]);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (paused || hidden) return undefined;
    const timer = setInterval(() => setActive((a) => (a + 1) % SLIDES.length), 3000);
    return () => clearInterval(timer);
  }, [paused, hidden, resetKey]);

  return (
    <div
      className="hero-visual"
      ref={wrapRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => { if (!wrapRef.current?.contains(e.relatedTarget)) setPaused(false); }}
    >
      <div className="hero-photo" aria-label="Photos from Aanandit Charity Centre">
        {SLIDES.map(([src, alt], i) => (
          <img
            key={src}
            className={i === active ? 'is-active' : undefined}
            src={src}
            alt={alt}
            loading={i === 0 || loaded.has(i) ? 'eager' : 'lazy'}
            fetchPriority={i === 0 ? 'high' : undefined}
          />
        ))}
      </div>
      <div className="hero-slider-controls" aria-label="Choose a featured photo">
        {SLIDES.map(([src], i) => (
          <button
            key={src}
            type="button"
            className="hero-slider-dot"
            aria-label={`Show photo ${i + 1} of ${SLIDES.length}`}
            aria-current={i === active ? 'true' : 'false'}
            onClick={() => { show(i); setResetKey((k) => k + 1); }}
          />
        ))}
      </div>
      <div className="photo-note">
        <span className="note-icon" aria-hidden="true">♡</span>
        <div>
          <strong>Every child. Every possibility.</strong>
          <span>Growing together, with care.</span>
        </div>
      </div>
      <span className="photo-side-note">AANANDIT CHARITY CENTRE</span>
    </div>
  );
}
