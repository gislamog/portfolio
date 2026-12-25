import type { CSSProperties } from 'react';
import type { Project } from '../data/projects';
import { MotionStage, type Beat } from './MotionStage';
import './DoReMeadowMotion.css';

const art = `${import.meta.env.BASE_URL}images/projects/doremeadow/storybook/`;

// The walkthrough is a drawing of DoReMeadow, not a recording: Home, a song tried on the page, Start Playing,
// then Learn. Its screen is 100 by 56 units (cqw), with the page header 7 tall; every position in the
// stylesheet is in those units, and the pointer's stops below are percent of that screen.
const beats: Beat[] = [
  { ms: 1800, at: [63, 44], state: { page: 'home', scroll: 0, lit: 0, stones: 0 } },
  { ms: 1300, at: [60, 80.4], state: { scroll: 1 } },
  { ms: 950, click: true, state: { lit: 1 } },
  { ms: 950, at: [50, 80.4], click: true, state: { lit: 2 } },
  { ms: 1500, at: [40, 80.4], click: true, state: { lit: 3 } },
  { ms: 1300, at: [90, 6.3], click: true, state: { press: 'start' } },
  { ms: 1900, at: [72, 40], state: { page: 'learn', scroll: 0, press: 'none' } },
  { ms: 2700, at: [70, 62], state: { scroll: 1, stones: 1 } },
  { ms: 2000, at: [16.5, 20], state: {} },
];

// The song plays E, D, C; the keys to tap sit in keyboard order, C, D, E from the left.
const song = ['E', 'D', 'C'];
const keys = ['C', 'D', 'E'];
const stones = [[10, 9], [23, 9], [36, 9], [49, 9], [62, 9], [75, 9], [75, 29], [62, 29], [49, 29], [36, 29]];
const folded = [['2', 'Meet D and F'], ['3', 'Practice C, D, E, F, and G'], ['4', 'Meet C, E, and G on the Bass Staff']];

function Logo({ src }: { src?: string }) {
  return <img className="dm-logo" src={src} alt="" width="862" height="180" />;
}

export function DoReMeadowMotion({ project, active, paused = false }: { project: Project; active: boolean; paused?: boolean }) {
  return (
    <MotionStage className="dm-motion" beats={beats} active={active} paused={paused} still={7}
      label="A drawn walkthrough of DoReMeadow: the home page scrolls to a short song, three notes are played, Start Playing opens Learn, and Learn scrolls down its road of lessons.">
      <div className="dm-window">
        <div className="dm-chrome"><i /><i /><i /><span>doremeadow.com</span></div>
        <div className="dm-app">
          <div className="dm-pages">
            {/* Home */}
            <section className="dm-page">
              <header className="dm-bar">
                <Logo src={project.logo} />
                <nav><span>Browse Songs</span><span>Printables</span><span>Support</span><span>Contact Us</span></nav>
                <span className="dm-start">Start Playing <b>→</b></span>
              </header>
              <div className="dm-view">
                <div className="dm-doc dm-doc--home">
                  <h4 className="dm-hero-title">Learn Piano Through Play</h4>
                  <i className="dm-line dm-hero-line" />
                  <div className="dm-hero-cta"><span className="dm-btn">Try a lesson</span><span className="dm-btn dm-btn--ghost">Create an account</span></div>
                  <div className="dm-scene">
                    <img className="dm-valley" src={art + 'valley.webp'} alt="" />
                    <img className="dm-cloud dm-cloud--a" src={art + 'cloud.webp'} alt="" />
                    <img className="dm-cloud dm-cloud--b" src={art + 'cloud.webp'} alt="" />
                    <img className="dm-balloon" src={art + 'balloon.webp'} alt="" />
                    <img className="dm-mill" src={art + 'mill.webp'} alt="" />
                    <span className="dm-friend" />
                  </div>
                  <h5 className="dm-try-title">Try One Right Here</h5>
                  <i className="dm-line dm-try-line" />
                  <div className="dm-song">
                    <strong>Hot Cross Buns</strong>
                    <span className="dm-prompt">{song.map((note) => <em key={note}>Press {note}</em>)}<em>✓</em></span>
                    <div className="dm-staff">
                      {song.map((note, i) => <b key={note} className={`dm-note dm-note--${note.toLowerCase()}`} style={{ '--i': i } as CSSProperties} />)}
                    </div>
                    <div className="dm-chips">
                      {keys.map((note) => <span key={note} className={`dm-chip dm-chip--${note.toLowerCase()}`}>{note}</span>)}
                    </div>
                  </div>
                  <div className="dm-features">
                    {['#9ccbe3', '#f2b9a6', '#c9b8ea'].map((color) => <div key={color}><i style={{ background: color }} /><b /><b /></div>)}
                  </div>
                </div>
              </div>
            </section>

            {/* Learn */}
            <section className="dm-page">
              <header className="dm-bar">
                <Logo src={project.logo} />
                <nav className="dm-tabs"><span className="is-here">Learn</span><span>Songs</span><span>Games</span></nav>
                <span className="dm-account">Log in <b>Sign up</b></span>
              </header>
              <div className="dm-view">
                <div className="dm-doc dm-doc--learn">
                  <div className="dm-sky">
                    <img className="dm-cloud dm-cloud--c" src={art + 'cloud.webp'} alt="" />
                    <h4>Learn</h4>
                    <p>Short lessons, one note at a time.</p>
                    <div className="dm-continue"><i /><div><small>Continue</small><strong>Meet C</strong></div><span>Coming soon</span></div>
                  </div>
                  <div className="dm-section">
                    <div className="dm-section-head">
                      <span className="dm-number">1</span>
                      <strong>Meet C, E, and G</strong>
                      <span className="dm-mini-chips"><i className="dm-chip--c" /><i className="dm-chip--e" /><i className="dm-chip--g" /></span>
                      <i className="dm-progress" />
                    </div>
                    <div className="dm-road">
                      <svg viewBox="0 0 88 44.5" preserveAspectRatio="none">
                        <path d="M-2 9H75C88 9 88 29 75 29H21" />
                      </svg>
                      {stones.map(([x, y], i) => (
                        <span key={i} className={`dm-stone${i ? '' : ' is-first'}`} style={{ left: `${x}cqw`, top: `${y}cqw`, '--i': i } as CSSProperties}>{i + 1}</span>
                      ))}
                      <span className="dm-medal" style={{ left: '21cqw', top: '29cqw' }} />
                      <span className="dm-here">Start here</span>
                    </div>
                  </div>
                  {folded.map(([n, title], i) => (
                    <div key={n} className="dm-folded" style={{ top: `${75 + i * 8}cqw` }}><span className={`dm-number dm-number--${n}`}>{n}</span><strong>{title}</strong></div>
                  ))}
                </div>
              </div>
            </section>
          </div>
          <span className="motion-cursor" />
        </div>
      </div>
    </MotionStage>
  );
}
