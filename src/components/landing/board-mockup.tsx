"use client";

import { Hint, TipButton } from "@/components/landing/hint";
import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform, useSpring } from "motion/react";
import {
  Pencil,
  Undo2,
  Plus,
  RotateCcw,
  Move,
  Star,
  Sun,
  Smile,
  Heart,
} from "lucide-react";

const scenes = [
  {
    name: "Brainstorm",
    title: "Product brainstorm",
    focus: "Big idea",
    notes: [
      "Make it feel effortless",
      "What if we tried voice?",
      "Sketch 3 options",
      "Test with the team",
    ],
  },
  {
    name: "Planning",
    title: "Launch plan",
    focus: "Launch day",
    notes: [
      "Polish the demo",
      "Invite beta users",
      "Write the changelog",
      "Share the news!",
    ],
  },
  {
    name: "Retrospective",
    title: "Team retrospective",
    focus: "Sprint 08",
    notes: [
      "Loved pairing up!",
      "Fewer meetings?",
      "Keep demo Fridays",
      "Plan more time for QA",
    ],
  },
];

// Keep note coordinates relative to the paper so scroll transforms and
// viewport resizing never change the stored positions.
function Note({ index, text, onMove }: {
  index: number;
  text: string;
  onMove: (x: number, y: number) => void;
}) {
  const [value, setValue] = useState(text);
  const [editing, setEditing] = useState(false);
  const dragged = useRef(false);
  const Icon = [Smile, Sun, Star, Heart][index % 4];
  const start = useRef<{ x: number; y: number } | null>(null);
  const [position, setPosition] = useState<{ left: string; top: string }>();
  function move(el: HTMLDivElement, x: number, y: number) {
    const paper = el.parentElement!;
    const left = Math.min(paper.clientWidth - el.offsetWidth, Math.max(0, x));
    const top = Math.min(paper.clientHeight - el.offsetHeight, Math.max(0, y));
    onMove((left + el.offsetWidth / 2) / paper.clientWidth,
      (top + el.offsetHeight / 2) / paper.clientHeight);
    setPosition({
      left: (left / paper.clientWidth) * 100 + "%",
      top: (top / paper.clientHeight) * 100 + "%",
    });
  }
  return (
    <motion.div
      className={"cb-note n" + index % 4}
      tabIndex={editing ? -1 : 0}
      role="group"
      aria-label={value + ". Enter to edit. Move with arrow keys."}
      style={{
        rotate: editing ? 0 : [-7, 6, 4, -5][index % 4],
        ...(index >= 4 && { left: (28 + (index - 4) * 10) + "%", top: "11%" }),
        ...position,
        zIndex: editing ? 8 : 2,
      }}
      whileHover={editing ? undefined : { scale: 1.045, zIndex: 3 }}
      whileTap={editing ? undefined : { scale: 1.09, zIndex: 4, rotate: 0 }}
      onKeyDown={(e) => {
        if (editing) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setEditing(true);
          return;
        }
        const el = e.currentTarget;
        const dx =
          Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
        const dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
        if (dx || dy) {
          e.preventDefault();
          move(el, el.offsetLeft + dx * 12, el.offsetTop + dy * 12);
        }
      }}
      onPointerDown={(e) => {
        if (editing || !e.isPrimary || e.button !== 0) return;
        dragged.current = false;
        const el = e.currentTarget;
        el.setPointerCapture(e.pointerId);
        start.current = {
          x: e.clientX - el.offsetLeft,
          y: e.clientY - el.offsetTop,
        };
      }}
      onPointerMove={(e) => {
        if (!start.current || !e.currentTarget.hasPointerCapture(e.pointerId))
          return;
        const dx = e.clientX - start.current.x - e.currentTarget.offsetLeft;
        const dy = e.clientY - start.current.y - e.currentTarget.offsetTop;
        if (!dragged.current && Math.hypot(dx, dy) < 5) return;
        dragged.current = true;
        move(
          e.currentTarget,
          e.clientX - start.current.x,
          e.clientY - start.current.y,
        );
      }}
      onPointerUp={(event) => {
        if (start.current && !dragged.current && event.isPrimary) setEditing(true);
      }}
      onLostPointerCapture={() => {
        start.current = null;
      }}
    >
      {editing ? (
        <textarea
          aria-label="Edit sticky note"
          defaultValue={value}
          maxLength={32}
          autoFocus
          onFocus={(event) => event.currentTarget.select()}
          onBlur={(event) => {
            setValue(event.currentTarget.value.trim() || value);
            setEditing(false);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape") event.currentTarget.value = value;
            if (event.key === "Escape" || event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.blur();
            }
          }}
        />
      ) : <span>{value}</span>}
      <Icon />
    </motion.div>
  );
}

export function BoardMockup() {
  const screen = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: screen,
    offset: ["start end", "start 32%"],
  });
  const engaged = useSpring(0, { stiffness: 340, damping: 36 });
  const opening = useTransform(() => Math.max(scrollYProgress.get(), engaged.get()));
  const rotateX = useTransform(opening, [0, 0.72, 1], [43, 5, 0]);
  const scale = useTransform(opening, [0, 0.72, 1], [0.83, 0.98, 1]);
  const gleam = useTransform(opening, [0, 1], ["-110%", "110%"]);
  const [index, setIndex] = useState(0);
  return (
    <motion.section
      className="cb-preview"
      aria-label="Interactive board preview"
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.75 }}
    >
      <div
        ref={screen}
        className="cb-screen"
        onPointerDownCapture={() => engaged.jump(1)}
        onFocus={() => engaged.set(1)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) engaged.set(0);
        }}
        onPointerLeave={(e) => {
          if (!e.currentTarget.matches(":focus-within")) engaged.set(0);
        }}
      >
        <motion.div
          className="cb-frame"
          style={reduced ? {} : { rotateX, scale }}
        >
          {scenes.map((scene, i) => (
            <SampleBoard key={scene.name} scene={scene} visible={i === index} />
          ))}
          {!reduced && (
            <div aria-hidden className="cb-glass">
              <motion.div style={{ x: gleam }} />
            </div>
          )}
        </motion.div>
      </div>
      <div className="cb-scenes">
        {scenes.map(({ name }, i) => (
          <button
            key={name}
            aria-pressed={index === i}
            onClick={() => {
              if (index !== i) {
                setIndex(i);
              }
            }}
          >
            {index === i && <motion.span layoutId="selected-board" />}
            <strong>{name}</strong>
          </button>
        ))}
      </div>
      <p><Move size={15} /> Drag to move, tap to edit, or pick up the pen.</p>
    </motion.section>
  );
}

function SampleBoard({ scene, visible }: { scene: typeof scenes[number]; visible: boolean }) {
  const [starred, setStarred] = useState(false);
  const [extra, setExtra] = useState(0);
  const [targets, setTargets] = useState<Record<number, [number, number]>>({});
  const [focus, setFocus] = useState(scene.focus);
  const [editing, setEditing] = useState(false);
  const [reset, setReset] = useState(0);
  const [draw, setDraw] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const active = useRef<number | null>(null);
  function point(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    return (
      Math.round(((e.clientX - box.left) * 1000) / box.width) +
      " " +
      Math.round(((e.clientY - box.top) * 600) / box.height)
    );
  }

  return (
    <div className="cb-window" hidden={!visible}>
      <div className="cb-bar">
        <span className="cb-lights" aria-hidden><i /><i /><i /></span>

        <strong>{scene.title}</strong>
        <TipButton
          className="cb-star"
          aria-label={starred ? "Unstar sample board" : "Star sample board"}
          aria-pressed={starred}
          onClick={() => setStarred(!starred)}
        >
          <Star size={16} fill={starred ? "currentColor" : "none"} />
        </TipButton>
        <div className="cb-tools">
          <TipButton
            aria-label="Move notes"
            aria-pressed={!draw}
            onClick={() => setDraw(false)}
          >
            <Move size={18} />
          </TipButton>
          <TipButton
            aria-label="Draw"
            aria-pressed={draw}
            onClick={() => setDraw(true)}
          >
            <Pencil size={18} />
          </TipButton>
          <TipButton
            aria-label="Add sticky note"
            disabled={extra >= 4}
            onClick={() => { setExtra(extra + 1); setDraw(false); }}
          >
            <Plus size={18} />
          </TipButton>
          <TipButton
            aria-label="Undo stroke"
            disabled={!lines.length}
            onClick={() => setLines((prev) => prev.slice(0, -1))}
          >
            <Undo2 size={18} />
          </TipButton>
        </div>
        <div className="cb-people" aria-hidden>
          {["Mia", "Noah", "Alex"].map((name) => (
            <Hint key={name} label={name}><span>{name[0]}</span></Hint>
          ))}
        </div>
        <TipButton
          onClick={() => {
            setReset(reset + 1);
            setLines([]);
            setExtra(0);
            setTargets({});
            setFocus(scene.focus);
            setEditing(false);
            setDraw(false);
          }}
          aria-label="Reset sample board"
        >
          <RotateCcw size={17} />
        </TipButton>
      </div>
      <div className="cb-paper" key={reset}>
        <svg
          viewBox="0 0 1000 440"
          preserveAspectRatio="none"
          fill="none"
          stroke="#242741"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          {[[359,187,254,127],[636,182,746,126],[368,273,258,314],[638,267,750,304]].map(([x,y,ex,ey],i) => {
            const target = targets[i];
            if (target) {
              ex = target[0] * 1000;
              ey = target[1] * 440;
            }
            const angle = Math.atan2(ey-y,ex-x);
            const gap = target ? Math.min(86, Math.hypot(ey-y,ex-x)) : 0;
            const endX = ex-gap*Math.cos(angle), endY = ey-gap*Math.sin(angle);
            const cy = (y+endY)/2 + (i<2 ? -23 : 23);
            // Keep SVG attributes identical across server and browser math libraries.
            const heading = (Math.atan2(endY-cy,(endX-x)/2)*180/Math.PI).toFixed(2);
            return (
              <g key={i}>
                <path d={`M${x} ${y} Q${(x+endX)/2} ${cy} ${endX} ${endY}`} />
                <path transform={`translate(${endX} ${endY}) rotate(${heading})`} d="M-14 -10L0 0L-14 10" />
              </g>
            );
          })}
          <motion.path
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85 }}
            className="cb-circle"
            stroke="#375afa"
            strokeWidth="5"
            d="M584 151C477 111 329 170 379 245S688 263 618 181Q577 132 471 153"
          />
          <path
            stroke="#ff9630"
            strokeWidth="5"
            d="m377 119-23-22m48 10-5-28m-36 67-28-8"
          />
        </svg>
        <div className="cb-focus">
          {editing ? (
            <input
              autoFocus
              aria-label="Edit central idea"
              defaultValue={focus}
              maxLength={12}
              onFocus={(e) => e.currentTarget.select()}
              onBlur={(e) => { setFocus(e.target.value.trim() || focus); setEditing(false); }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "Escape") e.currentTarget.value = focus;
                if (e.key === "Escape" || e.key === "Enter") e.currentTarget.blur();
              }}
            />
          ) : (
            <TipButton aria-label="Edit central idea" onClick={() => setEditing(true)}>
              {focus}
            </TipButton>
          )}
        </div>
        {[...scene.notes, ...Array<string>(extra).fill("New idea")].map((note, i) => (
          <Note key={i} index={i} text={note} onMove={(x, y) => {
            if (i < 4) setTargets((prev) => ({ ...prev, [i]: [x,y] }));
          }} />
        ))}
        <svg
          className="cb-ink"
          viewBox="0 0 1000 600"
          preserveAspectRatio="none"
          aria-hidden
          style={{ pointerEvents: draw ? "auto" : "none" }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            active.current = e.pointerId;
            const start = point(e);
            setLines((prev) => [...prev, "M" + start + "l.1 .1"]);
          }}
          onPointerMove={(e) => {
            if (active.current !== e.pointerId || !lines.length) return;
            const p = point(e);
            setLines((prev) => [
              ...prev.slice(0, -1),
              prev[prev.length - 1] + "L" + p,
            ]);
          }}
          onLostPointerCapture={() => {
            active.current = null;
          }}
        >
          {lines.map((d, i) => (
            <path key={i} d={d} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      </div>
    </div>
  );
}
