import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, LayoutGroup, useScroll, useSpring, useReducedMotion } from 'motion/react';
import NumberFlow from '@number-flow/react';
import { DndContext, PointerSensor, KeyboardSensor, useSensor, useSensors, closestCenter } from '@dnd-kit/core';
import { SortableContext, useSortable, arrayMove, verticalListSortingStrategy, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { PROJECTS, UI, STACK, TICKER } from './data.js';
import CONTRIB from './contributions.json';
import { SplitText, ShineButton, CopyButton, SpringSwitch, spring, springSoft } from './components/vendor/index.jsx';

const H1 = {
  zh: [{ text: '嗨，我是 Elowen' }],
  en: [{ text: "Hi, I'm Elowen" }],
  ja: [{ text: 'こんにちは、Elowen です' }],
};
const H1B = { zh: '一名独立开发者', en: 'An indie developer', ja: '個人開発者' };
const INKS = ['var(--ink-pink)', 'var(--ink-lime)', 'var(--ink-cyan)', 'var(--ink-yellow)'];

function useClock() {
  const [t, setT] = useState('--:--');
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Shanghai' }));
    f(); const id = setInterval(f, 30000); return () => clearInterval(id);
  }, []);
  return t;
}

function Splats({ className }) {
  return (
    <svg className={className} viewBox="0 0 560 420" aria-hidden="true">
      <g fill="var(--ink-pink)" opacity=".55"><path d="M150 40c30-8 60 5 72 28 12 23 8 52-8 70-16 18-44 26-66 18-22-8-36-28-34-50 2-22 16-60 36-66Z"/><circle cx="70" cy="140" r="8"/><circle cx="240" cy="150" r="10"/><circle cx="258" cy="90" r="6"/><circle cx="110" cy="20" r="5"/></g>
      <g fill="var(--ink-lime)" opacity=".5"><path d="M400 190c24-6 48 4 58 22 10 18 6 42-6 56-12 14-36 22-54 15-18-7-30-24-28-42 2-18 12-46 30-51Z"/><circle cx="330" cy="280" r="7"/><circle cx="470" cy="290" r="9"/><circle cx="480" cy="230" r="5"/></g>
      <g fill="var(--ink-cyan)" opacity=".5"><path d="M270 320c18-5 36 3 44 18 8 15 5 33-5 44-10 11-28 17-41 12-13-5-23-18-22-32 1-14 10-38 24-42Z"/><circle cx="220" cy="380" r="6"/><circle cx="340" cy="390" r="8"/></g>
      <g fill="var(--ink-yellow)" opacity=".5"><path d="M470 60c16-4 32 3 39 15 7 12 5 27-3 36-8 9-24 14-35 10-11-4-19-15-18-26 1-11 8-31 17-35Z"/><circle cx="520" cy="140" r="5"/><circle cx="430" cy="130" r="4"/></g>
    </svg>
  );
}
function SplatDiv() {
  return (<div className="splat-div" aria-hidden="true"><svg viewBox="0 0 260 36">
    <g fill="var(--ink-pink)" opacity=".8"><path d="M40 8c7-2 14 1 16 7 2 6-1 12-6 15-5 3-12 3-16 0-4-3-7-9-6-13 1-4 5-7 12-9Z"/><circle cx="16" cy="12" r="2.5"/><circle cx="62" cy="26" r="3"/></g>
    <g fill="var(--ink-lime)" opacity=".75"><path d="M130 8c7-2 14 1 16 7 2 6-1 12-6 15-5 3-12 3-16 0-4-3-7-9-6-13 1-4 5-7 12-9Z"/><circle cx="106" cy="26" r="2.5"/><circle cx="154" cy="10" r="2.5"/></g>
    <g fill="var(--ink-cyan)" opacity=".8"><path d="M220 8c7-2 14 1 16 7 2 6-1 12-6 15-5 3-12 3-16 0-4-3-7-9-6-13 1-4 5-7 12-9Z"/><circle cx="196" cy="12" r="2"/><circle cx="244" cy="26" r="3"/></g>
    <g fill="var(--ink-yellow)" opacity=".8"><circle cx="84" cy="16" r="2.5"/><circle cx="172" cy="24" r="2"/></g>
  </svg></div>);
}
const Squid = ({ size = 15 }) => (
  <svg viewBox="0 0 40 36" width={size} height={size * 0.9} aria-hidden="true"><path d="M20 2C11 2 5 9 5 17c0 4 1 7.5 3.5 10L7 32l5-3.5L13.5 32 18 28.5 20 32l2-3.5L26.5 32 28 28.5 33 32l-1.5-5C34 24.5 35 21 35 17 35 9 29 2 20 2Z" fill="currentColor"/><ellipse cx="14" cy="15" rx="3" ry="4.2" fill="#fff"/><ellipse cx="26" cy="15" rx="3" ry="4.2" fill="#fff"/><ellipse cx="14.8" cy="15.8" rx="1.4" ry="2.1" fill="#16150f"/><ellipse cx="26.8" cy="15.8" rx="1.4" ry="2.1" fill="#16150f"/></svg>
);
const Reveal = ({ children, className }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}>{children}</motion.div>
);

function ProjectRow({ p, lang, ui, index, onOpen }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: p.id });
  return (
    <motion.article ref={setNodeRef} layout
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 5 : undefined }}
      className={`card ${isDragging ? 'dragging' : ''}`}
      initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.985 }}
      transition={springSoft}>
      <button type="button" className="card-visual" onClick={() => onOpen(p)} aria-label={p.title[lang]}>
        <span className="card-num" style={{ color: INKS[index % 4] }}>{p.num}</span>
        <span className="card-lang mono">{p.lang}</span>
      </button>
      <button type="button" className="row-main" onClick={() => onOpen(p)}>
        <span className="row-title">{p.title[lang]}</span>
        <span className="row-desc">{p.desc[lang]}</span>
      </button>
      <div className="card-tags">
        <span>{p.cat === 'system' ? ui.catSystem : ui.catWeb}</span>
        <span>{p.year}</span>
        <button type="button" className="card-drag" aria-label="drag to reorder" {...attributes} {...listeners}>⠿</button>
      </div>
    </motion.article>
  );
}

function Heatmap({ ui, lang }) {
  const days = CONTRIB.days;
  const first = new Date(days[0].date + 'T00:00:00Z');
  const offset = first.getUTCDay();
  const cells = [...Array(offset).fill(null), ...days];
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const monthFmt = new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : lang === 'ja' ? 'ja-JP' : 'en-US', { month: 'short', timeZone: 'UTC' });
  let lastLabel = -4;
  const months = weeks.map((w, i) => {
    const d = w.find(Boolean);
    if (!d) return '';
    const date = new Date(d.date + 'T00:00:00Z');
    const prev = i > 0 ? weeks[i - 1].find(Boolean) : null;
    const prevMonth = prev ? new Date(prev.date + 'T00:00:00Z').getUTCMonth() : -1;
    if (date.getUTCMonth() !== prevMonth && i - lastLabel >= 3) { lastLabel = i; return monthFmt.format(date); }
    return '';
  });
  const weekdays = { zh: ['一', '三', '五'], en: ['Mon', 'Wed', 'Fri'], ja: ['月', '水', '金'] }[lang];
  return (
    <div className="heat-wrap">
      <div className="heat-scroll">
        <div className="heat-grid" role="img" aria-label={ui.heatDesc.replace('{total}', CONTRIB.total)}>
          <div className="heat-months" style={{ gridTemplateColumns: `repeat(${weeks.length}, 11px)` }}>
            {months.map((m, i) => <span key={i}>{m}</span>)}
          </div>
          <div className="heat-body">
            <div className="heat-days">
              <span /><span>{weekdays[0]}</span><span /><span>{weekdays[1]}</span><span /><span>{weekdays[2]}</span><span />
            </div>
            <div className="heat-weeks">
              {weeks.map((w, i) => (
                <div className="heat-week" key={i}>
                  {w.map((d, j) => d
                    ? <span key={j} className={`heat-cell lv${d.level}`} title={`${d.date} · ${d.count ? `${d.count} ${ui.heatUnit}` : ui.heatNone}`} />
                    : <span key={j} className="heat-cell empty" />)}
                </div>))}
            </div>
          </div>
        </div>
      </div>
      <div className="heat-legend">
        <span>{ui.heatLess}</span>
        {[0, 1, 2, 3, 4].map(l => <span key={l} className={`heat-cell lv${l}`} />)}
        <span>{ui.heatMore}</span>
        <a href="https://github.com/ybx77" target="_blank" rel="noopener">github.com/ybx77 ↗</a>
      </div>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('elowen-lang') || 'zh');
  const [dark, setDark] = useState(() => localStorage.getItem('elowen-theme') === 'dark');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem('elowen-order') || 'null');
      if (Array.isArray(saved) && saved.length === PROJECTS.length) return saved; } catch {}
    return PROJECTS.map(p => p.id);
  });
  const [open, setOpen] = useState(null);
  const ui = UI[lang];
  const clock = useClock();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('elowen-theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => { document.documentElement.lang = ui.docLang; document.title = ui.title;
    localStorage.setItem('elowen-lang', lang); }, [lang, ui]);
  useEffect(() => { localStorage.setItem('elowen-order', JSON.stringify(order)); }, [order]);
  useEffect(() => { const f = e => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);

  const ordered = order.map(id => PROJECTS.find(p => p.id === id)).filter(Boolean);
  const visible = ordered.filter(p => filter === 'all' || p.cat === filter);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase(); if (!q) return [];
    return PROJECTS.filter(p => [p.title[lang], p.desc[lang], ...p.stack].join(' ').toLowerCase().includes(q));
  }, [query, lang]);

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setOrder(o => arrayMove(o, o.indexOf(active.id), o.indexOf(over.id)));
  };

  return (
    <div className="page">
      <motion.div className="progress" style={{ scaleX: progress }} aria-hidden="true" />
      <header className="top"><div className="shell top-in">
        <a className="brand" href="#top">ELOWEN</a>
        <nav className="nav" aria-label="Main">
          {[['#work', '01', ui.navWork], ['#notes', '02', ui.navNotes], ['#about', '03', ui.navAbout], ['#colophon', '04', ui.navSite]]
            .map(([h, n, t]) => <a key={h} href={h}><span>{t}</span></a>)}
        </nav>
        <div className="top-ctl">
          <LayoutGroup id="lang">
            <div className="lang-group" role="group" aria-label="Language">
              {[['zh', '中'], ['en', 'EN'], ['ja', '日']].map(([l, t]) => (
                <button key={l} className={`langbtn ${lang === l ? 'on' : ''}`} onClick={() => setLang(l)}>
                  {lang === l && <motion.span layoutId="lang-lens" className="lang-lens" transition={spring} />}
                  <span>{t}</span>
                </button>))}
            </div>
          </LayoutGroup>
          <SpringSwitch checked={dark} onChange={setDark} label="切换深浅色" />
        </div>
      </div></header>

      <main id="main">
        <section className="hero" id="top">
          <div className="shell hero-in">
            <h1 className="h1"><SplitText key={lang} parts={H1[lang]} /><br />{H1B[lang]}</h1>
            <p className="lede">{ui.lede}</p>
            <p className="hero-meta">{ui.placeValue} · {ui.clockLabel} {clock} · {ui.statusValue}</p>
            <div className="hero-cta">
              <a className="textlink" href="https://github.com/ybx77" target="_blank" rel="noopener">GitHub ↗</a>
              <CopyButton text="https://ybx77.github.io/" label={ui.copyLink} doneLabel={ui.copied} />
            </div>
          </div>
        </section>

        <section className="section" id="work"><div className="shell">
          <Reveal className="sec-head"><span className="tag">{ui.workTag}</span><h2>{ui.workTitle}</h2><p className="sec-desc">{ui.workDesc}</p></Reveal>
          <Reveal><div className="search">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder={ui.searchPh} aria-label={ui.searchPh} />
            {query && <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="clear">✕</button>}
          </div>
          <AnimatePresence>{query && (
            <motion.div className="search-results" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={springSoft}>
              {results.length ? results.map(p => (
                <button key={p.id} type="button" onClick={() => { setOpen(p); setQuery(''); }}>{p.title[lang]}<span>{p.year}</span></button>
              )) : <p>{ui.searchEmpty}</p>}
            </motion.div>)}</AnimatePresence></Reveal>

          <Reveal><div className="filters">
            <LayoutGroup id="filter"><div className="filter-group" role="group" aria-label="Filter">
              {[['all', ui.filterAll], ['system', ui.filterSystem], ['web', ui.filterWeb]].map(([f, t]) => (
                <button key={f} className={`fbtn ${filter === f ? 'on' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {filter === f && <motion.span layoutId="filter-lens" className="filter-lens" data-ink={f} transition={spring} />}
                  <span>{t}</span>
                </button>))}
            </div></LayoutGroup>
            <span className="count mono"><NumberFlow value={visible.length} /> / <NumberFlow value={PROJECTS.length} /></span>
          </div></Reveal>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={visible.map(p => p.id)} strategy={verticalListSortingStrategy}>
              <motion.div layout className="cards">
                <AnimatePresence mode="popLayout">
                  {visible.map((p, i) => <ProjectRow key={p.id} p={p} lang={lang} ui={ui} index={i} onOpen={setOpen} />)}
                </AnimatePresence>
              </motion.div>
            </SortableContext>
          </DndContext>
        </div></section>

        <section className="section" id="notes"><div className="shell">
          <Reveal className="sec-head"><span className="tag">{ui.notesTag}</span><h2>{ui.notesTitle}</h2><p className="sec-desc">{ui.notesDesc}</p></Reveal>
          <Reveal><a className="post-row" href="posts/dns-setup.html">
            <span className="post-meta mono">2026.11.29 · 网络</span>
            <span className="post-body">
              <span className="post-title">OpenClash 与 AdGuard Home 的分层 DNS</span>
              <span className="post-desc">去广告交给 AdGuard，分流交给 Clash，dnsmasq 只做管道。附排查顺序与六个坑。</span>
            </span><span className="post-arrow" aria-hidden="true">↗</span>
          </a></Reveal>
        </div></section>

        <section className="section" id="code"><div className="shell">
          <Reveal className="sec-head"><h2>{ui.heatTitle}</h2>
            <p className="sec-desc">{ui.heatDesc.replace('{total}', CONTRIB.total)}</p></Reveal>
          <Reveal><Heatmap ui={ui} lang={lang} /></Reveal>
        </div></section>

        <section className="section" id="about"><div className="shell about-grid">
          <Reveal className="about-left"><span className="tag">{ui.aboutTag}</span><h2>{ui.aboutTitle}</h2></Reveal>
          <div className="about-right">
            <Reveal><p className="about-lead">{ui.aboutLead}</p></Reveal>
            <div className="principles">{ui.principles.map((pr, i) => (
              <Reveal key={pr.k}><div className="principle" style={{ '--ink': INKS[i % 4] }}>
                <h3>{pr.t}</h3><p>{pr.d}</p></div></Reveal>))}
            </div>
            <Reveal><div className="stack"><h3 className="mini">{ui.stackTitle}</h3>
              <div className="chips">{STACK.map(s => <span className="chip" key={s}>{s}</span>)}</div></div></Reveal>
          </div>
        </div></section>

        <section className="section" id="colophon"><div className="shell about-grid">
          <Reveal className="about-left"><span className="tag">{ui.colophonTag}</span><h2>{ui.colophonTitle}</h2></Reveal>
          <Reveal><dl className="colo">{ui.colophon.map(c => (
            <div key={c.k}><dt>{c.k}</dt><dd dangerouslySetInnerHTML={{ __html: c.v }} /></div>))}</dl></Reveal>
        </div></section>
      </main>

      <footer className="foot"><div className="shell">
        <div className="foot-word" aria-hidden="true">elowen<span>.</span></div>
        <div className="foot-meta">
          <a href="https://github.com/ybx77/ybx77.github.io" target="_blank" rel="noopener">{ui.footerSource}</a>
          <span className="fresh">{ui.fresh}</span>
          <span>{ui.clockLabel} {clock}</span>
          <span>{ui.rights}</span>
        </div>
      </div></footer>

      <AnimatePresence>{open && (
        <motion.div className="sheet" role="dialog" aria-modal="true" aria-label={open.title[lang]}>
          <motion.div className="sheet-backdrop" onClick={() => setOpen(null)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.article className="sheet-panel"
            initial={{ opacity: 0, y: 44, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }} transition={springSoft}>
            <div className="sheet-top"><span className="repo mono">ybx77/{open.id}</span>
              <button className="icon-btn" onClick={() => setOpen(null)} aria-label={ui.closeLabel}>✕</button></div>
            <span className="tag">{ui.detailTag} · {open.year}</span>
            <h2 className="sheet-title">{open.title[lang]}</h2>
            <p className="sheet-para">{open.para[lang]}</p>
            <h3 className="mini">{ui.pointsTitle}</h3>
            <div className="points">{open.points[lang].map(([t, d]) => (
              <div key={t}><h4>{t}</h4><p>{d}</p></div>))}</div>
            <h3 className="mini">{ui.stackHead}</h3>
            <div className="chips">{open.stack.map(s => <span className="chip" key={s}>{s}</span>)}</div>
            <div className="sheet-cta">
              <ShineButton href={open.github}>{ui.githubBtn}</ShineButton>
              {open.live && <a className="textlink" href={open.live} target="_blank" rel="noopener">{ui.liveBtn}</a>}
            </div>
          </motion.article>
        </motion.div>)}
      </AnimatePresence>
    </div>
  );
}
