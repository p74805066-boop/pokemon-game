import React, { useEffect, useRef, useState } from 'react';
import { Language } from '../game/types';

interface IntroCutsceneOverlayProps {
  lang: Language;
  onSetupRoom: () => void;
  onComplete: () => void;
}

type IntroPhase = 'fade_out' | 'line1' | 'pause1' | 'line2' | 'pause2' | 'fade_in';

const FADE_DURATION_MS = 650;
const CHAR_INTERVAL_MS = 55;
const LINE_PAUSE_MS = 1300;

export const IntroCutsceneOverlay: React.FC<IntroCutsceneOverlayProps> = ({
  lang,
  onSetupRoom,
  onComplete,
}) => {
  const line1Full =
    lang === 'ko' ? '새로운 모험이 시작된다!' : 'A brand new adventure begins!';
  const line2Full =
    lang === 'ko'
      ? '포켓몬과 함께 멋진 모험을 떠나보자!'
      : "Let's set off on an amazing journey with your Pokémon!";

  const [phase, setPhase] = useState<IntroPhase>('fade_out');
  const [overlayOpacity, setOverlayOpacity] = useState<number>(0);
  const [textOpacity, setTextOpacity] = useState<number>(1);
  const [typed1, setTyped1] = useState<string>('');
  const [typed2, setTyped2] = useState<string>('');

  const setupRef = useRef(onSetupRoom);
  const completeRef = useRef(onComplete);
  setupRef.current = onSetupRoom;
  completeRef.current = onComplete;

  useEffect(() => {
    const timers: number[] = [];

    // 1. Trigger smooth Fade-out to black
    const raf = window.requestAnimationFrame(() => {
      setOverlayOpacity(1);
    });

    timers.push(
      window.setTimeout(() => {
        // Prepare 2F bedroom behind the black curtain
        setupRef.current();
        setPhase('line1');
      }, FADE_DURATION_MS + 80)
    );

    return () => {
      window.cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  useEffect(() => {
    if (phase === 'line1') {
      if (typed1.length < line1Full.length) {
        const t = window.setTimeout(() => {
          setTyped1(line1Full.slice(0, typed1.length + 1));
        }, CHAR_INTERVAL_MS);
        return () => window.clearTimeout(t);
      }
      const t = window.setTimeout(() => {
        setPhase('pause1');
      }, 120);
      return () => window.clearTimeout(t);
    }

    if (phase === 'pause1') {
      const t = window.setTimeout(() => {
        setPhase('line2');
      }, LINE_PAUSE_MS);
      return () => window.clearTimeout(t);
    }

    if (phase === 'line2') {
      if (typed2.length < line2Full.length) {
        const t = window.setTimeout(() => {
          setTyped2(line2Full.slice(0, typed2.length + 1));
        }, CHAR_INTERVAL_MS);
        return () => window.clearTimeout(t);
      }
      const t = window.setTimeout(() => {
        setPhase('pause2');
      }, 120);
      return () => window.clearTimeout(t);
    }

    if (phase === 'pause2') {
      const t = window.setTimeout(() => {
        setTextOpacity(0);
        setPhase('fade_in');
      }, LINE_PAUSE_MS);
      return () => window.clearTimeout(t);
    }

    if (phase === 'fade_in') {
      const t1 = window.setTimeout(() => {
        setOverlayOpacity(0);
      }, 180);

      const t2 = window.setTimeout(() => {
        completeRef.current();
      }, 180 + FADE_DURATION_MS + 60);

      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    return undefined;
  }, [phase, typed1, typed2, line1Full, line2Full]);

  return (
    <div
      className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center px-6 text-center select-none pointer-events-auto"
      style={{
        opacity: overlayOpacity,
        transition: `opacity ${FADE_DURATION_MS}ms ease-in-out`,
      }}
      role="status"
      aria-live="polite"
    >
      <div
        className="max-w-md w-full space-y-5"
        style={{
          opacity: textOpacity,
          transition: 'opacity 280ms ease-out',
        }}
      >
        <p className="text-white font-bold text-lg sm:text-2xl tracking-wide leading-relaxed min-h-[2rem]">
          {typed1}
          {phase === 'line1' && (
            <span className="inline-block w-2 h-5 bg-white ml-1 align-middle animate-pulse" />
          )}
        </p>

        <p className="text-white/95 font-bold text-base sm:text-xl tracking-wide leading-relaxed min-h-[2rem]">
          {typed2}
          {phase === 'line2' && (
            <span className="inline-block w-2 h-5 bg-white ml-1 align-middle animate-pulse" />
          )}
        </p>
      </div>
    </div>
  );
};
