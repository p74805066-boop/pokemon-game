import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Direction, Language } from '../game/types';

interface TouchControlsProps {
  lang: Language;
  variant: 'overlay' | 'deck';
  bLabelMode: 'menu' | 'cancel';
  onDirectionChange: (dir: Direction, pressed: boolean) => void;
  onActionA: () => void;
  onActionB: () => void;
}

const ALL_DIRS: Direction[] = ['up', 'down', 'left', 'right'];

export const TouchControls: React.FC<TouchControlsProps> = ({
  lang,
  variant,
  bLabelMode,
  onDirectionChange,
  onActionA,
  onActionB,
}) => {
  const [activeDir, setActiveDir] = useState<Direction | null>(null);
  const [pressedA, setPressedA] = useState(false);
  const [pressedB, setPressedB] = useState(false);

  const activeDirRef = useRef<Direction | null>(null);
  const lastTouchTsRef = useRef<number>(0);

  const setDirection = useCallback(
    (next: Direction | null) => {
      const prev = activeDirRef.current;
      if (prev === next) return;
      if (prev) {
        onDirectionChange(prev, false);
      }
      if (next) {
        onDirectionChange(next, true);
      }
      activeDirRef.current = next;
      setActiveDir(next);
    },
    [onDirectionChange]
  );

  // Release all held directions if window loses focus or component unmounts
  useEffect(() => {
    const releaseAll = () => {
      if (activeDirRef.current) {
        onDirectionChange(activeDirRef.current, false);
        activeDirRef.current = null;
        setActiveDir(null);
      }
      setPressedA(false);
      setPressedB(false);
    };
    window.addEventListener('blur', releaseAll);
    return () => {
      window.removeEventListener('blur', releaseAll);
      ALL_DIRS.forEach((d) => onDirectionChange(d, false));
    };
  }, [onDirectionChange]);

  const isRecentTouch = () => Date.now() - lastTouchTsRef.current < 500;

  const handleDpadTouchStart = (dir: Direction) => (e: React.TouchEvent) => {
    if (e.cancelable) e.preventDefault();
    lastTouchTsRef.current = Date.now();
    setDirection(dir);
  };

  const handleDpadTouchMove = (e: React.TouchEvent) => {
    if (e.cancelable) e.preventDefault();
    lastTouchTsRef.current = Date.now();
    const touch = e.touches[0];
    if (!touch) return;
    const el = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement | null;
    const targetDir = el?.closest('[data-dpad-dir]')?.getAttribute('data-dpad-dir') as
      | Direction
      | null
      | undefined;
    if (targetDir && ALL_DIRS.includes(targetDir)) {
      setDirection(targetDir);
    } else {
      setDirection(null);
    }
  };

  const handleDpadTouchEnd = (e: React.TouchEvent) => {
    if (e.cancelable) e.preventDefault();
    lastTouchTsRef.current = Date.now();
    setDirection(null);
  };

  const handleDpadMouseDown = (dir: Direction) => (e: React.MouseEvent) => {
    if (isRecentTouch()) return;
    e.preventDefault();
    setDirection(dir);
  };

  const handleDpadMouseUp = (e: React.MouseEvent) => {
    if (isRecentTouch()) return;
    e.preventDefault();
    setDirection(null);
  };

  const triggerAStart = (isTouch: boolean) => (e: React.SyntheticEvent) => {
    if (isTouch) {
      if (e.cancelable) e.preventDefault();
      lastTouchTsRef.current = Date.now();
    } else {
      if (isRecentTouch()) return;
      e.preventDefault();
    }
    setPressedA(true);
    onActionA();
  };

  const triggerAEnd = (isTouch: boolean) => (e: React.SyntheticEvent) => {
    if (isTouch) {
      if (e.cancelable) e.preventDefault();
      lastTouchTsRef.current = Date.now();
    }
    setPressedA(false);
  };

  const triggerBStart = (isTouch: boolean) => (e: React.SyntheticEvent) => {
    if (isTouch) {
      if (e.cancelable) e.preventDefault();
      lastTouchTsRef.current = Date.now();
    } else {
      if (isRecentTouch()) return;
      e.preventDefault();
    }
    setPressedB(true);
    onActionB();
  };

  const triggerBEnd = (isTouch: boolean) => (e: React.SyntheticEvent) => {
    if (isTouch) {
      if (e.cancelable) e.preventDefault();
      lastTouchTsRef.current = Date.now();
    }
    setPressedB(false);
  };

  const isOverlay = variant === 'overlay';
  const dpadBtnSize = isOverlay ? 'w-12 h-12' : 'w-14 h-14';
  const aBtnSize = isOverlay ? 'w-16 h-16' : 'w-[76px] h-[76px]';
  const bBtnSize = isOverlay ? 'w-14 h-14' : 'w-[68px] h-[68px]';

  const dpadBtnClass = (dir: Direction) =>
    `${dpadBtnSize} touch-control-surface flex items-center justify-center font-pixel ${
      isOverlay ? 'text-base' : 'text-lg'
    } transition-transform duration-100 cursor-pointer border-2 ${
      activeDir === dir
        ? 'bg-[#1D3549]/95 border-[#38BDF8] text-[#38BDF8] scale-95 shadow-[0_0_14px_rgba(56,189,248,0.45)]'
        : isOverlay
        ? 'bg-[#141923]/65 border-[#495974]/80 text-[#F1F5F9]/95 hover:border-[#38BDF8]/80'
        : 'bg-[#18202E]/95 border-[#556888] text-[#F8FAFC] active:border-[#38BDF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
    }`;

  const showCancelButton = bLabelMode === 'cancel';
  const bSubLabel = lang === 'ko' ? '취소' : 'BACK';
  const aSubLabel = lang === 'ko' ? '확인' : 'OK';

  return (
    <div
      className={
        isOverlay
          ? 'absolute bottom-3 left-3 right-3 z-20 flex items-end justify-between pointer-events-none select-none'
          : 'w-full max-w-[960px] mt-1.5 px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#111620]/95 border-t-2 sm:border-2 border-[#273142] flex items-center justify-between gap-4 select-none touch-control-surface'
      }
      aria-label={lang === 'ko' ? '가상 게임 패드' : 'Virtual Touch Controls'}
    >
      {/* Left: Thumb-Friendly Virtual D-Pad */}
      <div
        onTouchMove={handleDpadTouchMove}
        onTouchEnd={handleDpadTouchEnd}
        onTouchCancel={handleDpadTouchEnd}
        onMouseLeave={() => {
          if (activeDirRef.current) setDirection(null);
        }}
        className={`pointer-events-auto touch-control-surface grid grid-cols-3 grid-rows-3 gap-0.5 p-1.5 rounded-2xl ${
          isOverlay ? 'bg-[#090C11]/45 backdrop-blur-[2px]' : 'bg-[#090C11]/80 border border-[#2C374B]'
        }`}
      >
        <div />
        <button
          type="button"
          data-dpad-dir="up"
          onTouchStart={handleDpadTouchStart('up')}
          onMouseDown={handleDpadMouseDown('up')}
          onMouseUp={handleDpadMouseUp}
          className={`${dpadBtnClass('up')} rounded-t-xl`}
          aria-label={lang === 'ko' ? '위로 이동' : 'Move Up'}
        >
          ▲
        </button>
        <div />

        <button
          type="button"
          data-dpad-dir="left"
          onTouchStart={handleDpadTouchStart('left')}
          onMouseDown={handleDpadMouseDown('left')}
          onMouseUp={handleDpadMouseUp}
          className={`${dpadBtnClass('left')} rounded-l-xl`}
          aria-label={lang === 'ko' ? '왼쪽으로 이동' : 'Move Left'}
        >
          ◀
        </button>
        <div
          className={`${dpadBtnSize} flex items-center justify-center ${
            isOverlay ? 'bg-[#141923]/55' : 'bg-[#141A26]/95'
          }`}
          aria-hidden="true"
        >
          <span className="w-3.5 h-3.5 rounded-full bg-[#334155]/90 border border-[#475569]/80" />
        </div>
        <button
          type="button"
          data-dpad-dir="right"
          onTouchStart={handleDpadTouchStart('right')}
          onMouseDown={handleDpadMouseDown('right')}
          onMouseUp={handleDpadMouseUp}
          className={`${dpadBtnClass('right')} rounded-r-xl`}
          aria-label={lang === 'ko' ? '오른쪽으로 이동' : 'Move Right'}
        >
          ▶
        </button>

        <div />
        <button
          type="button"
          data-dpad-dir="down"
          onTouchStart={handleDpadTouchStart('down')}
          onMouseDown={handleDpadMouseDown('down')}
          onMouseUp={handleDpadMouseUp}
          className={`${dpadBtnClass('down')} rounded-b-xl`}
          aria-label={lang === 'ko' ? '아래로 이동' : 'Move Down'}
        >
          ▼
        </button>
        <div />
      </div>

      {/* Right: Thumb-Friendly Action Controls (Duplicate B Menu button removed; only A Confirm shown in overworld, plus B Cancel when in battle/modals) */}
      <div
        className={`pointer-events-auto touch-control-surface flex items-end ${
          showCancelButton ? 'gap-3.5' : ''
        } p-2 rounded-2xl ${
          isOverlay ? 'bg-[#090C11]/45 backdrop-blur-[2px]' : ''
        }`}
      >
        {showCancelButton && (
          <button
            type="button"
            onTouchStart={triggerBStart(true)}
            onTouchEnd={triggerBEnd(true)}
            onTouchCancel={triggerBEnd(true)}
            onMouseDown={triggerBStart(false)}
            onMouseUp={triggerBEnd(false)}
            onMouseLeave={() => setPressedB(false)}
            className={`${bBtnSize} touch-control-surface rounded-full border-2 flex flex-col items-center justify-center leading-none transition-transform duration-100 cursor-pointer shadow-lg ${
              pressedB
                ? 'bg-[#7F1D1D]/95 border-[#FCA5A5] text-white scale-95 shadow-[0_0_16px_rgba(248,113,113,0.5)]'
                : isOverlay
                ? 'bg-[#1E2534]/75 border-[#64748B]/85 text-[#F1F5F9] hover:border-[#F87171]'
                : 'bg-[#222B3B]/95 border-[#7688A6] text-[#F8FAFC]'
            }`}
            aria-label={lang === 'ko' ? '취소 (B)' : 'Cancel (B)'}
          >
            <span className="font-pixel text-lg font-bold">B</span>
            <span className="text-xs font-bold opacity-95 mt-0.5 whitespace-nowrap">
              {bSubLabel}
            </span>
          </button>
        )}

        <button
          type="button"
          onTouchStart={triggerAStart(true)}
          onTouchEnd={triggerAEnd(true)}
          onTouchCancel={triggerAEnd(true)}
          onMouseDown={triggerAStart(false)}
          onMouseUp={triggerAEnd(false)}
          onMouseLeave={() => setPressedA(false)}
          className={`${aBtnSize} ${
            showCancelButton ? '-mt-4' : ''
          } touch-control-surface rounded-full border-2 flex flex-col items-center justify-center leading-none transition-transform duration-100 cursor-pointer shadow-lg ${
            pressedA
              ? 'bg-[#14B8A6]/95 border-[#CCFBF1] text-[#042F2E] scale-95 shadow-[0_0_18px_rgba(45,212,191,0.6)]'
              : isOverlay
              ? 'bg-[#0F766E]/80 border-[#2DD4BF]/90 text-white hover:border-[#5EEAD4]'
              : 'bg-[#0F766E]/95 border-[#2DD4BF] text-white'
          }`}
          aria-label={lang === 'ko' ? '확인 (A)' : 'Confirm (A)'}
        >
          <span className="font-pixel text-xl font-bold">A</span>
          <span className="text-xs font-bold opacity-95 mt-0.5 whitespace-nowrap">
            {aSubLabel}
          </span>
        </button>
      </div>
    </div>
  );
};
