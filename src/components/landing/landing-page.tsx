"use client";

import Link from "next/link";
import Lenis from "lenis";
import { TipButton } from "@/components/landing/hint";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from "motion/react";
import {
  ArrowRight,
  Workflow,
  PanelsTopLeft,
  Columns3,
  ArrowUpRight,
  Play,
  Frame,
  Shapes,
  StickyNote,
  Type,
  Spline,
  History,
  Menu,
  MessagesSquare,
  MousePointer2,
  PencilLine,
  Plus,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BoardMockup } from "./board-mockup";
import { Brand, Controls, Experience, Mascot } from "./experience";
import { useMusic } from "./music";

const demoUrl = "/coolboard-silk.mp4";

const links = [
  ["Canvas", "#canvas"],
  ["Features", "#features"],
  ["Examples", "#examples"],
  ["FAQ", "#faq"],
];
const features = [
  [
    Users,
    "Work side by side",
    "See who’s on the board and follow their cursors as ideas take shape.",
  ],
  [
    MessagesSquare,
    "Pin feedback",
    "Start a thread right on a sketch. Reply in context and resolve it when you’re done.",
  ],
  [
    History,
    "Revisit a version",
    "Explore a different direction. Use saved snapshots to bring an earlier version back.",
  ],
] as const;
const questions = [
  [
    "What is CoolBoard?",
    "CoolBoard is a shared whiteboard. You can start with a quick sketch, map a process, or move sticky notes around during a team meeting.",
  ],
  [
    "Can we work on the same board at once?",
    "Yes. Open the same board to see each other’s cursors and edits in real time. Leave pinned comments for teammates who join later.",
  ],
  [
    "Can I try it before creating an account?",
    "Yes. On this page, try the sample canvas to draw, rearrange notes, and switch between three boards. Changes in the sample stay in this tab and reset when you reload.",
  ],
  [
    "Can I share a board without letting people edit it?",
    "Choose viewer access when sharing a board for review. Give editor access to people who need to draw or make changes.",
  ],
  [
    "How do I export my work?",
    "Open the board’s export menu and choose PNG for an image or SVG for a scalable graphic.",
  ],
];

function Start({ small = false, href = "/signup" }: { small?: boolean; href?: string }) {
  return (
    <Button asChild className={small ? "cb-small" : "cb-primary"}>
      <Link href={href}>
        {small ? "Get started" : "Start drawing free"} <ArrowRight />
      </Link>
    </Button>
  );
}

function Cursor() {
  return (
    <div className="cb-pointer" aria-hidden>
      <svg className="cb-trail" viewBox="0 0 200 106" fill="none">
        <motion.path
          d="M1 95C54 98 107 35 75 31C45 27 64 119 194 5"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="6 6"
          strokeLinecap="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.65 }}
          transition={{ duration: 1 }}
        />
      </svg>
      <div>
        <MousePointer2
          size={38}
          fill="currentColor"
          stroke="white"
          strokeWidth={1.4}
        />
        <span>Mia</span>
      </div>
    </div>
  );
}

const examples = [
  [
    Workflow,
    "Map a user flow",
    "Trace the first visit from sign-up to a shared board. Mark where a new teammate might get stuck.",
  ],
  [
    PanelsTopLeft,
    "Sketch a wireframe",
    "Lay out a landing page before choosing fonts or colors. Pin feedback to the part you want to change.",
  ],
  [
    Columns3,
    "Plan a release",
    "Give each task a sticky note. Move it across the board as work goes from a rough idea to a shipped feature.",
  ],
] as const;

function Examples() {
  const [selected, select] = useState(0);
  return (
    <section className="cb-section cb-tour" id="examples">
      <div>
        <h2>
          One canvas.
          <br />
          <em>Three ways in.</em>
        </h2>
        <div className="cb-tour-options">
          {examples.map(([Icon, title, body], i) => (
            <button
              key={title}
              aria-pressed={selected === i}
              onClick={() => select(i)}
            >
              <Icon />
              <span>{title}</span>
              <AnimatePresence initial={false}>
                {selected === i && (
                  <motion.span
                    className="cb-explain"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28 }}
                  >
                    {body}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          ))}
        </div>
      </div>
      <div className={"cb-example e" + selected}>
        <motion.div
          key={selected}
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true }}
        >
          {selected === 0 ? (
            <div className="cb-flow">
              <span>Sign up</span>
              <ArrowRight />
              <span>Create board</span>
              <ArrowRight />
              <span>Invite team</span>
              <small>Where do I share it?</small>
            </div>
          ) : selected === 1 ? (
            <div className="cb-wire">
              <div>
                <i />
                <i />
                <i />
              </div>
              <strong>Studio Journal</strong>
              <div>
                <span />
                <span />
                <span />
              </div>
              <small>Try a wider cover</small>
            </div>
          ) : (
            <div className="cb-kanban">
              {[
                ["To do", "Release notes", "Demo video"],
                ["In progress", "Test invites", "Review copy"],
                ["Done", "New icons", "Fix toolbar"],
              ].map(([column, ...tasks]) => (
                <div key={column}>
                  <strong>{column}</strong>
                  {tasks.map((task) => (
                    <span key={task}>{task}</span>
                  ))}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

function Finale({ startHref = "/signup" }: { startHref?: string }) {
  const section = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start end", "center center"],
  });
  const rise = useTransform(scrollYProgress, [0, 1], [136, 0]);
  const flight = useTransform(scrollYProgress, [0, 1], ["-86%", "0%"]);
  const altitude = useTransform(scrollYProgress, [0, 1], [110, 0]);
  const starZoom = useTransform(scrollYProgress, [0, 1], [1.38, 1]);
  return (
    <section id="start" ref={section} className="cb-finale">
      <motion.div className="cb-stars" aria-hidden style={reduced ? {} : { scale: starZoom }} />
      <motion.div
        className="cb-horizon"
        aria-hidden
        style={reduced ? {} : { y: rise }}
      />
      <motion.div className="cb-flight" aria-hidden style={reduced ? {} : { x: flight, y: altitude }}>
        <svg viewBox="0 0 520 150" fill="none">
          <path
            d="M10 110C125 160 220 42 159 43C95 44 190 191 368 60"
            stroke="url(#trail)"
            strokeWidth="2"
            strokeDasharray="6 7"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="trail">
              <stop stopColor="#b994ff" stopOpacity="0" />
              <stop offset="1" stopColor="#f1eaff" />
            </linearGradient>
            <linearGradient id="wing" x2=".4" y2="1">
              <stop stopColor="white" />
              <stop offset="1" stopColor="#b7a4ff" />
            </linearGradient>
          </defs>
          <g className="cb-plane">
            <path d="M355 47 466 9 404 67Z" fill="#edeaff" />
            <path d="M392 61 466 9 396 98Z" fill="#876bf4" />
            <path d="M396 98 407 69 423 78Z" fill="#4836ac" />
            <path d="M403 69 466 9 438 93Z" fill="url(#wing)" />
            <path d="m355 47 111-38-28 84" stroke="white" strokeWidth="1.6" />
          </g>
        </svg>
      </motion.div>
      <motion.div
        className="cb-invite"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
      >
        <h2>
          Give your ideas
          <br />
          <em>room to fly.</em>
        </h2>
        <p>Open a free board and invite your team.</p>
        <Button asChild className="cb-launch">
          <Link href={startHref}>
            Start drawing free <ArrowUpRight />
          </Link>
        </Button>
      </motion.div>
    </section>
  );
}

export function LandingPage({ isSignedIn = false }: { isSignedIn?: boolean }) {
  const startHref = isSignedIn ? "/workspace" : "/signup";
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(-1);
  const demo = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const { pauseForDemo } = useMusic();
  const restoreMusic = useRef<(() => void) | undefined>(undefined);
  const scroller = useRef<Lenis | null>(null);
  const [videoError, setVideoError] = useState(false);
  function resumeMusic() {
    restoreMusic.current?.();
    restoreMusic.current = undefined;
  }

  useEffect(() => {
    const player = demo.current;
    if (!player) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !document.fullscreenElement && !document.pictureInPictureElement) {
        player.pause();
      }
    });
    observer.observe(player);
    return () => {
      observer.disconnect();
      resumeMusic();
    };
  }, []);

  function navigate(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setMenu(false);
    const hash = event.currentTarget.hash;
    const target = document.getElementById(hash.slice(1));
    if (!target || !scroller.current) return;
    event.preventDefault();
    window.history.replaceState(window.history.state, "", hash);
    scroller.current.scrollTo(hash === "#top" ? 0 : target, {
      duration: Math.min(1.35, 0.55 + Math.abs(target.getBoundingClientRect().top) / 4800),
      easing: (t) => t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3,
    });
  }
  const hero = useRef<HTMLDivElement>(null);
  const { scrollYProgress: pageProgress } = useScroll();
  const reduced = useReducedMotion();
  const { scrollYProgress, scrollY } = useScroll({
    target: hero,
    offset: ["start start", "end start"],
  });
  useEffect(() => {
    if (reduced) return;
    const scroll = new Lenis({
      autoRaf: true,
      lerp: 0.115,
      syncTouch: false,
      stopInertiaOnNavigate: true,
    });
    scroller.current = scroll;
    return () => {
      scroller.current = null;
      scroll.destroy();
    };
  }, [reduced]);
  const progress = scrollYProgress;
  const [compact, setCompact] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => {
    if (!compact && v > 68) setCompact(true);
    else if (compact && v < 30) setCompact(false);
  });
  const drift = useTransform(progress, [0, 1], ["0%", "12%"]);
  const zoom = useTransform(progress, [0, 1], [1, 1.26]);
  const lift = useTransform(progress, [0, 0.68], [0, -64]);
  const fade = useTransform(progress, [0, 0.24, 0.68], [1, 1, 0]);
  const spread = useTransform(progress, [0, 0.68], [1, 1.48]);
  return (
    <Experience>
      <motion.div className="cb-progress" style={{ scaleX: pageProgress }} />
      <header className={compact || menu ? "compact" : ""}>
        <Brand onTop={navigate} />
        <nav className={menu ? "is-open" : ""} id="landing-nav">
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={navigate}>
              {label}
            </a>
          ))}
        </nav>
        <div className="cb-actions">
          <Controls />
          <Link href="/login">Log in</Link>
          <Start small href={startHref} />
          <TipButton
            className="cb-toggle"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            aria-controls="landing-nav"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </TipButton>
        </div>
      </header>
      <div className="cb-hero" ref={hero}>
        <motion.div className="cb-sky" style={reduced ? {} : { y: drift, scale: zoom }} />
        <motion.section
          className="cb-intro"
          style={reduced ? {} : { opacity: fade, y: lift }}
        >
          <motion.div
            className="cb-orbit"
            style={reduced ? {} : { scale: spread }}
          >
            <Cursor />
            <Mascot />
          </motion.div>
          <motion.h1
            aria-label="Sketch it out. Together."
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span>Sketch it out.</span>
            <em>
              Together.
              <svg viewBox="0 0 370 28" fill="none" aria-hidden>
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.45, duration: 0.7 }}
                  d="M5 22 Q165 -7 363 15 Q272 9 148 22"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </em>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
          >
            Draw a flow, move sticky notes, and pin feedback
            <br className="hidden sm:block" /> on one live whiteboard with your team.
          </motion.p>
          <motion.div
            className="cb-buttons"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Start href={startHref} />
          </motion.div>
        </motion.section>
      </div>
      <section id="demo" className="cb-film" aria-label="CoolBoard product demo">
        <motion.div
          className="cb-player"
          initial={reduced ? false : { y: 20, scale: 0.975 }}
          whileInView={{ y: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.2, 0.75, 0.25, 1] }}
        >
          <video
            ref={demo}
            controls={started}
            preload="none"
            playsInline
            poster="/coolboard-silk.webp"
            aria-label="CoolBoard’s mascot switches to dark mode, arranges roadmap notes and sketches on the board."
            src={demoUrl}
            onPlay={() => {
              setStarted(true);
              restoreMusic.current ??= pauseForDemo();
            }}
            onPause={resumeMusic}
            onEnded={() => {
              resumeMusic();
              setStarted(false);
            }}
            onError={() => {
              resumeMusic();
              setVideoError(true);
            }}
          />
          {videoError ? (
            <a className="cb-play" href={demoUrl}>
              <span className="cb-play-badge">Open video</span>
            </a>
          ) : !started && (
            <button
              className="cb-play"
              aria-label="Play CoolBoard demo, 19 seconds"
              onClick={() => {
                void demo.current?.play().catch((error) => {
                  if (error.name !== "AbortError") setVideoError(true);
                });
              }}
            >
              <span className="cb-play-badge">
                <Play fill="currentColor" size={17} />
                <span>0:19</span>
              </span>
            </button>
          )}
        </motion.div>
      </section>
      <section id="canvas" className="cb-stage" aria-label="Try the canvas">
        <h2>Try the <em>canvas.</em></h2>
        <BoardMockup />
      </section>
      <div className="cb-ribbon" aria-hidden>
        <div className="cb-marquee">
          {[0, 1, 2, 3].map((n) => (
            <div key={n}>
              <span>
                <PencilLine /> Draw
              </span>
              <span>
                <StickyNote /> Sticky notes
              </span>
              <span>
                <Spline /> Connect
              </span>
              <span>
                <Shapes /> Shapes
              </span>
              <span>
                <Type /> Text
              </span>
              <span>
                <MessagesSquare /> Comment
              </span>
              <span>
                <Frame /> Frame
              </span>
            </div>
          ))}
        </div>
      </div>
      <section id="features" className="cb-section">
        <h2>
          Built for <em>teamwork.</em>
        </h2>
        <div className="cb-grid">
          {features.map(([Icon, title, copy], i) => (
            <motion.article
              key={title}
              initial={{ y: 24, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <div aria-hidden className={"cb-mini mini-" + i}>
                {i === 0 ? (
                  <>
                    <svg className="cb-sketch" viewBox="0 0 176 104" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                      <path d="M12 85 Q29 71 57 24 L96 78 M77 49 104 13 Q123 43 158 83 M19 89 Q98 82 162 88" />
                      <circle cx="34" cy="22" r="10" />
                    </svg>
                    <span>
                      <MousePointer2 fill="currentColor" />
                      Mia
                    </span>
                    <span>
                      <MousePointer2 fill="currentColor" />
                      Noah
                    </span>
                  </>
                ) : i === 1 ? (
                  <>
                    <span><b>M</b>Try the violet one?</span>
                    <span><b>N</b>Love it!</span>
                  </>
                ) : (
                  <>
                    {["Sketch 01", "Sketch 02", "Final"].map((name, step) => (
                      <span key={name}>
                        {name}
                        <svg viewBox="0 0 80 38" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                          <path d="M4 34 26 8 46 33 M36 22 53 3 76 34" />
                          {step > 0 && <circle cx="15" cy="8" r="5" />}
                          {step > 1 && <path d="M4 35 Q38 31 76 35" />}
                        </svg>
                      </span>
                    ))}
                  </>
                )}
              </div>
              <Icon />
              <h3>{title}</h3>
              <p>{copy}</p>
            </motion.article>
          ))}
        </div>
      </section>
      <Examples />
      <section id="faq" className="cb-section">
        <h2>
          Common <em>questions.</em>
        </h2>
        {questions.map(([q, a], i) => (
          <div className="cb-question" key={q}>
            <h3>
              <button
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? -1 : i)}
              >
                {q}
                <Plus />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28 }}
                >
                  <p>{a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </section>
      <Finale startHref={startHref} />
      <footer>
        <div className="cb-footer-main">
          <div>
            <Brand onTop={navigate} />
            <p>A shared canvas for visual thinking.</p>
          </div>
          <div>
            <h3>Product</h3>
            <a href="#demo" onClick={navigate}>Product demo</a>
            <a href="#canvas" onClick={navigate}>Try the canvas</a>
            <a href="#features" onClick={navigate}>Features</a>
            <a href="#examples" onClick={navigate}>Board examples</a>
          </div>
          <div>
            <h3>Workspace</h3>
            {isSignedIn ? (
              <Link href="/workspace">Open workspace</Link>
            ) : (
              <>
                <Link href="/login">Log in</Link>
                <Link href="/signup">Create account</Link>
                <Link href="/workspace">Open workspace</Link>
              </>
            )}
          </div>
          <div>
            <h3>Resources</h3>
            <a href="#faq" onClick={navigate}>Common questions</a>
            <a href="#demo" onClick={navigate}>Watch the demo</a>
          </div>
        </div>
        <div className="cb-footer-base">
          <span>© {new Date().getFullYear()} CoolBoard</span>
          <a href="#top" onClick={navigate}>Back to top ↑</a>
        </div>
      </footer>
    </Experience>
  );
}
