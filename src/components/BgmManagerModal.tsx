import React, { useEffect, useRef, useState } from 'react';
import { Music, Play, Square, Upload, RotateCcw, Radio, Volume2, VolumeX, X } from 'lucide-react';
import { retroAudio } from '../game/audio';
import { BgmSlotState, CUSTOM_BGM_SLOTS, CustomBgmSlot } from '../game/bgmStore';
import { Language } from '../game/types';

interface BgmManagerModalProps {
  lang: Language;
  muted: boolean;
  onToggleMute: () => void;
  onClose: () => void;
}

export const BgmManagerModal: React.FC<BgmManagerModalProps> = ({
  lang,
  muted,
  onToggleMute,
  onClose,
}) => {
  const [slots, setSlots] = useState<BgmSlotState[]>(() => retroAudio.getSlotStates());
  const [previewSlot, setPreviewSlot] = useState<CustomBgmSlot | null>(() =>
    retroAudio.getPreviewSlot()
  );
  const [bgmVolume, setBgmVolume] = useState<number>(() => retroAudio.getBgmVolume());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRefs = useRef<Partial<Record<CustomBgmSlot, HTMLInputElement | null>>>({});

  useEffect(() => {
    const sync = () => {
      setSlots(retroAudio.getSlotStates());
      setPreviewSlot(retroAudio.getPreviewSlot());
      setBgmVolume(retroAudio.getBgmVolume());
    };
    sync();
    const unsub = retroAudio.subscribe(sync);
    return () => {
      unsub();
      retroAudio.stopPreview();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        retroAudio.playBlip();
        retroAudio.stopPreview();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleFileSelected = async (slot: CustomBgmSlot, file: File | undefined) => {
    if (!file) return;
    const ok = await retroAudio.registerCustomBgmFile(slot, file);
    retroAudio.playConfirmChime();
    flashStatus(
      lang === 'ko'
        ? ok
          ? `'${file.name}' 파일이 등록되어 브라우저에 저장되었습니다.`
          : `'${file.name}' 파일이 적용되었습니다 (현재 세션).`
        : ok
        ? `Saved '${file.name}' to browser storage.`
        : `Loaded '${file.name}' for this session.`
    );
  };

  const handleTogglePreview = (slot: CustomBgmSlot) => {
    if (previewSlot === slot) {
      retroAudio.stopPreview();
    } else {
      if (muted) {
        onToggleMute();
      }
      retroAudio.startPreview(slot);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2 sm:p-4"
      onClick={() => {
        retroAudio.playBlip();
        retroAudio.stopPreview();
        onClose();
      }}
    >
      <div
        className="w-full max-w-[700px] max-h-[90dvh] bg-[#141923] border-2 border-[#3B4C6B] shadow-2xl flex flex-col overflow-hidden text-[#F1F5F9]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[#1B2435] border-b border-[#32405A] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Music className="w-4 h-4 text-[#38BDF8] shrink-0" />
            <h2 className="font-pixel text-sm sm:text-base text-white truncate">
              {lang === 'ko' ? 'BGM 관리' : 'BGM Manager'}
            </h2>
          </div>
          <button
            onClick={() => {
              retroAudio.playBlip();
              retroAudio.stopPreview();
              onClose();
            }}
            aria-label={lang === 'ko' ? '닫기' : 'Close'}
            className="gen5-btn bg-[#253247] text-[#CBD5E1] hover:text-white px-2.5 py-1 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{lang === 'ko' ? '닫기' : 'Close'}</span>
          </button>
        </div>

        {/* Volume & Quick Info Strip */}
        <div className="px-4 py-2.5 bg-[#0F141E] border-b border-[#263248] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
            <button
              onClick={onToggleMute}
              className="gen5-btn bg-[#19202D] text-[#38BDF8] p-1.5 cursor-pointer shrink-0"
              aria-label={lang === 'ko' ? '음소거 전환' : 'Toggle mute'}
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <span className="text-xs font-bold text-[#CBD5E1] whitespace-nowrap">
              {lang === 'ko' ? 'BGM 볼륨' : 'BGM Volume'}
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={muted ? 0 : Math.round(bgmVolume * 100)}
              onChange={(e) => {
                const next = Number(e.target.value) / 100;
                if (muted && next > 0) {
                  onToggleMute();
                }
                retroAudio.setBgmVolume(next);
              }}
              className="flex-1 accent-[#38BDF8] cursor-pointer"
            />
            <span className="text-xs font-mono text-[#38BDF8] w-10 text-right">
              {muted ? '0%' : `${Math.round(bgmVolume * 100)}%`}
            </span>
          </div>

          <p className="text-[11px] text-[#94A3B8]">
            {lang === 'ko'
              ? 'Flow Music 음원이 기본 연결되어 있으며, MP3/WAV 파일을 직접 등록해 브라우저에 영구 저장할 수 있습니다.'
              : 'Official Flow Music tracks are active by default. You can also upload local MP3/WAV files stored in IndexedDB.'}
          </p>
        </div>

        {/* Status Toast inside Modal */}
        {statusMessage && (
          <div className="px-4 py-2 bg-[#0F2A33] border-b border-[#2DD4BF]/40 text-xs text-[#5EEAD4] font-semibold shrink-0">
            {statusMessage}
          </div>
        )}

        {/* Track List */}
        <div className="p-3 sm:p-4 overflow-y-auto space-y-2.5 flex-1">
          {CUSTOM_BGM_SLOTS.map((meta) => {
            const state = slots.find((s) => s.slot === meta.slot);
            const mode = state?.mode ?? 'flow';
            const customFileName = state?.customFileName ?? null;
            const isPreviewing = previewSlot === meta.slot;

            const badgeText =
              mode === 'custom' && customFileName
                ? lang === 'ko'
                  ? `파일 등록됨 · ${customFileName}`
                  : `Custom File · ${customFileName}`
                : mode === 'flow'
                ? lang === 'ko'
                  ? `Flow Music 연결됨 · ${meta.flowTitle}`
                  : `Flow Music Active · ${meta.flowTitle}`
                : lang === 'ko'
                ? '기본 칩튠 BGM'
                : 'Default Chiptune BGM';

            const badgeClass =
              mode === 'custom'
                ? 'bg-[#0F2E28] text-[#5EEAD4] border-[#2DD4BF]/40'
                : mode === 'flow'
                ? 'bg-[#12263F] text-[#7DD3FC] border-[#38BDF8]/40'
                : 'bg-[#232A38] text-[#CBD5E1] border-[#475569]/50';

            return (
              <div
                key={meta.slot}
                className={`p-3 border transition-colors ${
                  isPreviewing
                    ? 'bg-[#1A2639] border-[#38BDF8]'
                    : 'bg-[#101520] border-[#29354B]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-white">
                        {lang === 'ko' ? meta.labelKo : meta.labelEn}
                      </span>
                      <span
                        className={`text-[11px] px-2 py-0.5 border font-semibold truncate max-w-[260px] ${badgeClass}`}
                      >
                        {badgeText}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                      {lang === 'ko' ? meta.descKo : meta.descEn}
                      <span className="ml-2 text-[#64748B] font-mono">({meta.suggestedFile})</span>
                    </p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => handleTogglePreview(meta.slot)}
                    className={`gen5-btn px-2.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      isPreviewing
                        ? 'bg-[#0284C7] border-[#38BDF8] text-white'
                        : 'bg-[#1D283B] text-[#E2E8F0] hover:text-white'
                    }`}
                  >
                    {isPreviewing ? (
                      <>
                        <Square className="w-3 h-3 fill-current" />
                        <span>{lang === 'ko' ? '정지' : 'Stop'}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        <span>{lang === 'ko' ? '미리 듣기' : 'Preview'}</span>
                      </>
                    )}
                  </button>

                  <input
                    ref={(el) => {
                      fileInputRefs.current[meta.slot] = el;
                    }}
                    type="file"
                    accept="audio/*,.mp3,.wav,.m4a,.ogg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      void handleFileSelected(meta.slot, file);
                      e.target.value = '';
                    }}
                  />
                  <button
                    onClick={() => {
                      retroAudio.playBlip();
                      fileInputRefs.current[meta.slot]?.click();
                    }}
                    className="gen5-btn bg-[#19303B] border-[#2DD4BF]/50 text-[#5EEAD4] hover:text-white px-2.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3 h-3" />
                    <span>
                      {customFileName
                        ? lang === 'ko'
                          ? '파일 변경'
                          : 'Replace File'
                        : lang === 'ko'
                        ? '파일 등록 (MP3/WAV)'
                        : 'Upload Audio'}
                    </span>
                  </button>

                  {mode !== 'flow' && (
                    <button
                      onClick={() => {
                        retroAudio.playBlip();
                        void retroAudio.setSlotMode(meta.slot, 'flow');
                        flashStatus(
                          lang === 'ko'
                            ? `${meta.labelKo}에 Flow Music 음원을 연결했습니다.`
                            : `Switched ${meta.labelEn} back to Flow Music.`
                        );
                      }}
                      className="gen5-btn bg-[#162742] border-[#38BDF8]/40 text-[#7DD3FC] hover:text-white px-2.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Radio className="w-3 h-3" />
                      <span>Flow Music</span>
                    </button>
                  )}

                  {mode !== 'default' && (
                    <button
                      onClick={() => {
                        retroAudio.playBlip();
                        void retroAudio.setSlotMode(meta.slot, 'default');
                        flashStatus(
                          lang === 'ko'
                            ? `${meta.labelKo}을(를) 기본 칩튠 BGM으로 복원했습니다.`
                            : `Restored ${meta.labelEn} to default chiptune BGM.`
                        );
                      }}
                      className="gen5-btn bg-[#252D3D] text-[#CBD5E1] hover:text-white px-2.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{lang === 'ko' ? '기본 BGM 복원' : 'Restore Default'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
