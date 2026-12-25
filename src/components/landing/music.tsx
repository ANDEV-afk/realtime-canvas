"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const Music = createContext({
  playing: false, failed: false, toggle: () => {},
  pauseForDemo: (): (() => void) | undefined => undefined,
});
export const useMusic = () => useContext(Music);

// The root layout survives client navigation between home, login and signup.
export function MusicProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const track = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!["/", "/login", "/signup"].includes(path)) track.current?.pause();
  }, [path]);

  function play(audio: HTMLAudioElement) {
    setFailed(false);
    audio.volume = 0.27;
    void audio.play().catch((error) => {
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  function pauseForDemo() {
    const audio = track.current;
    if (!audio || audio.paused || audio.ended) return;
    audio.pause();
    return () => play(audio);
  }

  function toggle() {
    const audio = track.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    play(audio);
  }
  return (
    <Music.Provider value={{ playing, failed, toggle, pauseForDemo }}>
      <audio
        ref={track}
        preload="none"
        src="/alpine-light.mp3"
        loop
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {children}
    </Music.Provider>
  );
}
