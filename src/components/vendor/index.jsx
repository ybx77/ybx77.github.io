// Copy-paste component libraries, introduced the way their official docs prescribe
// (component source vendored into the project, built on Motion):
// - SplitText  <- React Bits (DavidHDev/react-bits) SplitText pattern
// - ShineButton / CopyButton <- Magic UI (magicuidesign/magicui) shine + copy patterns
// - SpringSwitch <- Animate UI (imskyleen/animate-ui) switch pattern
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import BezierEasing from 'bezier-easing';

// Bézier Easing (gre/bezier-easing): one curve set drives every rhythm on the site.
export const easeOut = BezierEasing(0.16, 1, 0.3, 1);      // entrances
export const easeSpring = BezierEasing(0.34, 1.56, 0.64, 1); // overshoot / rebound
export const easeInOut = BezierEasing(0.65, 0, 0.35, 1);  // layout shifts
export const spring = { type: 'spring', stiffness: 420, damping: 32, mass: 0.9 };
export const springSoft = { type: 'spring', stiffness: 260, damping: 30, mass: 1 };

export function SplitText({ parts, className }) {
  // parts: [{text, mark?}] rendered char by char, staggered rise + deblur.
  let i = 0;
  return (
    <span className={className} aria-label={parts.map(p => p.text).join('')}>
      {parts.map((part, pi) => (
        <span key={pi} className={part.mark ? 'mark' : undefined} aria-hidden="true">
          {[...part.text].map((ch, ci) => (
            <motion.span key={ci} className="split-char"
              initial={{ opacity: 0, y: '0.45em', rotate: 4, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, rotate: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.7, delay: 0.05 + (i++) * 0.055, ease: [0.16, 1, 0.3, 1] }}>
              {ch === ' ' ? ' ' : ch}
            </motion.span>
          ))}
        </span>
      ))}
    </span>
  );
}

export function ShineButton({ children, href, onClick, className = '' }) {
  const Tag = href ? motion.a : motion.button;
  return (
    <Tag href={href} onClick={onClick} className={`btn shine ${className}`}
      whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} transition={spring}>
      <span className="shine-sweep" aria-hidden="true" />{children}
    </Tag>
  );
}

export function CopyButton({ text, label, doneLabel }) {
  const [state, setState] = useState('idle');
  const copy = async () => {
    setState('busy');
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard may be unavailable */ }
    setState('done');
    setTimeout(() => setState('idle'), 1800);
  };
  return (
    <motion.button type="button" className={`copy-btn ${state === 'done' ? 'ok' : ''}`}
      onClick={copy} aria-busy={state === 'busy'} whileTap={{ scale: 0.95 }} transition={spring}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={state} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}>
          {state === 'done' ? `✓ ${doneLabel}` : state === 'busy' ? '…' : label}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export function SpringSwitch({ checked, onChange, label }) {
  return (
    <motion.button type="button" role="switch" aria-checked={checked} aria-label={label}
      className="switch" onClick={() => onChange(!checked)}
      whileTap={{ scale: 0.92 }} transition={spring}>
      <span className="sw-track">
        <svg className="sw-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/></svg>
        <svg className="sw-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20 14.5A8.2 8.2 0 1 1 9.5 4a6.6 6.6 0 0 0 10.5 10.5Z"/></svg>
        <motion.span className="sw-knob" layout transition={{ type: 'spring', stiffness: 500, damping: 22 }}
          style={{ x: checked ? 20 : 0 }} />
      </span>
    </motion.button>
  );
}
