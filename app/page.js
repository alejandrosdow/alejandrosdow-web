'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Spark } from './components/Dock';
import { THREADS } from './data/threads';
import useLang from './components/useLang';

// =============================================
// alejandrosdow.com — v2.0 portada
// una columna centrada · titular con palabra que rota · píldora que lleva a tres páginas
// Los textos largos ("Dónde empezó", "Team Heretics") salen de app/data/threads.js.
// =============================================

const CALENDLY = 'https://calendly.com/alejandro-marcos-teamheretics/30min';
const ROTATE_MS = 1800;
// Anillo decorativo de la portada: piezas de "Lo que hago".
// 'v' = vídeo (clip corto en bucle, sin sonido) · 'p' = foto fija.
const ORBIT = [
  ['heretics-spot-2027', 'v'], ['julio', 'p'], ['genlayer-1', 'v'], ['heretics-belaguer', 'v'], ['heretics-anillo', 'p'],
  ['club113-1', 'v'], ['coolermaster', 'v'], ['genlayer-2', 'v'], ['heretics-chaqueta', 'p'], ['heretics-warburton', 'v'],
  ['movistar', 'v'], ['hub', 'v'], ['machinima', 'p'], ['game-mgx', 'v'],
];
const WORD_KEYS = ['marca', 'comunidad', 'cultura']; // mismo orden que UI.*.words

const SOCIALS = [
  { label: 'X', href: 'https://x.com/alejandrosdow' },
  { label: 'Instagram', href: 'https://instagram.com/alejandrosdow' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/alejandromarcosmoraga' },
  { label: 'Substack', href: 'https://substack.com/@alejandrosdow' },
];

// ============ COPY ============
const UI = {
  es: {
    name: 'Alejandro Marcos',
    intro: [
      'Hacía vídeos en YouTube, ',
      { open: 'origen', label: 'me clasifiqué para el primer mundial de Call of Duty' },
      '. Trabajo como ',
      { open: 'heretics', label: 'Chief Brand Officer en Team Heretics' },
      ' desde 2018.',
    ],
    lead: 'Crafteo',
    words: ['marca.', 'comunidad.', 'cultura.'],
    tech: 'Tecnología',
    biz: 'Negocio',
    ent: 'Entretenimiento',
    vennOpen: 'Ver cómo se cruzan marca, comunidad y cultura con tecnología y negocio, todo dentro del entretenimiento',
    vennClose: 'Volver al titular',
    full: 'Crafteo marca, comunidad y cultura.',
    tabs: { cosmo: 'Cómo pienso', hago: 'Lo que hago', biblio: 'Biblioteca' },
    talk: 'Hablemos',
    langLabel: 'Idioma',
  },
  en: {
    name: 'Alejandro Marcos',
    intro: [
      'I used to make YouTube videos, ',
      { open: 'origen', label: 'qualified for the first Call of Duty world championship' },
      '. I’ve worked as ',
      { open: 'heretics', label: 'Chief Brand Officer at Team Heretics' },
      ' since 2018.',
    ],
    lead: 'I craft',
    words: ['brand.', 'community.', 'culture.'],
    tech: 'Technology',
    biz: 'Business',
    ent: 'Entertainment',
    vennOpen: 'See how brand, community and culture meet technology and business, all within entertainment',
    vennClose: 'Back to the headline',
    full: 'I craft brand, community and culture.',
    tabs: { cosmo: 'How I think', hago: 'What I do', biblio: 'Library' },
    talk: 'Let’s talk',
    langLabel: 'Language',
  },
};

// sección abierta -> hilo de threads.js (y su #ideas/<slug>)
const TABS = [
  ['cosmo', '/como-pienso'],
  ['hago', '/lo-que-hago'],
  ['biblio', '/biblioteca'],
];
const CV_URL = '/lo-que-hago#trayectoria';

const THREAD_OF = { origen: 'origenes', heretics: 'heretics' };
const SECTION_OF = { origenes: 'origen', heretics: 'heretics' };

// Párrafos de threads.js: texto + { b } negrita + { k, label } enlace.
function Para({ parts }) {
  return parts.map((p, i) => {
    if (typeof p === 'string') return <React.Fragment key={i}>{p}</React.Fragment>;
    if (p.b) return <strong key={i}>{p.b}</strong>;
    if (p.k === 'cv') return <Link key={i} href={CV_URL} className="home-ulink home-ulink-muted">{p.label}</Link>;
    if (p.k === 'library') return <Link key={i} href="/biblioteca" className="home-ulink home-ulink-muted">{p.label}</Link>;
    if (p.k === 'blog') return <Link key={i} href="/blog" className="home-ulink home-ulink-muted">{p.label}</Link>;
    return <React.Fragment key={i}>{p.label}</React.Fragment>;
  });
}

function Section({ title, children, innerRef }) {
  return (
    <section ref={innerRef} className="home-section route-in">
      <h2 className="home-h2">{title}</h2>
      {children}
    </section>
  );
}

export default function Page() {
  const [lang, setLang] = useLang();
  const [open, setOpen] = useState(null); // null | heretics | origen
  const [i, setI] = useState(0);
  const [venn, setVenn] = useState(false); // titular <-> diagrama
  const sectionRef = useRef(null);
  const orbitRef = useRef(null);

  // Los clips del anillo: asegurar que arrancan (silenciados) y pausarlos si no se ven.
  useEffect(() => {
    const el = orbitRef.current;
    if (!el) return;
    const vids = [...el.querySelectorAll('video')];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    vids.forEach((v) => { v.muted = true; });
    if (still) { vids.forEach((v) => v.pause()); return; }
    const io = new IntersectionObserver(([e]) => {
      vids.forEach((v) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // palabra que rota
  useEffect(() => {
    if (venn) return; // en el diagrama las tres palabras están a la vez: no rota
    const id = setInterval(() => setI((n) => (n + 1) % 3), ROTATE_MS);
    return () => clearInterval(id);
  }, [venn]);

  // Deslizar hacia abajo desde arriba del todo abre el diagrama; hacia arriba, lo cierra.
  useEffect(() => {
    let y0 = null;
    // Al llegar desde otra página, la inercia del trackpad sigue mandando "scroll"
    // un momento: se ignora el primer segundo para no abrir el diagrama sin querer.
    const t0 = Date.now();
    const settled = () => Date.now() - t0 > 1000;
    const atTop = () => window.scrollY < 8;
    const onWheel = (e) => {
      if (!settled() || !atTop()) return;
      if (e.deltaY > 24) setVenn(true);
      else if (e.deltaY < -24) setVenn(false);
    };
    const onStart = (e) => { y0 = settled() && atTop() ? e.touches[0].clientY : null; };
    const onEnd = (e) => {
      if (y0 === null) return;
      const dy = y0 - e.changedTouches[0].clientY;
      if (dy > 48) setVenn(true);
      else if (dy < -48) setVenn(false);
      y0 = null;
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchend', onEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchend', onEnd);
    };
  }, []);

  // Enlaces heredados: /?go=cv|blog|contact y /#ideas/<slug>
  useEffect(() => {
    const go = new URLSearchParams(window.location.search).get('go');
    if (go === 'blog') { window.location.replace('/blog'); return; }
    if (go === 'cv') { window.location.replace(CV_URL); return; }
    if (go) window.history.replaceState({}, '', '/');

    const read = () => {
      const m = window.location.hash.match(/^#ideas\/([\w-]+)/);
      if (!m) return;
      if (m[1] === 'libro') { window.location.replace('/libro'); return; }
      if (SECTION_OF[m[1]]) setOpen(SECTION_OF[m[1]]);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  // al abrir una sección, acercarla si queda fuera de la pantalla
  useEffect(() => {
    if (!open) return;
    const el = sectionRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight - 160) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [open]);

  const u = UI[lang];

  const toggle = (k) => {
    const next = open === k ? null : k;
    setOpen(next);
    const slug = next && THREAD_OF[next];
    window.history.replaceState({}, '', slug ? `#ideas/${slug}` : window.location.pathname);
  };
  const th = open && THREAD_OF[open] ? THREADS[THREAD_OF[open]] : null;
  const thread = th ? th[lang] : null;

  return (
    <div className="home">
      <header className="home-top" aria-label={u.langLabel}>
        {['es', 'en'].map((l, n) => (
          <React.Fragment key={l}>
            {n > 0 && <span className="muted" aria-hidden="true">/</span>}
            {lang === l ? (
              <span className="home-lang is-current" aria-current="true">{l.toUpperCase()}</span>
            ) : (
              <button type="button" className="home-lang" onClick={() => setLang(l)} aria-label={l === 'en' ? 'Switch to English' : 'Cambiar a español'}>
                {l.toUpperCase()}
              </button>
            )}
          </React.Fragment>
        ))}
      </header>

      <main className="home-main">
        <div className="rise" aria-hidden="true">
        <div className="home-orbit" ref={orbitRef}>
          <div className="orbit-tilt">
            <div className="orbit-spin">
              {ORBIT.map(([name, kind], n) => (
                <span key={name} className="orbit-tile" style={{ '--a': `${(360 / ORBIT.length) * n}deg` }}>
                  {kind === 'v' ? (
                    <video src={`/assets/orbit/${name}.mp4`} poster={`/assets/orbit/${name}.jpg`} muted loop playsInline autoPlay preload="auto" tabIndex={-1} />
                  ) : (
                    <img src={`/assets/orbit/${name}.jpg`} alt="" />
                  )}
                </span>
              ))}
            </div>
          </div>
          <span className="orbit-fog" />
          <div className="orbit-photo media">
            <img src="/assets/foto-alejandro.jpg" alt="" />
          </div>
        </div>
        </div>
        <p className="home-intro rise">
          <span className="home-name">{u.name}</span> ·{' '}
          {u.intro.map((p, n) =>
            typeof p === 'string' ? (
              <React.Fragment key={n}>{p}</React.Fragment>
            ) : (
              <button key={n} type="button" className="home-ulink" aria-expanded={open === p.open} onClick={() => toggle(p.open)}>
                {p.label}
              </button>
            )
          )}
        </p>

        <h1 className="sr-only">{u.full}</h1>
        <button
          type="button"
          className={`home-stage rise ${venn ? 'is-venn' : ''}`}
          style={{ animationDelay: '80ms' }}
          aria-pressed={venn}
          aria-label={venn ? u.vennClose : u.vennOpen}
          onClick={() => setVenn(!venn)}
        >
          <span className="stage-lead" aria-hidden="true">{u.lead}</span>
          {WORD_KEYS.map((k, n) => (
            <span key={k} className={`stage-word w-${k} ${i === n ? 'is-active' : ''}`} aria-hidden="true">
              {u.words[n]}
            </span>
          ))}
          <span className="stage-venn" aria-hidden="true">
            <svg className="stage-svg" viewBox="100 -118.5 800 800">
              <path className="stage-lens" d="M391.2 281.5 A128 128 0 0 1 608.8 281.5 A128 128 0 0 1 391.2 281.5 Z" />
              <circle className="stage-c c1" cx="411" cy="281.5" r="236" pathLength="1" />
              <circle className="stage-c c2" cx="589" cy="281.5" r="236" pathLength="1" />
              <circle className="stage-c c3" cx="500" cy="214" r="128" pathLength="1" />
              <circle className="stage-c c4" cx="500" cy="349" r="128" pathLength="1" />
              <circle className="stage-c c0" cx="500" cy="281.5" r="384" pathLength="1" />
            </svg>
            {WORD_KEYS.map((k, n) => (
              <span key={k} className={`stage-lab l-${k}`}>{u.words[n].replace(/\.$/, '')}</span>
            ))}
            <span className="stage-lab l-tech">{u.tech}</span>
            <span className="stage-lab l-biz">{u.biz}</span>
            <span className="stage-lab l-ent">{u.ent}</span>
          </span>
        </button>

        <nav className="home-nav rise" style={{ animationDelay: '140ms' }}>
          <div className="home-pill">
            {TABS.map(([k, href]) => (
              <Link key={k} href={href} className="home-tab">
                {u.tabs[k]}
              </Link>
            ))}
          </div>
        </nav>

        {thread && (
          <Section key={`${open}-${lang}`} innerRef={sectionRef} title={`${thread.title}.`}>
            {th.image && (
              <figure style={{ margin: '0 0 24px', maxWidth: th.small ? 360 : undefined }}>
                <div className="media" style={{ aspectRatio: th.aspect || '1 / 1' }}>
                  <img src={th.image} alt={thread.caption || thread.title} />
                </div>
                {thread.caption && <figcaption className="t-caption" style={{ marginTop: 8 }}>{thread.caption}</figcaption>}
              </figure>
            )}
            <div className="home-prose">
              {thread.body.map((parts, n) => (
                <p key={n}><Para parts={parts} /></p>
              ))}
              {open === 'origen' && thread.close && <p><Para parts={thread.close} /></p>}
            </div>
          </Section>
        )}

        <div className="home-foot rise" style={{ animationDelay: '200ms' }}>
          {SOCIALS.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="home-link home-social">{s.label}</a>
          ))}
          <a href={CALENDLY} target="_blank" rel="noreferrer" className="home-talk">
            <Spark small /> {u.talk}
          </a>
        </div>
      </main>
    </div>
  );
}
