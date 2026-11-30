import React from 'react';
import { retroAudio } from '../game/audio';
import { getGen5Sprites } from '../game/gen5Sprites';
import { Inventory, Language } from '../game/types';

interface ShopModalProps {
  lang: Language;
  coins: number;
  inventory: Inventory;
  onBuy: (item: 'capture_cube' | 'potion' | 'super_potion' | 'star_gelato', cost: number) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  lang,
  coins,
  inventory,
  onBuy,
  onClose,
}) => {
  const sprites = getGen5Sprites();
  const catalog: {
    key: 'capture_cube' | 'potion' | 'super_potion' | 'star_gelato';
    icon: string;
    nameEn: string;
    nameKo: string;
    descEn: string;
    descKo: string;
    cost: number;
  }[] = [
    {
      key: 'capture_cube',
      icon: sprites.icons.captureCube,
      nameEn: 'Capture Cube',
      nameKo: '캡처 큐브',
      descEn: 'Captures wild Astral Monsters in battle',
      descKo: '야생 크리처를 포획하는 빛의 캡처 큐브',
      cost: 80,
    },
    {
      key: 'potion',
      icon: sprites.icons.potion,
      nameEn: 'Heal Potion',
      nameKo: '회복 포션',
      descEn: 'Restores 22 HP to one creature',
      descKo: '크리처의 체력을 22 회복',
      cost: 60,
    },
    {
      key: 'super_potion',
      icon: sprites.icons.superPotion,
      nameEn: 'Hi-Potion',
      nameKo: '고급 회복 포션',
      descEn: 'Restores 50 HP to one creature',
      descKo: '크리처의 체력을 50 회복',
      cost: 140,
    },
    {
      key: 'star_gelato',
      icon: sprites.icons.starGelato,
      nameEn: 'Starlight Gelato',
      nameKo: '별빛 젤라토',
      descEn: "Starlight Town's specialty! Restores 60 HP",
      descKo: '별빛마을 특산품! 체력을 60 회복',
      cost: 160,
    },
  ];

  return (
    <div className="absolute inset-0 z-30 bg-black/75 flex items-center justify-center p-2.5 sm:p-4">
      <div className="gen5-panel w-full max-w-md max-h-full overflow-y-auto p-3 sm:p-4 text-[#F1F5F9]">
        <div className="flex items-center justify-between pb-3 border-b border-[#3C4A62] mb-3">
          <div>
            <h2 className="font-bold text-base">
              {lang === 'ko' ? '별빛마을 아이템 상점' : 'Starlight Item Shop'}
            </h2>
            <div className="font-pixel text-xs text-[#38BDF8] tabular-nums">
              {lang === 'ko' ? `소지금: ${coins}G` : `Gold: ${coins} G`}
            </div>
          </div>
          <button
            onClick={() => {
              retroAudio.playBlip();
              onClose();
            }}
            className="gen5-btn bg-[#B91C1C] text-white font-bold text-xs px-3 py-1.5 cursor-pointer"
          >
            {lang === 'ko' ? '나가기' : 'Close'}
          </button>
        </div>

        <div className="space-y-2">
          {catalog.map((item) => (
            <div
              key={item.key}
              className="bg-[#121720] border border-[#323E54] p-2.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={item.icon}
                  alt={lang === 'ko' ? item.nameKo : item.nameEn}
                  className="w-7 h-7 pixelated shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">
                    {lang === 'ko' ? item.nameKo : item.nameEn}{' '}
                    <span className="font-pixel text-[10px] text-[#94A3B8]">
                      ({lang === 'ko' ? `${inventory[item.key]}개` : `x${inventory[item.key]}`})
                    </span>
                  </div>
                  <div className="text-xs text-[#CBD5E1] truncate">
                    {lang === 'ko' ? item.descKo : item.descEn}
                  </div>
                </div>
              </div>
              <button
                disabled={coins < item.cost}
                onClick={() => {
                  retroAudio.playPickup();
                  onBuy(item.key, item.cost);
                }}
                className="gen5-btn bg-[#15803D] text-white font-pixel text-xs px-3 py-1.5 shrink-0 cursor-pointer disabled:opacity-40 tabular-nums"
              >
                {`${item.cost}G`}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
