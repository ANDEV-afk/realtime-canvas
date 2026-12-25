"use client";

import { usePreference, savePreference as save } from "@/hooks/use-preference";
import { useMusic } from "./music";
import { TipButton, Hint } from "./hint";
import { Howl } from "howler";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  motion,
  MotionConfig,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { Moon, Sun, Music2, Pause, Volume2, VolumeX } from "lucide-react";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/caveat/latin-600.css";
import "./landing.css";

const Settings = createContext({
  light: true,
  sound: false,
  themeToggle: () => {},
  soundToggle: () => {},
});
// Each cue has an 840 ms slot with room for the pluck to fade.
const cues = [
  "press",
  "sunrise",
  "dusk",
  "wave",
  "lift",
  "drop",
  "open",
  "close",
  "welcome",
] as const;
let sounds: Howl | undefined;
let previous = -Infinity;
function play(cue: (typeof cues)[number]) {
  const now = performance.now();
  if (now - previous < 100 && cue !== "welcome") return;
  previous = now;
  sounds ??= new Howl({
    src: ["/board-sounds.wav"],
    sprite: Object.fromEntries(
      cues.map((name, i) => [name, [840 * i, 820] as [number, number]]),
    ),
    volume: 0.49,
  });
  sounds.play(cue);
}

export function Experience({
  children,
  auth = false,
}: {
  children: React.ReactNode;
  auth?: boolean;
}) {
  const light = !usePreference("cb-public-appearance", "night");
  const sound = usePreference("cb-sound", "on");
  function themeToggle() {
    if (sound) play(light ? "dusk" : "sunrise");
    save("cb-public-appearance", light ? "night" : "day");
  }
  function soundToggle() {
    if (!sound) play("welcome");
    else sounds?.stop();
    save("cb-sound", sound ? "off" : "on");
  }

  return (
    <Settings.Provider value={{ light, sound, themeToggle, soundToggle }}>
      <MotionConfig
        reducedMotion="user"
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <main
          id="top"
          className={
            "cb " + (light ? "day" : "night") + (auth ? " cb-auth" : "")
          }
          onClickCapture={(e) => {
            if (!sound) return;
            const item = (e.target as Element).closest("a,button");
            if (!item || item.closest(".cb-controls")) return;
            if (item.matches(".cb-pal")) play("wave");
            else if (item.hasAttribute("aria-expanded"))
              play(
                item.getAttribute("aria-expanded") === "true"
                  ? "close"
                  : "open",
              );
            else if (item.closest(".cb-scenes,.cb-tools,.cb-tour-options"))
              play("open");
            else play("press");
          }}
          onPointerDown={(e) => {
            if (!sound) return;
            if ((e.target as Element).closest(".cb-note")) play("lift");
          }}
          onPointerUp={(e) => {
            if (sound && (e.target as Element).closest(".cb-note"))
              play("drop");
          }}
          onPointerMove={(e) => {
            const item = (e.target as Element).closest<HTMLElement>(
              "[data-slot=button],article,.cb-controls button",
            );
            if (!item) return;
            const rect = item.getBoundingClientRect();
            item.style.setProperty("--px", e.clientX - rect.left + "px");
            item.style.setProperty("--py", e.clientY - rect.top + "px");
          }}
        >
          {children}
        </main>
      </MotionConfig>
    </Settings.Provider>
  );
}

function Soundtrack() {
  const { playing, failed, toggle } = useMusic();
  const label = playing ? "Pause background music" : "Play background music";
  return (
    <>
      <TipButton
        type="button"
        className="cb-music"
        aria-label={label}
        aria-pressed={playing}
        onClick={toggle}
      >
        {playing ? <Pause size={15} /> : <Music2 size={15} />}
      </TipButton>
      {failed && (
        <span role="status" className="cb-music-error">
          Music unavailable. Try again.
        </span>
      )}
    </>
  );
}

export function Controls() {
  const { light, sound, themeToggle, soundToggle } = useContext(Settings);
  const themeLabel = light ? "Switch to night" : "Switch to day";
  const soundLabel = sound ? "Mute sounds" : "Enable sounds";
  return (
    <div className="cb-controls">
      <Soundtrack />
      <TipButton
        type="button"
        onClick={soundToggle}
        aria-label={soundLabel}
        aria-pressed={sound}
      >
        {sound ? <Volume2 /> : <VolumeX />}
      </TipButton>
      <TipButton
        type="button"
        onClick={themeToggle}
        aria-label={themeLabel}
      >
        <motion.span
          key={themeLabel}
          initial={{ rotate: -90, scale: 0.4 }}
          animate={{ rotate: 0, scale: 1 }}
        >
          {light ? <Moon /> : <Sun />}
        </motion.span>
      </TipButton>
    </div>
  );
}

export function Brand({ onTop }: { onTop?: React.MouseEventHandler<HTMLAnchorElement> }) {
  return (
    <Link className="cb-brand" href={onTop ? "#top" : "/"} onClick={onTop}>
      <svg width="34" height="36" viewBox="0 0 34 36" aria-hidden>
        <path
          d="M3 32 16 3Q17 1 18 3L31 32 17 24Z"
          fill="#7355ff"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <circle cx="17" cy="16" r="3" fill="white" />
      </svg>
      CoolBoard
    </Link>
  );
}

export function Mascot({ home = false }: { home?: boolean }) {
  const router = useRouter();
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(0),
    y = useSpring(0);
  const [wave, setWave] = useState(0);
  useEffect(() => {
    if (reduce) return;
    function follow(e: PointerEvent) {
      const box = ref.current?.getBoundingClientRect();
      if (!box || box.bottom < 0) return;
      x.set(Math.tanh((e.clientX - box.left - box.width / 2) / 200) * 5);
      y.set(Math.tanh((e.clientY - box.top - box.height / 2) / 180) * 4);
    }
    window.addEventListener("pointermove", follow);
    return () => window.removeEventListener("pointermove", follow);
  }, [reduce, x, y]);
  return (
    <Hint label={home ? "Back to home" : "Wave to the mascot"}>
    <motion.button
      type="button"
      className="cb-pal"
      aria-label={
        home ? "Back to CoolBoard home" : "Wave to the CoolBoard mascot"
      }
      ref={ref}
      onClick={() => (home ? router.push("/") : setWave((w) => w + 1))}
      whileHover={{ scale: 1.12, rotate: 8 }}
      whileTap={{ scale: 0.88 }}
    >
      <svg viewBox="0 0 190 140" aria-hidden>
        <defs>
          <linearGradient id="violet" x2=".7" y2="1">
            <stop stopColor="#ddaaff" />
            <stop offset=".25" stopColor="#9275ff" />
            <stop offset="1" stopColor="#4525df" />
          </linearGradient>
          <radialGradient id="glove" cx=".35" cy=".2" r=".8">
            <stop stopColor="#f6e9ff" />
            <stop offset=".5" stopColor="#9c87ff" />
            <stop offset="1" stopColor="#5539de" />
          </radialGradient>
        </defs>
        {[false, true].map((right) => (
          <g
            key={String(right)}
            transform={right ? "translate(190) scale(-1 1)" : ""}
          >
            <motion.g
              key={wave}
              style={{ originX: "40px", originY: "86px" }}
              animate={{ rotate: wave ? [0, 55, 15, 56, 0] : 0 }}
              transition={{ duration: 0.9 }}
            >
              <path
                d="M44 86Q18 100 16 66"
                fill="none"
                stroke="#7356ff"
                strokeWidth="8"
              />
              <rect
                x="4"
                y="54"
                width="25"
                height="20"
                rx="10"
                fill="url(#glove)"
              />
            </motion.g>
          </g>
        ))}
        <rect x="36" y="24" width="120" height="99" rx="15" fill="#3924ac" />
        <rect
          x="34"
          y="19"
          width="120"
          height="99"
          rx="14"
          fill="url(#violet)"
          stroke="#a897ff"
          strokeWidth="2"
        />
        <path
          d="M48 28H136"
          stroke="#eee4ff"
          strokeWidth="5"
          strokeLinecap="round"
          opacity=".76"
        />
        <motion.g style={{ x, y }}>
          {[69, 119].map((cx) => (
            <g key={cx}>
              <path
                d={`M${cx - 6} 52q6-4 12 0`}
                stroke="#301776"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
              <g className="cb-eye">
                <ellipse cx={cx} cy="69" rx="5.8" ry="8.7" fill="#150d43" />
                <circle cx={cx - 1} cy="66" r="2.3" fill="white" />
              </g>
              <ellipse
                cx={cx}
                cy="84"
                rx="8"
                ry="3.4"
                fill="#ff9ac4"
                opacity=".75"
              />
            </g>
          ))}
          <path d="M83 81Q94 84 105 81C105 100 83 100 83 81" fill="#291045" />
          <path d="M87 91Q94 85 101 91Q94 98 87 91" fill="#ff8dac" />
        </motion.g>
      </svg>
      {wave > 0 && (
        <motion.span
          key={wave}
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 1, 1, 0], y: -54 }}
          transition={{ duration: 1.4 }}
        >
          Hi there!
        </motion.span>
      )}
    </motion.button>
    </Hint>
  );
}
