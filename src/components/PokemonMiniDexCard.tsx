import React from 'react';
import { retroAudio } from '../game/audio';
import { getHpStatus, SPECIES, TYPE_COLORS } from '../game/pokedex';
import { Language, MonsterInstance } from '../game/types';
import { PixelSprite } from './PixelSprite';

interface MonsterCodexCardProps {
  lang: Language;
  monster: MonsterInstance;
  caught?: boolean;
  isPartner?: boolean;
  compact?: boolean;
  onClose?: () => void;
}

export const PokemonMiniDexCard: React.FC<MonsterCodexCardProps> = ({
  lang,
  monster,
  caught = false,
  isPartner = false,
  compact = false,
  onClose,
}) => {
  const sp = SPECIES[monster.speciesId] || SPECIES.leafkit;
  const typeInfo = TYPE_COLORS[sp.type];
  const hpStatus = getHpStatus(monster.hp, monster.maxHp, lang);
  const dexStr = String(sp.dexNo).padStart(3, '0');
  const hpPct = Math.max(0, Math.round((monster.hp / Math.max(1, monster.maxHp)) * 100));

  const statusTag = isPartner
    ? lang === 'ko'
      ? '동행 파트너'
      : 'Partner'
    : caught
    ? lang === 'ko'
      ? '도감 등록됨'
      : 'Registered'
    : lang === 'ko'
    ? '미등록 야생'
    : 'Wild';

  return (
    <div
      className={`gen5-panel text-[#F1F5F9] ${
        compact ? 'p-2.5 w-64 sm:w-72' : 'p-3.5 sm:p-4 w-full max-w-sm'
      }`}
    >
      {/* Top Row: Codex No, Name, Level, Element, Close */}
      <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#323E54]">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-pixel text-[#94A3B8] tabular-nums">
            <span>No.{dexStr}</span>
            <span aria-hidden="true">·</span>
            <span className={isPartner || caught ? 'text-[#38BDF8]' : 'text-[#F59E0B]'}>
              {statusTag}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <h3 className={`font-bold text-white truncate ${compact ? 'text-sm' : 'text-base'}`}>
              {lang === 'ko' ? sp.nameKo : sp.nameEn}
            </h3>
            <span className="font-pixel text-[11px] text-[#38BDF8] tabular-nums shrink-0">
              Lv.{monster.level}
            </span>
            <span
              className="font-pixel text-[9px] px-1.5 py-0.5 shrink-0"
              style={{ backgroundColor: typeInfo.bg, color: typeInfo.text }}
            >
              {lang === 'ko' ? typeInfo.labelKo : typeInfo.labelEn}
            </span>
          </div>
        </div>

        {onClose && (
          <button
            onClick={() => {
              retroAudio.playBlip();
              onClose();
            }}
            aria-label={lang === 'ko' ? '몬스터 도감 닫기' : 'Close Monster Codex card'}
            className="gen5-btn bg-[#19202D] text-[#CBD5E1] font-bold text-[10px] px-2 py-1 cursor-pointer shrink-0 whitespace-nowrap"
          >
            {lang === 'ko' ? '닫기' : 'Close'}
          </button>
        )}
      </div>

      {/* Middle Row: Sprite Preview + HP Status & Combat Stats */}
      <div className="flex items-center gap-3 my-2">
        <div className="bg-[#0E131B] border border-[#323E54] p-1.5 shrink-0 flex items-center justify-center">
          <PixelSprite speciesId={monster.speciesId} size={compact ? 42 : 54} animate={true} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 text-[10px] font-pixel mb-1 tabular-nums">
            <span className="text-[#CBD5E1]">
              {lang === 'ko' ? '체력' : 'HP'} {monster.hp}/{monster.maxHp}
            </span>
            <span
              className="px-1 py-0.5 text-[9px] shrink-0"
              style={{ backgroundColor: hpStatus.badgeBg, color: hpStatus.badgeText }}
            >
              {hpStatus.label}
            </span>
          </div>
          <div className="w-full h-2 bg-[#090C11] border border-[#3C4A62] mb-1.5">
            <div
              className={`h-full transition-all duration-200 ${hpStatus.colorClass}`}
              style={{ width: `${hpPct}%` }}
            />
          </div>
          <div className="flex items-center gap-2 text-[10px] font-pixel text-[#94A3B8] tabular-nums">
            <span>{lang === 'ko' ? `공격 ${monster.atk}` : `ATK ${monster.atk}`}</span>
            <span aria-hidden="true">·</span>
            <span>{lang === 'ko' ? `방어 ${monster.def}` : `DEF ${monster.def}`}</span>
            <span aria-hidden="true">·</span>
            <span>{lang === 'ko' ? `스피드 ${monster.spd}` : `SPD ${monster.spd}`}</span>
          </div>
        </div>
      </div>

      {/* Monster Codex Description */}
      <p className={`text-[#CBD5E1] leading-snug ${compact ? 'text-[11px]' : 'text-xs'}`}>
        {lang === 'ko' ? sp.descKo : sp.descEn}
      </p>
    </div>
  );
};
