import React from 'react';
import { retroAudio } from '../game/audio';
import { getGen5Sprites } from '../game/gen5Sprites';
import { SPECIES, TYPE_COLORS } from '../game/pokedex';
import { Language, MonsterInstance } from '../game/types';
import { PixelSprite } from './PixelSprite';

interface HallOfFameOverlayProps {
  lang: Language;
  party: MonsterInstance[];
  caughtCount: number;
  coins: number;
  crestNameKo: string;
  crestNameEn: string;
  onContinueExploring: () => void;
  onPlayAgain: () => void;
}

export const HallOfFameOverlay: React.FC<HallOfFameOverlayProps> = ({
  lang,
  party,
  caughtCount,
  coins,
  crestNameKo,
  crestNameEn,
  onContinueExploring,
  onPlayAgain,
}) => {
  const sprites = getGen5Sprites();
  const lead = party[0];
  const leadSpecies = lead ? SPECIES[lead.speciesId] : SPECIES.leafkit;
  const leadType = TYPE_COLORS[leadSpecies.type];

  return (
    <div className="absolute inset-0 z-40 bg-[#070B12]/94 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="gen5-panel w-full max-w-2xl border-2 border-[#FACC15] p-4 sm:p-6 text-center">
        {/* Top Championship Banner */}
        <div className="flex items-center justify-center gap-2 mb-1.5">
          <img
            src={sprites.icons.arenaCrest}
            alt={lang === 'ko' ? crestNameKo : crestNameEn}
            className="w-7 h-7 pixelated shrink-0"
          />
          <span className="font-pixel text-[10px] sm:text-xs text-[#FACC15] tracking-widest">
            {lang === 'ko'
              ? 'GAME CLEAR · 아스트리아 명예의 전당'
              : 'GAME CLEAR · ASTRIA HALL OF LEGENDS'}
          </span>
          <img
            src={sprites.icons.arenaCrest}
            alt={lang === 'ko' ? crestNameKo : crestNameEn}
            className="w-7 h-7 pixelated shrink-0"
          />
        </div>

        <h2 className="font-pixel text-lg sm:text-2xl text-white mb-1.5">
          {lang === 'ko' ? '축하합니다! 아레나 제패!' : 'CONGRATULATIONS! ARENA CLEARED!'}
        </h2>
        <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed mb-4 max-w-xl mx-auto">
          {lang === 'ko'
            ? `청람시티 아스트랄 아레나의 마스터 서진과의 치열한 승부에서 승리하여 '${crestNameKo}'를 손에 넣었습니다! 파트너 포켓몬과 함께 이룬 빛나는 승리가 명예의 전당에 영원히 기록됩니다.`
            : `You defeated Azure City Astral Arena Master Seojin and earned the ${crestNameEn}! Your victory alongside your partner Pokémon is now enshrined in the Hall of Legends.`}
        </p>

        {/* Lead Partner Spotlight & Victory Team */}
        <div className="bg-[#0E1420] border-2 border-[#324059] p-3 sm:p-4 mb-4">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pb-3 border-b border-[#253045]">
            <div className="bg-[#162033] border-2 border-[#FACC15] p-2.5 flex items-center justify-center">
              <PixelSprite speciesId={leadSpecies.id} size={76} animate={true} />
            </div>
            <div className="text-center sm:text-left">
              <div className="font-pixel text-[9px] text-[#38BDF8] mb-1">
                {lang === 'ko' ? '대표 파트너 포켓몬' : 'CHAMPION PARTNER'}
              </div>
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                <span className="font-bold text-base sm:text-lg text-white">
                  {lang === 'ko' ? leadSpecies.nameKo : leadSpecies.nameEn}
                </span>
                <span
                  className="font-pixel text-[9px] px-1.5 py-0.5"
                  style={{ backgroundColor: leadType.bg, color: leadType.text }}
                >
                  {lang === 'ko' ? leadType.labelKo : leadType.labelEn}
                </span>
                <span className="font-pixel text-xs text-[#FACC15] tabular-nums">
                  Lv.{lead?.level ?? 5}
                </span>
              </div>
              <div className="text-xs text-[#94A3B8]">
                {lang === 'ko' ? leadSpecies.descKo : leadSpecies.descEn}
              </div>
            </div>
          </div>

          {party.length > 1 && (
            <div className="pt-3">
              <div className="font-pixel text-[9px] text-[#94A3B8] mb-2">
                {lang === 'ko' ? '전당등록 파티' : 'CHAMPION PARTY'}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {party.map((mon) => {
                  const sp = SPECIES[mon.speciesId];
                  return (
                    <div
                      key={mon.uid}
                      className="bg-[#161F2E] border border-[#324059] px-2.5 py-1.5 flex items-center gap-2"
                    >
                      <PixelSprite speciesId={mon.speciesId} size={30} animate={false} />
                      <div className="text-left">
                        <div className="text-xs font-bold text-white leading-tight">
                          {lang === 'ko' ? sp.nameKo : sp.nameEn}
                        </div>
                        <div className="font-pixel text-[9px] text-[#38BDF8] tabular-nums">
                          Lv.{mon.level}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Key Records Strip */}
          <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-[#253045] text-center">
            <div className="bg-[#141C2B] border border-[#2B374D] py-1.5 px-2">
              <div className="font-pixel text-[8px] text-[#94A3B8] mb-0.5">
                {lang === 'ko' ? '획득 배지' : 'CREST'}
              </div>
              <div className="font-bold text-xs text-[#FACC15]">
                {lang === 'ko' ? crestNameKo : crestNameEn}
              </div>
            </div>
            <div className="bg-[#141C2B] border border-[#2B374D] py-1.5 px-2">
              <div className="font-pixel text-[8px] text-[#94A3B8] mb-0.5">
                {lang === 'ko' ? '포켓몬 도감' : 'POKÉDEX'}
              </div>
              <div className="font-pixel text-xs text-[#38BDF8] tabular-nums">
                {caughtCount} / 8
              </div>
            </div>
            <div className="bg-[#141C2B] border border-[#2B374D] py-1.5 px-2">
              <div className="font-pixel text-[8px] text-[#94A3B8] mb-0.5">
                {lang === 'ko' ? '보유 골드' : 'GOLD'}
              </div>
              <div className="font-pixel text-xs text-white tabular-nums">{`${coins}G`}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            onClick={() => {
              retroAudio.playBlip();
              onContinueExploring();
            }}
            className="gen5-btn bg-[#1D4ED8] text-white font-bold text-sm py-2.5 px-4 cursor-pointer"
          >
            {lang === 'ko' ? '계속 탐험하기' : 'Continue Exploring'}
          </button>
          <button
            onClick={() => {
              retroAudio.playBlip();
              onPlayAgain();
            }}
            className="gen5-btn bg-[#1E293B] border-[#FACC15] text-[#FEF08A] font-bold text-sm py-2.5 px-4 cursor-pointer"
          >
            {lang === 'ko' ? '처음부터 다시하기' : 'Play Again'}
          </button>
        </div>
      </div>
    </div>
  );
};
