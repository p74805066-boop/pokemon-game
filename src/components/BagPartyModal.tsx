import React, { useState } from 'react';
import { ScrollText } from 'lucide-react';
import { retroAudio } from '../game/audio';
import { getGen5Sprites } from '../game/gen5Sprites';
import { getHpStatus, isMonsterFainted, SPECIES, TYPE_COLORS } from '../game/pokedex';
import { Inventory, Language, MonsterInstance } from '../game/types';
import { PixelSprite } from './PixelSprite';
import { PokemonMiniDexCard } from './PokemonMiniDexCard';

interface BagPartyModalProps {
  lang: Language;
  party: MonsterInstance[];
  inventory: Inventory;
  coins: number;
  caughtSpecies: Set<string>;
  currentLocation: string;
  onSetLead: (index: number) => void;
  onUseItemOnParty: (item: 'potion' | 'super_potion' | 'star_gelato', partyIndex: number) => void;
  onOpenCredits: () => void;
  onClose: () => void;
}

export const BagPartyModal: React.FC<BagPartyModalProps> = ({
  lang,
  party,
  inventory,
  coins,
  caughtSpecies,
  currentLocation,
  onSetLead,
  onUseItemOnParty,
  onOpenCredits,
  onClose,
}) => {
  const sprites = getGen5Sprites();
  const [selectedHealItem, setSelectedHealItem] = useState<
    'potion' | 'super_potion' | 'star_gelato' | null
  >(null);
  const [inspectedUid, setInspectedUid] = useState<string | null>(null);
  const inspectedMon = party.find((m) => m.uid === inspectedUid) || null;

  return (
    <div className="absolute inset-0 z-30 bg-black/75 flex items-center justify-center p-3 sm:p-5">
      <div className="gen5-panel w-full max-w-2xl max-h-full overflow-y-auto p-4 text-[#F1F5F9]">
        {/* Menu Header */}
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#3C4A62] mb-4">
          <div className="flex items-center gap-3">
            <img src={sprites.icons.bag} alt="Bag" className="w-8 h-8 pixelated" />
            <div>
              <h2 className="font-bold text-base sm:text-lg leading-tight">
                {lang === 'ko' ? '아스트랄 링크 · 파티 & 가방' : 'Astral Link · Party & Bag'}
              </h2>
              <div className="text-xs text-[#38BDF8] font-pixel tabular-nums">
                {currentLocation} · {coins}G ·{' '}
                {lang === 'ko'
                  ? `포켓몬 도감 ${caughtSpecies.size}/8`
                  : `Pokédex ${caughtSpecies.size}/8`}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              retroAudio.playBlip();
              onClose();
            }}
            className="gen5-btn bg-[#B91C1C] text-white font-bold text-xs px-3 py-1.5 cursor-pointer whitespace-nowrap"
          >
            {lang === 'ko' ? '닫기 [ESC]' : 'Close [ESC]'}
          </button>
        </div>

        {/* Inventory Grid */}
        <div className="mb-4">
          <div className="text-xs font-bold text-[#94A3B8] mb-2">
            {lang === 'ko'
              ? '가방 소지품 (회복 아이템을 선택한 뒤 아래 포켓몬을 클릭하세요)'
              : 'Items (Select a healing item, then click a Pokémon below)'}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="bg-[#121720] border border-[#323E54] p-2.5 flex items-center gap-2.5">
              <img
                src={sprites.icons.captureCube}
                alt={lang === 'ko' ? '캡처 큐브' : 'Capture Cube'}
                className="w-7 h-7 pixelated shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">
                  {lang === 'ko' ? '캡처 큐브' : 'Capture Cube'}
                </div>
                <div className="font-pixel text-xs text-[#38BDF8] tabular-nums">
                  {lang === 'ko' ? `${inventory.capture_cube}개` : `x${inventory.capture_cube}`}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                if (inventory.potion > 0) {
                  retroAudio.playBlip();
                  setSelectedHealItem(selectedHealItem === 'potion' ? null : 'potion');
                }
              }}
              disabled={inventory.potion <= 0}
              className={`border p-2.5 flex items-center gap-2.5 text-left cursor-pointer disabled:opacity-45 ${
                selectedHealItem === 'potion'
                  ? 'bg-[#26364D] border-[#38BDF8]'
                  : 'bg-[#121720] border-[#323E54] hover:border-[#5D7294]'
              }`}
            >
              <img src={sprites.icons.potion} alt="회복 포션" className="w-7 h-7 pixelated shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">
                  {lang === 'ko' ? '회복 포션 (+22)' : 'Heal Potion'}
                </div>
                <div className="font-pixel text-xs text-[#38BDF8] tabular-nums">
                  {lang === 'ko' ? `${inventory.potion}개` : `x${inventory.potion}`}
                </div>
              </div>
            </button>

            <button
              onClick={() => {
                if (inventory.super_potion > 0) {
                  retroAudio.playBlip();
                  setSelectedHealItem(
                    selectedHealItem === 'super_potion' ? null : 'super_potion'
                  );
                }
              }}
              disabled={inventory.super_potion <= 0}
              className={`border p-2.5 flex items-center gap-2.5 text-left cursor-pointer disabled:opacity-45 ${
                selectedHealItem === 'super_potion'
                  ? 'bg-[#26364D] border-[#38BDF8]'
                  : 'bg-[#121720] border-[#323E54] hover:border-[#5D7294]'
              }`}
            >
              <img
                src={sprites.icons.superPotion}
                alt="고급 회복 포션"
                className="w-7 h-7 pixelated shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">
                  {lang === 'ko' ? '고급 포션 (+50)' : 'Hi-Potion'}
                </div>
                <div className="font-pixel text-xs text-[#38BDF8] tabular-nums">
                  {lang === 'ko' ? `${inventory.super_potion}개` : `x${inventory.super_potion}`}
                </div>
              </div>
            </button>

            <button
              onClick={() => {
                if (inventory.star_gelato > 0) {
                  retroAudio.playBlip();
                  setSelectedHealItem(
                    selectedHealItem === 'star_gelato' ? null : 'star_gelato'
                  );
                }
              }}
              disabled={inventory.star_gelato <= 0}
              className={`border p-2.5 flex items-center gap-2.5 text-left cursor-pointer disabled:opacity-45 ${
                selectedHealItem === 'star_gelato'
                  ? 'bg-[#26364D] border-[#38BDF8]'
                  : 'bg-[#121720] border-[#323E54] hover:border-[#5D7294]'
              }`}
            >
              <img
                src={sprites.icons.starGelato}
                alt="별빛 젤라토"
                className="w-7 h-7 pixelated shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">
                  {lang === 'ko' ? '별빛 젤라토 (+60)' : 'Star Gelato'}
                </div>
                <div className="font-pixel text-xs text-[#38BDF8] tabular-nums">
                  {lang === 'ko' ? `${inventory.star_gelato}개` : `x${inventory.star_gelato}`}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Party Grid */}
        <div>
          <div className="text-xs font-bold text-[#94A3B8] mb-2">
            {selectedHealItem
              ? lang === 'ko'
                ? '회복시킬 포켓몬을 선택하세요'
                : 'Select a Pokémon to heal'
              : lang === 'ko'
              ? '동행 파티 (선두 포켓몬이 맵 이동 시에도 함께 따라다닙니다)'
              : 'Party (Your lead Pokémon walks alongside you across all areas)'}
          </div>
          {inspectedMon && (
            <div className="mb-3 flex justify-center">
              <PokemonMiniDexCard
                lang={lang}
                monster={inspectedMon}
                isPartner={party[0]?.uid === inspectedMon.uid}
                caught={true}
                onClose={() => setInspectedUid(null)}
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {party.map((mon, idx) => {
              const sp = SPECIES[mon.speciesId];
              const tColor = TYPE_COLORS[sp.type];
              const fainted = isMonsterFainted(mon);
              const hpStatus = getHpStatus(mon.hp, mon.maxHp, lang, mon.status);
              const hpPct = Math.max(0, Math.round((mon.hp / mon.maxHp) * 100));
              const canUseHeal = Boolean(selectedHealItem && !fainted && mon.hp < mon.maxHp);
              return (
                <div
                  key={mon.uid}
                  onClick={() => {
                    if (canUseHeal && selectedHealItem) {
                      onUseItemOnParty(selectedHealItem, idx);
                      setSelectedHealItem(null);
                    }
                  }}
                  className={`bg-[#121720] border-2 p-2.5 flex items-center gap-3 ${
                    canUseHeal
                      ? 'border-[#38BDF8] cursor-pointer hover:bg-[#1E2736]'
                      : fainted
                      ? 'border-[#475569] opacity-75'
                      : idx === 0
                      ? 'border-[#22C55E]'
                      : 'border-[#2C374B]'
                  }`}
                >
                  <PixelSprite speciesId={mon.speciesId} size={48} animate={idx === 0 && !fainted} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm truncate">
                        {lang === 'ko' ? sp.nameKo : sp.nameEn}
                      </span>
                      <span className="font-pixel text-[11px] text-[#38BDF8] tabular-nums shrink-0">
                        Lv.{mon.level}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 my-1">
                      <span
                        className="font-pixel text-[9px] px-1 py-0.5 shrink-0"
                        style={{ backgroundColor: tColor.bg, color: tColor.text }}
                      >
                        {lang === 'ko' ? tColor.labelKo : tColor.labelEn}
                      </span>
                      <span
                        className="font-pixel text-[9px] px-1 py-0.5 shrink-0"
                        style={{ backgroundColor: hpStatus.badgeBg, color: hpStatus.badgeText }}
                      >
                        {hpStatus.label}
                      </span>
                      <div className="flex-1 h-2 bg-[#090C11] border border-[#323E54]">
                        <div
                          className={`h-full ${hpStatus.colorClass}`}
                          style={{ width: `${hpPct}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[11px]">
                      <span className="font-pixel text-[#94A3B8] tabular-nums">
                        {lang === 'ko' ? '체력' : 'HP'} {mon.hp}/{mon.maxHp}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            retroAudio.playBlip();
                            setInspectedUid((prev) => (prev === mon.uid ? null : mon.uid));
                          }}
                          className="gen5-btn bg-[#19202D] text-[#38BDF8] text-[10px] px-1.5 py-0.5 cursor-pointer"
                        >
                          {lang === 'ko' ? '도감' : 'Codex'}
                        </button>
                        {idx === 0 ? (
                          <span className={fainted ? 'text-[#F87171] font-bold' : 'text-[#22C55E] font-bold'}>
                            {fainted
                              ? lang === 'ko'
                                ? '기절'
                                : 'Fainted'
                              : lang === 'ko'
                              ? '파트너'
                              : 'Lead'}
                          </span>
                        ) : (
                          <button
                            disabled={fainted}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (fainted) return;
                              retroAudio.playBlip();
                              onSetLead(idx);
                            }}
                            className="gen5-btn bg-[#232B3A] text-white text-[10px] px-1.5 py-0.5 cursor-pointer disabled:opacity-40"
                          >
                            {lang === 'ko' ? '선두' : 'Set Lead'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Credits Menu Entry */}
        <div className="mt-4 pt-3.5 border-t border-[#3C4A62]">
          <button
            type="button"
            onClick={() => {
              retroAudio.playBlip();
              onOpenCredits();
            }}
            className="gen5-btn w-full bg-[#151D2B] hover:bg-[#1D283B] border-[#3C4A62] hover:border-[#38BDF8] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ScrollText className="w-4 h-4 text-[#FACC15] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-white truncate">
                  {lang === 'ko'
                    ? 'Credits (제작 정보 및 출처)'
                    : 'Credits (Project Info & Sources)'}
                </div>
                <div className="text-[11px] text-[#94A3B8] truncate">
                  {lang === 'ko'
                    ? '작품 정보 · 역할 분담 · AI 생성 콘텐츠 및 음원 출처'
                    : 'Project info · Roles · AI-generated content & audio sources'}
                </div>
              </div>
            </div>
            <span className="font-pixel text-xs text-[#38BDF8] shrink-0">▶</span>
          </button>
        </div>
      </div>
    </div>
  );
};
