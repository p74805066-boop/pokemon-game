import React, { useEffect } from 'react';
import {
  ScrollText,
  Sparkles,
  User,
  Wrench,
  Image as ImageIcon,
  Music,
  ShieldCheck,
  ExternalLink,
  X,
} from 'lucide-react';
import { retroAudio } from '../game/audio';
import { CUSTOM_BGM_SLOTS } from '../game/bgmStore';
import { Language } from '../game/types';

interface CreditsModalProps {
  lang: Language;
  onClose: () => void;
}

const HUMAN_CONTRIBUTIONS_KO = [
  '게임의 전체적인 콘셉트 및 기획',
  '게임의 맵, 스토리, 전투 및 포획 시스템 기획',
  'AI 프롬프트 작성 및 기능 수정 요청',
  '게임 플레이를 통한 오류 발견 및 개선 요청',
  '장소별 배경음악 제작 방향 설정 및 음원 선정',
  'GitHub Pages를 활용한 웹페이지 배포',
];

const HUMAN_CONTRIBUTIONS_EN = [
  'Overall game concept and creative planning',
  'Design of maps, story, battle, and capture systems',
  'AI prompt authoring and feature revision requests',
  'Playtesting, bug discovery, and improvement feedback',
  'Location-specific BGM direction and track curation',
  'Web deployment via GitHub Pages',
];

const AI_CONTRIBUTIONS_KO = [
  'Google AI Studio를 활용한 게임 코드 생성 및 수정',
  '게임 인터페이스 및 기능 구현 지원',
  '게임 오류 분석 및 수정 지원',
  'Flow Music을 활용한 장소별 배경음악 생성',
];

const AI_CONTRIBUTIONS_EN = [
  'Game code generation and updates using Google AI Studio',
  'UI interface and gameplay feature implementation support',
  'Debugging, error analysis, and fix assistance',
  'Location-specific background music generation with Flow Music',
];

const TOOLS_AND_SOURCES = [
  {
    nameKo: 'Google AI Studio',
    nameEn: 'Google AI Studio',
    url: 'https://aistudio.google.com/',
    noteKo: '게임 코드 생성·수정 및 구현 지원',
    noteEn: 'Code generation, editing, and implementation support',
  },
  {
    nameKo: 'Flow Music',
    nameEn: 'Flow Music',
    url: 'https://www.flowmusic.app/',
    noteKo: '장소별·배틀별 AI 배경음악 제작',
    noteEn: 'AI background music generation for zones and battles',
  },
  {
    nameKo: 'GitHub Pages',
    nameEn: 'GitHub Pages',
    url: 'https://pages.github.com/',
    noteKo: '정적 웹페이지 호스팅 및 자동 배포',
    noteEn: 'Static website hosting and automated deployment',
  },
  {
    nameKo: '포켓몬 시리즈',
    nameEn: 'Pokémon Series',
    url: null,
    noteKo: '게임 기획 및 세계관 참고',
    noteEn: 'Reference for game design and worldbuilding',
  },
];

export const CreditsModal: React.FC<CreditsModalProps> = ({ lang, onClose }) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        retroAudio.playBlip();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleClose = () => {
    retroAudio.playBlip();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 sm:p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ko' ? 'Credits (제작 정보 및 출처)' : 'Credits & Sources'}
    >
      <div
        className="gen5-panel w-full max-w-[740px] max-h-[90dvh] flex flex-col overflow-hidden text-[#F1F5F9]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Retro RPG Modal Header */}
        <div className="px-4 py-3 bg-[#1B2435] border-b-2 border-[#3C4A62] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <ScrollText className="w-4 h-4 text-[#FACC15] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-pixel text-sm sm:text-base text-white truncate">
                {lang === 'ko' ? 'Credits (제작 정보 및 출처)' : 'Credits (Project Info & Sources)'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={lang === 'ko' ? '닫기' : 'Close'}
            className="gen5-btn bg-[#B91C1C] text-white px-2.5 py-1 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            <span>{lang === 'ko' ? '닫기 [ESC]' : 'Close [ESC]'}</span>
          </button>
        </div>

        {/* Scrollable Credits Body */}
        <div className="p-3.5 sm:p-5 overflow-y-auto space-y-4 flex-1 text-xs sm:text-[13px] leading-relaxed">
          {/* Title & Purpose Banner */}
          <section className="bg-[#0F141E] border-2 border-[#324158] p-3.5 sm:p-4 relative">
            <div className="flex items-center gap-1.5 font-pixel text-[10px] text-[#2DD4BF] tracking-widest mb-1">
              <span>★</span>
              <span>{lang === 'ko' ? '작품명' : 'PROJECT TITLE'}</span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
              Astral Chronicle – 포켓몬 어드벤처
            </h3>
            <div className="mt-2.5 pt-2.5 border-t border-[#263248]">
              <div className="text-[11px] font-bold text-[#94A3B8] mb-0.5">
                {lang === 'ko' ? '제작 목적' : 'Purpose'}
              </div>
              <p className="text-sm font-semibold text-[#E2E8F0]">
                {lang === 'ko'
                  ? '생성형 AI를 활용한 바이브코딩 웹페이지 제작 과제'
                  : 'Vibe-coding web application assignment created with Generative AI'}
              </p>
            </div>
          </section>

          {/* Role Split: Human vs AI */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* 내가 한 일 */}
            <section className="bg-[#101622] border border-[#2D3B52] p-3.5">
              <div className="flex items-center gap-2 pb-2 mb-2.5 border-b border-[#243045]">
                <User className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <h4 className="font-bold text-sm text-[#38BDF8]">
                  {lang === 'ko' ? '내가 한 일' : 'My Contributions'}
                </h4>
              </div>
              <ul className="space-y-1.5 text-[#E2E8F0]">
                {(lang === 'ko' ? HUMAN_CONTRIBUTIONS_KO : HUMAN_CONTRIBUTIONS_EN).map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="font-pixel text-[10px] text-[#2DD4BF] mt-0.5 shrink-0">▶</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* AI가 한 일 */}
            <section className="bg-[#101622] border border-[#2D3B52] p-3.5">
              <div className="flex items-center gap-2 pb-2 mb-2.5 border-b border-[#243045]">
                <Sparkles className="w-4 h-4 text-[#FACC15] shrink-0" />
                <h4 className="font-bold text-sm text-[#FACC15]">
                  {lang === 'ko' ? 'AI가 한 일' : 'AI Contributions'}
                </h4>
              </div>
              <ul className="space-y-1.5 text-[#E2E8F0]">
                {(lang === 'ko' ? AI_CONTRIBUTIONS_KO : AI_CONTRIBUTIONS_EN).map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="font-pixel text-[10px] text-[#FACC15] mt-0.5 shrink-0">▶</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* 활용 도구 및 출처 */}
          <section className="bg-[#101622] border border-[#2D3B52] p-3.5">
            <div className="flex items-center gap-2 pb-2 mb-2.5 border-b border-[#243045]">
              <Wrench className="w-4 h-4 text-[#2DD4BF] shrink-0" />
              <h4 className="font-bold text-sm text-white">
                {lang === 'ko' ? '활용 도구 및 출처' : 'Tools & References'}
              </h4>
            </div>
            <ul className="space-y-2">
              {TOOLS_AND_SOURCES.map((tool) => (
                <li
                  key={tool.nameKo}
                  className="bg-[#0B1018] border border-[#233045] px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-white">
                      {lang === 'ko' ? tool.nameKo : tool.nameEn}
                    </span>
                    <span className="text-[#94A3B8] ml-2 text-[11px] sm:text-xs">
                      {lang === 'ko' ? tool.noteKo : tool.noteEn}
                    </span>
                  </div>
                  {tool.url && (
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#38BDF8] hover:text-[#7DD3FC] underline underline-offset-2 text-[11px] font-mono inline-flex items-center gap-1 shrink-0 break-all"
                    >
                      <span>{tool.url}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>

          {/* AI 생성 콘텐츠 표시 (이미지·그래픽 & 배경음악) */}
          <section className="bg-[#101622] border border-[#2D3B52] p-3.5 space-y-3.5">
            <div className="flex items-center gap-2 pb-2 border-b border-[#243045]">
              <ImageIcon className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <h4 className="font-bold text-sm text-white">
                {lang === 'ko' ? 'AI 생성 콘텐츠 표시' : 'AI-Generated Content Disclosure'}
              </h4>
            </div>

            {/* 이미지 및 그래픽 출처 */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#CBD5E1]">
                {lang === 'ko' ? '1. 이미지 및 그래픽 출처' : '1. Images & Graphics Sources'}
              </div>

              <div className="bg-[#0B1018] border border-[#24384E] p-2.5 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-pixel text-[10px] px-1.5 py-0.5 bg-[#12263F] border border-[#38BDF8]/50 text-[#7DD3FC]">
                    {lang === 'ko' ? 'AI 생성 그래픽' : 'AI-Generated Graphics'}
                  </span>
                  <span className="font-bold text-white text-xs">
                    {lang === 'ko'
                      ? '포켓몬 스프라이트 · 캐릭터 · 맵 타일 · 아이템 아이콘'
                      : 'Pokémon Sprites · Characters · Map Tiles · Item Icons'}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-[#CBD5E1]">
                  {lang === 'ko'
                    ? '게임 화면에 표시되는 모든 도트 그래픽(포켓몬, 주인공·NPC, 마을·건물·동굴·체육관 맵, 가방·포션·캡처 큐브 아이콘)은 외부 이미지 파일을 사용하지 않고, Google AI Studio(생성형 AI)로 작성된 HTML5 Canvas 픽셀 아트 및 인라인 SVG 코드로 직접 생성되었습니다.'
                    : 'All in-game pixel graphics (Pokémon, player/NPC sprites, town/interior/cave/gym tiles, and item icons) were generated directly via HTML5 Canvas pixel art and inline SVG code authored with Google AI Studio, without using external sprite image files.'}
                </p>
              </div>

              <div className="bg-[#0B1018] border border-[#2B364B] p-2.5 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-pixel text-[10px] px-1.5 py-0.5 bg-[#1F2937] border border-[#64748B]/60 text-[#E2E8F0]">
                    {lang === 'ko' ? '외부 리소스 출처' : 'External Resources'}
                  </span>
                  <span className="font-bold text-white text-xs">
                    {lang === 'ko' ? 'UI 아이콘 및 웹폰트' : 'UI Icons & Web Fonts'}
                  </span>
                </div>
                <ul className="space-y-1 text-[11px] sm:text-xs text-[#CBD5E1]">
                  <li className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>
                      • {lang === 'ko' ? 'UI 벡터 아이콘: Lucide Icons (ISC License)' : 'UI Vector Icons: Lucide Icons (ISC License)'}
                    </span>
                    <a
                      href="https://lucide.dev/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#38BDF8] hover:text-[#7DD3FC] underline font-mono inline-flex items-center gap-0.5"
                    >
                      <span>https://lucide.dev/</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </li>
                  <li className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>
                      •{' '}
                      {lang === 'ko'
                        ? '웹폰트: Google Fonts (Silkscreen, Noto Sans KR, Plus Jakarta Sans)'
                        : 'Web Fonts: Google Fonts (Silkscreen, Noto Sans KR, Plus Jakarta Sans)'}
                    </span>
                    <a
                      href="https://fonts.google.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#38BDF8] hover:text-[#7DD3FC] underline font-mono inline-flex items-center gap-0.5"
                    >
                      <span>https://fonts.google.com/</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* AI 생성 배경음악 및 Flow Music 음원 출처 */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#CBD5E1]">
                <Music className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
                <span>
                  {lang === 'ko'
                    ? '2. 배경음악 및 오디오 출처 (AI 생성 음악)'
                    : '2. Background Music & Audio Sources (AI-Generated Music)'}
                </span>
              </div>

              <p className="text-[11px] sm:text-xs text-[#94A3B8]">
                {lang === 'ko'
                  ? '아래 장소별·전투별 배경음악 9곡은 모두 Flow Music을 이용해 제작된 AI 생성 음악입니다. (효과음 및 오프라인 예비 칩튠 BGM은 Web Audio API 코드로 실시간 합성됩니다.)'
                  : 'All 9 location and battle BGM tracks below are AI-generated music created with Flow Music. (Sound effects and offline fallback chiptune BGM are synthesized via Web Audio API code.)'}
              </p>

              <div className="space-y-1.5">
                {CUSTOM_BGM_SLOTS.map((track) => (
                  <div
                    key={track.slot}
                    className="bg-[#0B1018] border border-[#223146] px-3 py-2 flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-pixel text-[9px] px-1.5 py-0.5 bg-[#0F2E28] border border-[#2DD4BF]/50 text-[#5EEAD4]">
                          {lang === 'ko' ? 'AI 생성 음악' : 'AI Music'}
                        </span>
                        <span className="font-bold text-white text-xs">
                          {lang === 'ko' ? track.labelKo : track.labelEn}
                        </span>
                        <span className="text-[11px] text-[#FACC15] font-semibold">
                          · {track.flowTitle}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#94A3B8]">
                        {lang === 'ko' ? track.descKo : track.descEn}
                      </span>
                    </div>
                    <a
                      href={track.flowPageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#38BDF8] hover:text-[#7DD3FC] underline underline-offset-2 text-[11px] font-mono inline-flex items-center gap-1 break-all w-fit"
                    >
                      <span>{track.flowPageUrl}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 저작권 및 이용 목적 */}
          <section className="bg-[#151320] border-2 border-[#473B66] p-3.5">
            <div className="flex items-center gap-2 pb-1.5 mb-2 border-b border-[#312947]">
              <ShieldCheck className="w-4 h-4 text-[#C4B5FD] shrink-0" />
              <h4 className="font-bold text-sm text-[#DDD6FE]">
                {lang === 'ko' ? '저작권 및 이용 목적' : 'Copyright & Non-Commercial Notice'}
              </h4>
            </div>
            <p className="text-xs sm:text-[13px] text-[#E2E8F0] leading-relaxed">
              {lang === 'ko'
                ? '본 게임은 교육 및 비상업적 과제 제출을 목적으로 제작된 비공식 팬 게임입니다. 포켓몬 관련 원작 캐릭터 및 명칭 등의 권리는 해당 권리자에게 있습니다.'
                : 'This game is an unofficial fan game created solely for educational and non-commercial assignment purposes. All rights to original Pokémon characters, names, and related intellectual property belong to their respective owners.'}
            </p>
          </section>
        </div>

        {/* Retro Modal Footer */}
        <div className="px-4 py-2.5 bg-[#121824] border-t-2 border-[#32405A] flex items-center justify-between gap-2 shrink-0">
          <span className="font-pixel text-[10px] text-[#94A3B8] truncate">
            ASTRAL CHRONICLE · CREDITS
          </span>
          <button
            type="button"
            onClick={handleClose}
            className="gen5-btn bg-[#1D283B] hover:bg-[#243247] border-[#38BDF8]/70 text-white px-4 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            {lang === 'ko' ? '닫기 · 게임으로 돌아가기' : 'Close · Return to Game'}
          </button>
        </div>
      </div>
    </div>
  );
};
