import React, { useEffect, useRef, useState } from 'react';
import { Language } from '../game/types';

interface BlackoutOverlayProps {
  lang: Language;
  onTeleport: () => void;
  onComplete: () => void;
}

const LINES_KO = ['싸울 수 있는 포켓몬이 없다!', '급하게 포켓몬 센터로 뛰어갔다!'];
const LINES_EN = [
  'You have no more Pokémon that can fight!',
  'You scurried back to the Pokémon Center!',
];

export const BlackoutOverlay: React.FC<BlackoutOverlayProps> = ({
  lang,
  onTeleport,
  onComplete,
}) => {
  const [opacity, setOpacity] = useState(0);
  const [line1Text, setLine1Text] = useState('');
  const [line2Text, setLine2Text] = useState('');
  const [showText, setShowText] = useState(false);

  const onTeleportRef = useRef(onTeleport);
  const onCompleteRef = useRef(onComplete);
  onTeleportRef.current = onTeleport;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(() => resolve(), ms);
        timers.push(id);
      });

    const typeLine = async (fullText: string, setter: (val: string) => void) => {
      for (let i = 1; i <= fullText.length; i++) {
        if (cancelled) return;
        setter(fullText.slice(0, i));
        await wait(55);
      }
    };

    const runSequence = async () => {
      const lines = lang === 'ko' ? LINES_KO : LINES_EN;

      // 1. Trigger smooth fade-out to solid black on next frame
      await wait(30);
      if (cancelled) return;
      setOpacity(1);
      await wait(750);
      if (cancelled) return;

      // 2. Typewriter line 1
      setShowText(true);
      await typeLine(lines[0], setLine1Text);
      if (cancelled) return;

      // 3. Pause ~1.5s between sentences
      await wait(1500);
      if (cancelled) return;

      // 4. Typewriter line 2
      await typeLine(lines[1], setLine2Text);
      if (cancelled) return;

      // 5. Hold ~1.5s before teleporting to the Pokémon Center
      await wait(1500);
      if (cancelled) return;

      // 6. Teleport while screen is completely black, then fade in
      setShowText(false);
      onTeleportRef.current();
      await wait(180);
      if (cancelled) return;

      setOpacity(0);
      await wait(750);
      if (cancelled) return;

      onCompleteRef.current();
    };

    runSequence();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [lang]);

  return (
    <div
      className="absolute inset-0 z-50 bg-black flex items-center justify-center p-6 transition-opacity duration-700 ease-in-out select-none"
      style={{ opacity }}
      role="status"
      aria-live="assertive"
    >
      {showText && (
        <div className="max-w-md w-full text-center space-y-5">
          <p className="text-white text-base sm:text-xl font-bold tracking-wide leading-relaxed min-h-[1.75rem]">
            {line1Text}
          </p>
          <p className="text-white text-base sm:text-xl font-bold tracking-wide leading-relaxed min-h-[1.75rem]">
            {line2Text}
          </p>
        </div>
      )}
    </div>
  );
};
