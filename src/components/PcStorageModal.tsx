import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowLeftRight, Monitor } from 'lucide-react';
import { retroAudio } from '../game/audio';
import {
  countBoxMonsters,
  countTotalPcMonsters,
  findFirstEmptySlotInBox,
  MAX_PARTY_SIZE,
  PC_BOX_CAPACITY,
  PC_BOX_COUNT,
  PC_TOTAL_CAPACITY,
  PcBoxes,
} from '../game/pcStorage';
import { getHpStatus, isMonsterFainted, SPECIES, TYPE_COLORS } from '../game/pokedex';
import { Language, MonsterInstance } from '../game/types';
import { PixelSprite } from './PixelSprite';

interface PcStorageModalProps {
  lang: Language;
  party: MonsterInstance[];
  pcBoxes: PcBoxes;
  onUpdatePartyAndBoxes: (nextParty: MonsterInstance[], nextBoxes: PcBoxes) => void;
  onClose: () => void;
  inputBridgeRef?: React.MutableRefObject<
    ((action: 'up' | 'down' | 'left' | 'right' | 'confirm' | 'cancel') => void) | null
  >;
}

type PcMode = 'MENU' | 'DEPOSIT' | 'WITHDRAW' | 'ORGANIZE';

type SlotLocation =
  | { area: 'party'; index: number }
  | { area: 'box'; boxIndex: number; slotIndex: number };

const BOX_ACCENTS = [
  '#2DD4BF',
  '#38BDF8',
  '#818CF8',
  '#A78BFA',
  '#F472B6',
  '#FB923C',
  '#FACC15',
  '#4ADE80',
];

export const PcStorageModal: React.FC<PcStorageModalProps> = ({
  lang,
  party,
  pcBoxes,
  onUpdatePartyAndBoxes,
  onClose,
  inputBridgeRef,
}) => {
  const [mode, setMode] = useState<PcMode>('MENU');
  const [menuIdx, setMenuIdx] = useState<number>(0);
  const [boxIndex, setBoxIndex] = useState<number>(0);
  const [selectedLoc, setSelectedLoc] = useState<SlotLocation | null>(null);
  const [heldLoc, setHeldLoc] = useState<SlotLocation | null>(null);
  const [confirmRelease, setConfirmRelease] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setStatusMsg(msg);
  };

  const getMonsterAt = (loc: SlotLocation | null): MonsterInstance | null => {
    if (!loc) return null;
    if (loc.area === 'party') {
      return party[loc.index] || null;
    }
    return pcBoxes[loc.boxIndex]?.[loc.slotIndex] || null;
  };

  const selectedMonster = getMonsterAt(selectedLoc);
  const heldMonster = getMonsterAt(heldLoc);
  const currentBox = pcBoxes[boxIndex];
  const currentBoxCount = countBoxMonsters(currentBox);
  const totalStored = countTotalPcMonsters(pcBoxes);

  const canRemovePartyIndex = (pIdx: number): { ok: boolean; reason?: string } => {
    if (party.length <= 1) {
      return {
        ok: false,
        reason:
          lang === 'ko'
            ? '파티에는 최소 1마리의 포켓몬이 남아 있어야 합니다!'
            : 'You must keep at least 1 Pokémon in your party!',
      };
    }
    const target = party[pIdx];
    if (target && !isMonsterFainted(target)) {
      const otherHealthy = party.some((m, i) => i !== pIdx && !isMonsterFainted(m));
      if (!otherHealthy) {
        return {
          ok: false,
          reason:
            lang === 'ko'
              ? '전투 가능한 마지막 포켓몬은 맡길 수 없습니다!'
              : 'You cannot deposit your last conscious Pokémon!',
        };
      }
    }
    return { ok: true };
  };

  const handleSwitchBox = (delta: -1 | 1) => {
    retroAudio.playBlip();
    setBoxIndex((prev) => (prev + delta + PC_BOX_COUNT) % PC_BOX_COUNT);
    if (selectedLoc?.area === 'box') {
      setSelectedLoc(null);
      setConfirmRelease(false);
    }
  };

  const handleDepositFromParty = (partyIdx: number, targetSlot?: number) => {
    const mon = party[partyIdx];
    if (!mon) return;
    const guard = canRemovePartyIndex(partyIdx);
    if (!guard.ok) {
      retroAudio.playHit('weak');
      showNotice(guard.reason!);
      return;
    }

    const slotIdx =
      targetSlot !== undefined && currentBox[targetSlot] === null
        ? targetSlot
        : findFirstEmptySlotInBox(currentBox);

    if (slotIdx < 0) {
      retroAudio.playHit('weak');
      showNotice(
        lang === 'ko'
          ? `BOX ${boxIndex + 1}이(가) 가득 찼습니다! 다른 BOX로 이동해 주세요.`
          : `BOX ${boxIndex + 1} is full! Please switch to another BOX.`
      );
      return;
    }

    const nextParty = party.filter((_, i) => i !== partyIdx);
    const nextBoxes = pcBoxes.map((b, bIdx) =>
      bIdx === boxIndex ? b.map((s, sIdx) => (sIdx === slotIdx ? mon : s)) : b
    );

    retroAudio.playConfirmChime();
    onUpdatePartyAndBoxes(nextParty, nextBoxes);
    setSelectedLoc(null);
    setHeldLoc(null);
    setConfirmRelease(false);
    const sp = SPECIES[mon.speciesId];
    showNotice(
      lang === 'ko'
        ? `${sp.nameKo}을(를) BOX ${boxIndex + 1}에 맡겼습니다!`
        : `Deposited ${sp.nameEn} into BOX ${boxIndex + 1}!`
    );
  };

  const handleWithdrawFromBox = (bIdx: number, sIdx: number) => {
    const mon = pcBoxes[bIdx]?.[sIdx];
    if (!mon) return;
    if (party.length >= MAX_PARTY_SIZE) {
      retroAudio.playHit('weak');
      showNotice(
        lang === 'ko'
          ? '파티가 가득 차 있습니다! (최대 6마리) 먼저 포켓몬을 맡겨 주세요.'
          : 'Your party is full (max 6)! Deposit a Pokémon first.'
      );
      return;
    }

    const nextParty = [...party, mon];
    const nextBoxes = pcBoxes.map((b, bi) =>
      bi === bIdx ? b.map((s, si) => (si === sIdx ? null : s)) : b
    );

    retroAudio.playConfirmChime();
    onUpdatePartyAndBoxes(nextParty, nextBoxes);
    setSelectedLoc(null);
    setHeldLoc(null);
    setConfirmRelease(false);
    const sp = SPECIES[mon.speciesId];
    showNotice(
      lang === 'ko'
        ? `${sp.nameKo}을(를) 파티로 데려왔습니다!`
        : `Withdrew ${sp.nameEn} into your party!`
    );
  };

  const handleDropHeldAt = (target: SlotLocation) => {
    if (!heldLoc || !heldMonster) return;

    // Clicking the same spot cancels pick-up
    if (
      heldLoc.area === target.area &&
      ((heldLoc.area === 'party' && target.area === 'party' && heldLoc.index === target.index) ||
        (heldLoc.area === 'box' &&
          target.area === 'box' &&
          heldLoc.boxIndex === target.boxIndex &&
          heldLoc.slotIndex === target.slotIndex))
    ) {
      retroAudio.playBlip();
      setHeldLoc(null);
      return;
    }

    // 1. Party <-> Party swap/reorder
    if (heldLoc.area === 'party' && target.area === 'party') {
      if (target.index >= party.length) {
        // Move to end of party
        const nextParty = [...party];
        const [moved] = nextParty.splice(heldLoc.index, 1);
        nextParty.push(moved);
        retroAudio.playBlip();
        onUpdatePartyAndBoxes(nextParty, pcBoxes);
        setHeldLoc(null);
        setSelectedLoc(null);
        return;
      }
      const nextParty = [...party];
      const temp = nextParty[target.index];
      nextParty[target.index] = nextParty[heldLoc.index];
      nextParty[heldLoc.index] = temp;
      retroAudio.playBlip();
      onUpdatePartyAndBoxes(nextParty, pcBoxes);
      setHeldLoc(null);
      setSelectedLoc(null);
      showNotice(
        lang === 'ko' ? '파티 순서를 변경했습니다.' : 'Reordered your party.'
      );
      return;
    }

    // 2. Box <-> Box move or swap (even across different BOXes!)
    if (heldLoc.area === 'box' && target.area === 'box') {
      const targetMon = pcBoxes[target.boxIndex][target.slotIndex];
      const nextBoxes = pcBoxes.map((b, bi) => {
        if (bi !== heldLoc.boxIndex && bi !== target.boxIndex) return b;
        return b.map((s, si) => {
          if (bi === target.boxIndex && si === target.slotIndex) return heldMonster;
          if (bi === heldLoc.boxIndex && si === heldLoc.slotIndex) return targetMon;
          return s;
        });
      });
      retroAudio.playBlip();
      onUpdatePartyAndBoxes(party, nextBoxes);
      setHeldLoc(null);
      setSelectedLoc(null);
      const sp = SPECIES[heldMonster.speciesId];
      showNotice(
        lang === 'ko'
          ? `${sp.nameKo}을(를) BOX ${target.boxIndex + 1}로 이동했습니다.`
          : `Moved ${sp.nameEn} to BOX ${target.boxIndex + 1}.`
      );
      return;
    }

    // 3. Party -> Box (move to empty cell or swap with Box Pokémon)
    if (heldLoc.area === 'party' && target.area === 'box') {
      const boxTargetMon = pcBoxes[target.boxIndex][target.slotIndex];
      if (!boxTargetMon) {
        // Moving out of party into empty slot
        const guard = canRemovePartyIndex(heldLoc.index);
        if (!guard.ok) {
          retroAudio.playHit('weak');
          showNotice(guard.reason!);
          return;
        }
        const nextParty = party.filter((_, i) => i !== heldLoc.index);
        const nextBoxes = pcBoxes.map((b, bi) =>
          bi === target.boxIndex
            ? b.map((s, si) => (si === target.slotIndex ? heldMonster : s))
            : b
        );
        retroAudio.playConfirmChime();
        onUpdatePartyAndBoxes(nextParty, nextBoxes);
        setHeldLoc(null);
        setSelectedLoc(null);
        const sp = SPECIES[heldMonster.speciesId];
        showNotice(
          lang === 'ko'
            ? `${sp.nameKo}을(를) BOX ${target.boxIndex + 1}에 맡겼습니다!`
            : `Moved ${sp.nameEn} to BOX ${target.boxIndex + 1}!`
        );
      } else {
        // Swap party member with box member
        const partyAfterSwap = party.map((m, i) => (i === heldLoc.index ? boxTargetMon : m));
        const hasAnyHealthy = partyAfterSwap.some((m) => !isMonsterFainted(m));
        if (!hasAnyHealthy) {
          retroAudio.playHit('weak');
          showNotice(
            lang === 'ko'
              ? '교체 후 전투 가능한 포켓몬이 파티에 1마리 이상 있어야 합니다!'
              : 'Your party must keep at least 1 conscious Pokémon after swapping!'
          );
          return;
        }
        const nextBoxes = pcBoxes.map((b, bi) =>
          bi === target.boxIndex
            ? b.map((s, si) => (si === target.slotIndex ? heldMonster : s))
            : b
        );
        retroAudio.playConfirmChime();
        onUpdatePartyAndBoxes(partyAfterSwap, nextBoxes);
        setHeldLoc(null);
        setSelectedLoc(null);
        showNotice(
          lang === 'ko'
            ? '파티와 BOX의 포켓몬을 교체했습니다!'
            : 'Swapped party and BOX Pokémon!'
        );
      }
      return;
    }

    // 4. Box -> Party (withdraw to empty party slot or swap with existing party member)
    if (heldLoc.area === 'box' && target.area === 'party') {
      const partyTargetMon = party[target.index] || null;
      if (!partyTargetMon) {
        if (party.length >= MAX_PARTY_SIZE) {
          retroAudio.playHit('weak');
          showNotice(
            lang === 'ko'
              ? '파티가 가득 차 있습니다! (최대 6마리)'
              : 'Your party is full (max 6)!'
          );
          return;
        }
        const nextParty = [...party, heldMonster];
        const nextBoxes = pcBoxes.map((b, bi) =>
          bi === heldLoc.boxIndex
            ? b.map((s, si) => (si === heldLoc.slotIndex ? null : s))
            : b
        );
        retroAudio.playConfirmChime();
        onUpdatePartyAndBoxes(nextParty, nextBoxes);
        setHeldLoc(null);
        setSelectedLoc(null);
        const sp = SPECIES[heldMonster.speciesId];
        showNotice(
          lang === 'ko'
            ? `${sp.nameKo}을(를) 파티에 추가했습니다!`
            : `Added ${sp.nameEn} to your party!`
        );
      } else {
        const nextParty = party.map((m, i) => (i === target.index ? heldMonster : m));
        const hasAnyHealthy = nextParty.some((m) => !isMonsterFainted(m));
        if (!hasAnyHealthy) {
          retroAudio.playHit('weak');
          showNotice(
            lang === 'ko'
              ? '교체 후 전투 가능한 포켓몬이 파티에 1마리 이상 있어야 합니다!'
              : 'Your party must keep at least 1 conscious Pokémon!'
          );
          return;
        }
        const nextBoxes = pcBoxes.map((b, bi) =>
          bi === heldLoc.boxIndex
            ? b.map((s, si) => (si === heldLoc.slotIndex ? partyTargetMon : s))
            : b
        );
        retroAudio.playConfirmChime();
        onUpdatePartyAndBoxes(nextParty, nextBoxes);
        setHeldLoc(null);
        setSelectedLoc(null);
        showNotice(
          lang === 'ko'
            ? 'BOX와 파티의 포켓몬을 교체했습니다!'
            : 'Swapped BOX and party Pokémon!'
        );
      }
    }
  };

  const handleReleaseSelected = () => {
    if (!selectedLoc || !selectedMonster) return;
    if (selectedLoc.area === 'party') {
      const guard = canRemovePartyIndex(selectedLoc.index);
      if (!guard.ok) {
        retroAudio.playHit('weak');
        showNotice(guard.reason!);
        setConfirmRelease(false);
        return;
      }
      const nextParty = party.filter((_, i) => i !== selectedLoc.index);
      onUpdatePartyAndBoxes(nextParty, pcBoxes);
    } else {
      const nextBoxes = pcBoxes.map((b, bi) =>
        bi === selectedLoc.boxIndex
          ? b.map((s, si) => (si === selectedLoc.slotIndex ? null : s))
          : b
      );
      onUpdatePartyAndBoxes(party, nextBoxes);
    }
    const sp = SPECIES[selectedMonster.speciesId];
    retroAudio.playDoor();
    setSelectedLoc(null);
    setHeldLoc(null);
    setConfirmRelease(false);
    showNotice(
      lang === 'ko'
        ? `${sp.nameKo}을(를) 자연으로 놓아주었습니다. 잘 가, ${sp.nameKo}!`
        : `Released ${sp.nameEn} back into the wild. Farewell, ${sp.nameEn}!`
    );
  };

  const handleBoxSlotClick = (slotIndex: number) => {
    const loc: SlotLocation = { area: 'box', boxIndex, slotIndex };
    const mon = currentBox[slotIndex];
    setConfirmRelease(false);

    if (heldLoc) {
      handleDropHeldAt(loc);
      return;
    }

    if (mode === 'DEPOSIT') {
      // If a party Pokémon is selected and user clicks an empty box slot, deposit directly there!
      if (selectedLoc?.area === 'party' && !mon) {
        handleDepositFromParty(selectedLoc.index, slotIndex);
        return;
      }
      if (mon) {
        retroAudio.playBlip();
        setSelectedLoc(loc);
      }
      return;
    }

    if (mon) {
      retroAudio.playBlip();
      setSelectedLoc(loc);
    }
  };

  const handlePartySlotClick = (index: number) => {
    const loc: SlotLocation = { area: 'party', index };
    const mon = party[index] || null;
    setConfirmRelease(false);

    if (heldLoc) {
      handleDropHeldAt(loc);
      return;
    }

    if (mon) {
      retroAudio.playBlip();
      setSelectedLoc(loc);
    }
  };

  const enterMode = (nextMode: PcMode) => {
    retroAudio.playBlip();
    setMode(nextMode);
    setSelectedLoc(null);
    setHeldLoc(null);
    setConfirmRelease(false);
    setStatusMsg(null);
  };

  // Keyboard & virtual D-pad bridge
  const inputHandlerRef = useRef<
    (action: 'up' | 'down' | 'left' | 'right' | 'confirm' | 'cancel') => void
  >(() => {});

  inputHandlerRef.current = (action) => {
    if (mode === 'MENU') {
      if (action === 'up') {
        retroAudio.playBlip();
        setMenuIdx((prev) => (prev - 1 + 4) % 4);
      } else if (action === 'down') {
        retroAudio.playBlip();
        setMenuIdx((prev) => (prev + 1) % 4);
      } else if (action === 'confirm') {
        if (menuIdx === 0) enterMode('DEPOSIT');
        else if (menuIdx === 1) enterMode('WITHDRAW');
        else if (menuIdx === 2) enterMode('ORGANIZE');
        else {
          retroAudio.playBlip();
          onClose();
        }
      } else if (action === 'cancel') {
        retroAudio.playBlip();
        onClose();
      }
      return;
    }

    // Inside BOX workspace
    if (action === 'left') {
      handleSwitchBox(-1);
    } else if (action === 'right') {
      handleSwitchBox(1);
    } else if (action === 'cancel') {
      retroAudio.playBlip();
      if (confirmRelease) {
        setConfirmRelease(false);
      } else if (heldLoc) {
        setHeldLoc(null);
      } else if (selectedLoc) {
        setSelectedLoc(null);
      } else {
        enterMode('MENU');
      }
    }
  };

  useEffect(() => {
    if (inputBridgeRef) {
      inputBridgeRef.current = (action) => inputHandlerRef.current(action);
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'escape' || k === 'b') {
        e.preventDefault();
        inputHandlerRef.current('cancel');
      } else if (k === 'arrowup' || k === 'w') {
        e.preventDefault();
        inputHandlerRef.current('up');
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        inputHandlerRef.current('down');
      } else if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        inputHandlerRef.current('left');
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        inputHandlerRef.current('right');
      } else if (k === 'enter' || k === ' ') {
        e.preventDefault();
        inputHandlerRef.current('confirm');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (inputBridgeRef) inputBridgeRef.current = null;
    };
  }, [inputBridgeRef]);

  const menuOptions = [
    {
      id: 'DEPOSIT' as const,
      labelKo: '포켓몬 맡기기',
      labelEn: 'Deposit Pokémon',
      descKo: '파티의 포켓몬을 PC BOX에 보관합니다.',
      descEn: 'Store Pokémon from your party into a PC BOX.',
    },
    {
      id: 'WITHDRAW' as const,
      labelKo: '포켓몬 찾기',
      labelEn: 'Withdraw Pokémon',
      descKo: 'PC BOX에 보관된 포켓몬을 파티로 데려옵니다.',
      descEn: 'Move Pokémon from a PC BOX into your party.',
    },
    {
      id: 'ORGANIZE' as const,
      labelKo: '포켓몬 정리하기',
      labelEn: 'Organize Pokémon',
      descKo: '파티와 BOX 1~8 사이에서 자유롭게 이동·교체·정리합니다.',
      descEn: 'Freely move, swap, and organize Pokémon across party & BOX 1–8.',
    },
    {
      id: 'EXIT' as const,
      labelKo: '종료하기',
      labelEn: 'Log Off',
      descKo: '포켓몬 보관 시스템 접속을 종료합니다.',
      descEn: 'Disconnect from the Pokémon Storage System.',
    },
  ];

  // 1. PC MAIN MENU VIEW
  if (mode === 'MENU') {
    return (
      <div className="absolute inset-0 z-30 bg-[#060A12]/82 flex items-center justify-center p-3 sm:p-5">
        <div className="gen5-panel border-[#2DD4BF] w-full max-w-md p-4 sm:p-6 text-[#F1F5F9]">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#324158] mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-[#0F292E] border-2 border-[#2DD4BF] flex items-center justify-center text-[#2DD4BF]">
                <Monitor className="w-5 h-5" />
              </div>
              <div>
                <div className="font-pixel text-[10px] text-[#2DD4BF] tracking-wider">
                  {lang === 'ko' ? '포켓몬 보관 시스템' : 'POKÉMON STORAGE SYSTEM'}
                </div>
                <h2 className="font-bold text-base sm:text-lg text-white leading-tight">
                  {lang === 'ko' ? '포켓몬 센터 PC' : 'Pokémon Center PC'}
                </h2>
              </div>
            </div>
            <div className="text-right font-pixel text-[10px] text-[#38BDF8] tabular-nums">
              <div>
                {lang === 'ko' ? `파티 ${party.length}/${MAX_PARTY_SIZE}` : `Party ${party.length}/${MAX_PARTY_SIZE}`}
              </div>
              <div className="text-[#94A3B8]">
                PC {totalStored}/{PC_TOTAL_CAPACITY}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {menuOptions.map((opt, idx) => {
              const active = menuIdx === idx;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onMouseEnter={() => setMenuIdx(idx)}
                  onClick={() => {
                    if (opt.id === 'EXIT') {
                      retroAudio.playBlip();
                      onClose();
                    } else {
                      enterMode(opt.id);
                    }
                  }}
                  className={`w-full text-left px-3.5 py-2.5 border-2 cursor-pointer transition-all flex items-center justify-between gap-2 ${
                    active
                      ? opt.id === 'EXIT'
                        ? 'bg-[#3F1D2B] border-[#F87171] text-white'
                        : 'bg-[#123338] border-[#2DD4BF] text-white'
                      : 'bg-[#111722] border-[#2C374B] text-[#CBD5E1] hover:border-[#495974]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm sm:text-base flex items-center gap-2">
                      <span className="font-pixel text-xs text-[#2DD4BF] w-3">
                        {active ? '▶' : ''}
                      </span>
                      <span>{lang === 'ko' ? opt.labelKo : opt.labelEn}</span>
                    </div>
                    <div className="text-[11px] text-[#94A3B8] pl-5 truncate">
                      {lang === 'ko' ? opt.descKo : opt.descEn}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 2. PC BOX STORAGE WORKSPACE (BOX 1..8, 6x5 GRID + PARTY TRAY + INSPECTOR)
  const accentColor = BOX_ACCENTS[boxIndex % BOX_ACCENTS.length];
  const modeTitle =
    mode === 'DEPOSIT'
      ? lang === 'ko'
        ? '포켓몬 맡기기'
        : 'Deposit Pokémon'
      : mode === 'WITHDRAW'
      ? lang === 'ko'
        ? '포켓몬 찾기'
        : 'Withdraw Pokémon'
      : lang === 'ko'
      ? '포켓몬 정리하기'
      : 'Organize Pokémon';

  return (
    <div className="absolute inset-0 z-30 bg-[#060A12]/90 flex items-center justify-center p-1.5 sm:p-3">
      <div className="gen5-panel border-[#2DD4BF] w-full max-w-4xl h-full max-h-[580px] flex flex-col overflow-hidden text-[#F1F5F9]">
        {/* Top PC Header */}
        <div className="px-3 py-2 bg-[#0D1420] border-b border-[#324158] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="px-2 py-0.5 text-[11px] font-bold text-[#090C11] shrink-0"
              style={{ backgroundColor: accentColor }}
            >
              {modeTitle}
            </span>
            <span className="font-pixel text-[10px] sm:text-xs text-[#94A3B8] tabular-nums truncate">
              {lang === 'ko'
                ? `파티 ${party.length}/${MAX_PARTY_SIZE} · 전체 PC ${totalStored}/${PC_TOTAL_CAPACITY}`
                : `Party ${party.length}/${MAX_PARTY_SIZE} · PC ${totalStored}/${PC_TOTAL_CAPACITY}`}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => enterMode('MENU')}
              className="gen5-btn bg-[#1E293B] text-[#CBD5E1] text-xs font-bold px-2.5 py-1 cursor-pointer"
            >
              {lang === 'ko' ? '← PC 메뉴' : '← Menu'}
            </button>
            <button
              type="button"
              onClick={() => {
                retroAudio.playBlip();
                onClose();
              }}
              className="gen5-btn bg-[#B91C1C] text-white text-xs font-bold px-2.5 py-1 cursor-pointer"
            >
              {lang === 'ko' ? '종료하기' : 'Exit'}
            </button>
          </div>
        </div>

        {/* Held Pokémon Floating Banner (Organize Mode) */}
        {heldLoc && heldMonster && (
          <div className="px-3 py-1.5 bg-[#0F2F33] border-b border-[#2DD4BF] flex items-center justify-between gap-2 text-xs shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <ArrowLeftRight className="w-4 h-4 text-[#2DD4BF] shrink-0" />
              <PixelSprite speciesId={heldMonster.speciesId} size={24} animate={true} />
              <span className="font-bold text-[#CCFBF1] truncate">
                {lang === 'ko'
                  ? `이동 중: ${SPECIES[heldMonster.speciesId].nameKo} (Lv.${heldMonster.level}) — 이동할 빈 칸이나 교체할 포켓몬을 클릭하세요`
                  : `Moving: ${SPECIES[heldMonster.speciesId].nameEn} (Lv.${heldMonster.level}) — Click any slot to drop or swap`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                retroAudio.playBlip();
                setHeldLoc(null);
              }}
              className="gen5-btn bg-[#1E293B] text-[#F8FAFC] text-[11px] px-2 py-0.5 cursor-pointer shrink-0"
            >
              {lang === 'ko' ? '취소' : 'Cancel'}
            </button>
          </div>
        )}

        {/* Status / Feedback Strip */}
        {statusMsg && (
          <div className="px-3 py-1 bg-[#142032] border-b border-[#2D3B52] text-xs font-bold text-[#38BDF8] flex items-center justify-between shrink-0">
            <span className="truncate">{statusMsg}</span>
            <button
              type="button"
              onClick={() => setStatusMsg(null)}
              className="text-[10px] text-[#94A3B8] hover:text-white ml-2 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Main Workspace: Left/Top = BOX 1..8 Grid (6x5), Right/Bottom = Party (6 slots) */}
        <div className="flex-1 min-h-0 overflow-y-auto p-2 sm:p-3 grid grid-cols-1 lg:grid-cols-12 gap-2.5">
          {/* BOX Panel (8 columns on lg) */}
          <div className="lg:col-span-8 flex flex-col min-w-0">
            {/* Box Switcher Header */}
            <div
              className="flex items-center justify-between gap-2 px-2 py-1.5 bg-[#111927] border-2 mb-1.5"
              style={{ borderColor: accentColor }}
            >
              <button
                type="button"
                onClick={() => handleSwitchBox(-1)}
                aria-label={lang === 'ko' ? '이전 BOX' : 'Previous BOX'}
                className="gen5-btn bg-[#1E293B] text-white p-1.5 cursor-pointer hover:border-[#2DD4BF]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex flex-col items-center min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="font-pixel text-xs sm:text-sm font-bold tracking-wider"
                    style={{ color: accentColor }}
                  >
                    BOX {boxIndex + 1}
                  </span>
                  <span className="font-pixel text-[10px] text-[#CBD5E1] tabular-nums">
                    ({currentBoxCount}/{PC_BOX_CAPACITY})
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  {pcBoxes.map((b, idx) => {
                    const hasAny = countBoxMonsters(b) > 0;
                    const active = idx === boxIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          retroAudio.playBlip();
                          setBoxIndex(idx);
                          if (selectedLoc?.area === 'box') {
                            setSelectedLoc(null);
                            setConfirmRelease(false);
                          }
                        }}
                        className={`w-5 h-4 text-[9px] font-pixel cursor-pointer border transition-colors ${
                          active
                            ? 'bg-[#2DD4BF] text-[#090C11] border-white font-bold'
                            : hasAny
                            ? 'bg-[#1E3A5F] text-[#BAE6FD] border-[#38BDF8]/60 hover:border-white'
                            : 'bg-[#0D131E] text-[#64748B] border-[#2C374B] hover:border-[#64748B]'
                        }`}
                        title={`BOX ${idx + 1} (${countBoxMonsters(b)}/${PC_BOX_CAPACITY})`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSwitchBox(1)}
                aria-label={lang === 'ko' ? '다음 BOX' : 'Next BOX'}
                className="gen5-btn bg-[#1E293B] text-white p-1.5 cursor-pointer hover:border-[#2DD4BF]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* 6 x 5 Grid (30 Slots) */}
            <div className="grid grid-cols-6 gap-1 sm:gap-1.5 bg-[#0A0F18] border border-[#2C374B] p-1.5">
              {currentBox.map((mon, sIdx) => {
                const isSelected =
                  selectedLoc?.area === 'box' &&
                  selectedLoc.boxIndex === boxIndex &&
                  selectedLoc.slotIndex === sIdx;
                const isHeld =
                  heldLoc?.area === 'box' &&
                  heldLoc.boxIndex === boxIndex &&
                  heldLoc.slotIndex === sIdx;
                const sp = mon ? SPECIES[mon.speciesId] : null;
                const fainted = mon ? isMonsterFainted(mon) : false;

                return (
                  <button
                    key={sIdx}
                    type="button"
                    onClick={() => handleBoxSlotClick(sIdx)}
                    className={`relative min-h-[54px] sm:min-h-[62px] p-1 border flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                      isHeld
                        ? 'bg-[#134E4A] border-[#FACC15] ring-2 ring-[#FACC15]'
                        : isSelected
                        ? 'bg-[#1B2B42] border-[#2DD4BF] ring-1 ring-[#2DD4BF]'
                        : mon
                        ? 'bg-[#131C2B] border-[#324158] hover:border-[#38BDF8] hover:bg-[#192538]'
                        : heldLoc || (mode === 'DEPOSIT' && selectedLoc?.area === 'party')
                        ? 'bg-[#0E1622] border-dashed border-[#38BDF8]/50 hover:border-[#2DD4BF] hover:bg-[#132233]'
                        : 'bg-[#0C111A] border-[#1F2937]'
                    }`}
                  >
                    {mon && sp ? (
                      <>
                        <div className={fainted ? 'opacity-55 grayscale-[40%]' : ''}>
                          <PixelSprite speciesId={mon.speciesId} size={30} animate={isSelected || isHeld} />
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold text-white leading-tight truncate w-full">
                          {lang === 'ko' ? sp.nameKo : sp.nameEn}
                        </span>
                        <span className="font-pixel text-[8px] text-[#38BDF8] leading-none tabular-nums">
                          Lv.{mon.level}
                        </span>
                        {fainted && (
                          <span className="absolute top-0.5 right-0.5 text-[7px] font-pixel bg-[#7F1D1D] text-[#FECACA] px-0.5">
                            {lang === 'ko' ? '기절' : 'FNT'}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-[9px] text-[#334155] font-pixel">·</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Party (6 Slots) + Selected Pokémon Detail / Actions */}
          <div className="lg:col-span-4 flex flex-col gap-2 min-w-0">
            <div className="bg-[#0D1420] border border-[#324158] p-2">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-[#2DD4BF]">
                  {lang === 'ko' ? '현재 파티 (최대 6마리)' : 'Current Party (Max 6)'}
                </span>
                <span className="font-pixel text-[10px] text-[#CBD5E1] tabular-nums">
                  {party.length}/{MAX_PARTY_SIZE}
                </span>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
                {Array.from({ length: MAX_PARTY_SIZE }, (_, pIdx) => {
                  const mon = party[pIdx] || null;
                  const sp = mon ? SPECIES[mon.speciesId] : null;
                  const fainted = mon ? isMonsterFainted(mon) : false;
                  const isSelected = selectedLoc?.area === 'party' && selectedLoc.index === pIdx;
                  const isHeld = heldLoc?.area === 'party' && heldLoc.index === pIdx;
                  const hpPct = mon ? Math.max(0, Math.round((mon.hp / mon.maxHp) * 100)) : 0;

                  return (
                    <button
                      key={pIdx}
                      type="button"
                      onClick={() => handlePartySlotClick(pIdx)}
                      className={`w-full px-2 py-1.5 border flex items-center gap-2 text-left cursor-pointer transition-all ${
                        isHeld
                          ? 'bg-[#134E4A] border-[#FACC15] ring-2 ring-[#FACC15]'
                          : isSelected
                          ? 'bg-[#1B2B42] border-[#2DD4BF]'
                          : mon
                          ? mode === 'DEPOSIT'
                            ? 'bg-[#131E2E] border-[#38BDF8]/65 hover:border-[#2DD4BF]'
                            : 'bg-[#121926] border-[#2C374B] hover:border-[#38BDF8]'
                          : heldLoc
                          ? 'bg-[#0E1622] border-dashed border-[#38BDF8]/60 hover:border-[#2DD4BF]'
                          : 'bg-[#0B1018] border-[#1E2736] opacity-70'
                      }`}
                    >
                      {mon && sp ? (
                        <>
                          <PixelSprite speciesId={mon.speciesId} size={28} animate={false} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1 text-xs font-bold">
                              <span className="text-white truncate">
                                {lang === 'ko' ? sp.nameKo : sp.nameEn}
                              </span>
                              <span className="font-pixel text-[9px] text-[#38BDF8] tabular-nums shrink-0">
                                Lv.{mon.level}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <div className="flex-1 h-1.5 bg-[#090C11] border border-[#323E54]">
                                <div
                                  className={`h-full ${
                                    fainted
                                      ? 'bg-[#EF4444]'
                                      : hpPct > 50
                                      ? 'bg-[#22C55E]'
                                      : hpPct > 22
                                      ? 'bg-[#F59E0B]'
                                      : 'bg-[#EF4444]'
                                  }`}
                                  style={{ width: `${hpPct}%` }}
                                />
                              </div>
                              <span className="font-pixel text-[8px] text-[#94A3B8] tabular-nums">
                                {mon.hp}/{mon.maxHp}
                              </span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="w-full py-1 text-center text-[10px] font-pixel text-[#475569]">
                          {lang === 'ko' ? `슬롯 ${pIdx + 1} · 비어 있음` : `Slot ${pIdx + 1} · Empty`}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Pokémon Info & Action Card */}
            <div className="bg-[#0D1420] border border-[#324158] p-2.5 flex-1 flex flex-col justify-between">
              {selectedLoc && selectedMonster ? (
                (() => {
                  const sp = SPECIES[selectedMonster.speciesId];
                  const tInfo = TYPE_COLORS[sp.type];
                  const hpSt = getHpStatus(
                    selectedMonster.hp,
                    selectedMonster.maxHp,
                    lang,
                    selectedMonster.status
                  );
                  return (
                    <div>
                      <div className="flex items-center gap-2.5 mb-2">
                        <div className="w-12 h-12 bg-[#131C2B] border border-[#324158] flex items-center justify-center shrink-0">
                          <PixelSprite speciesId={selectedMonster.speciesId} size={42} animate={true} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold text-sm text-white truncate">
                              {lang === 'ko' ? sp.nameKo : sp.nameEn}
                            </span>
                            <span className="font-pixel text-[10px] text-[#38BDF8] tabular-nums">
                              Lv.{selectedMonster.level}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                            <span
                              className="font-pixel text-[9px] px-1.5 py-0.5"
                              style={{ backgroundColor: tInfo.bg, color: tInfo.text }}
                            >
                              {lang === 'ko' ? tInfo.labelKo : tInfo.labelEn}
                            </span>
                            <span
                              className="font-pixel text-[9px] px-1.5 py-0.5"
                              style={{ backgroundColor: hpSt.badgeBg, color: hpSt.badgeText }}
                            >
                              {hpSt.label}
                            </span>
                          </div>
                          <div className="font-pixel text-[9px] text-[#94A3B8] mt-1 tabular-nums">
                            HP {selectedMonster.hp}/{selectedMonster.maxHp} · ATK {selectedMonster.atk} · DEF{' '}
                            {selectedMonster.def} · SPD {selectedMonster.spd}
                          </div>
                        </div>
                      </div>

                      {confirmRelease ? (
                        <div className="bg-[#2A1219] border border-[#F87171] p-2 text-center">
                          <p className="text-xs font-bold text-[#FECACA] mb-2">
                            {lang === 'ko'
                              ? `정말로 ${sp.nameKo}을(를) 놓아주시겠습니까?`
                              : `Really release ${sp.nameEn}?`}
                          </p>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={handleReleaseSelected}
                              className="gen5-btn bg-[#B91C1C] text-white text-xs font-bold py-1 cursor-pointer"
                            >
                              {lang === 'ko' ? '예 (놓아주기)' : 'Yes'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                retroAudio.playBlip();
                                setConfirmRelease(false);
                              }}
                              className="gen5-btn bg-[#1E293B] text-[#CBD5E1] text-xs font-bold py-1 cursor-pointer"
                            >
                              {lang === 'ko' ? '아니요' : 'No'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-1.5">
                          {mode === 'DEPOSIT' && selectedLoc.area === 'party' && (
                            <button
                              type="button"
                              onClick={() => handleDepositFromParty(selectedLoc.index)}
                              className="col-span-2 gen5-btn bg-[#0F766E] border-[#2DD4BF] text-white text-xs font-bold py-1.5 cursor-pointer"
                            >
                              {lang === 'ko'
                                ? `BOX ${boxIndex + 1}에 맡기기`
                                : `Deposit to BOX ${boxIndex + 1}`}
                            </button>
                          )}

                          {mode === 'WITHDRAW' && selectedLoc.area === 'box' && (
                            <button
                              type="button"
                              onClick={() =>
                                handleWithdrawFromBox(selectedLoc.boxIndex, selectedLoc.slotIndex)
                              }
                              className="col-span-2 gen5-btn bg-[#0284C7] border-[#38BDF8] text-white text-xs font-bold py-1.5 cursor-pointer"
                            >
                              {lang === 'ko' ? '파티로 데려오기' : 'Withdraw to Party'}
                            </button>
                          )}

                          {mode === 'ORGANIZE' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  retroAudio.playBlip();
                                  setHeldLoc(selectedLoc);
                                  setSelectedLoc(null);
                                }}
                                className="gen5-btn bg-[#0F766E] border-[#2DD4BF] text-white text-xs font-bold py-1.5 cursor-pointer"
                              >
                                {lang === 'ko' ? '이동 / 교체' : 'Move / Swap'}
                              </button>
                              {selectedLoc.area === 'party' ? (
                                <button
                                  type="button"
                                  onClick={() => handleDepositFromParty(selectedLoc.index)}
                                  className="gen5-btn bg-[#1D4ED8] text-white text-xs font-bold py-1.5 cursor-pointer"
                                >
                                  {lang === 'ko' ? `BOX ${boxIndex + 1}로` : `To BOX ${boxIndex + 1}`}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleWithdrawFromBox(
                                      selectedLoc.boxIndex,
                                      selectedLoc.slotIndex
                                    )
                                  }
                                  className="gen5-btn bg-[#1D4ED8] text-white text-xs font-bold py-1.5 cursor-pointer"
                                >
                                  {lang === 'ko' ? '파티로' : 'To Party'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  retroAudio.playBlip();
                                  setConfirmRelease(true);
                                }}
                                className="gen5-btn bg-[#451A22] border-[#991B1B] text-[#FECACA] text-xs font-bold py-1 cursor-pointer"
                              >
                                {lang === 'ko' ? '놓아주기' : 'Release'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  retroAudio.playBlip();
                                  setSelectedLoc(null);
                                }}
                                className="gen5-btn bg-[#1E293B] text-[#CBD5E1] text-xs font-bold py-1 cursor-pointer"
                              >
                                {lang === 'ko' ? '취소' : 'Cancel'}
                              </button>
                            </>
                          )}

                          {mode !== 'ORGANIZE' && (
                            <button
                              type="button"
                              onClick={() => {
                                retroAudio.playBlip();
                                setSelectedLoc(null);
                              }}
                              className="col-span-2 gen5-btn bg-[#1E293B] text-[#CBD5E1] text-xs font-bold py-1 cursor-pointer"
                            >
                              {lang === 'ko' ? '선택 취소' : 'Cancel'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <div className="text-xs text-[#94A3B8] leading-relaxed text-center my-auto py-2">
                  {mode === 'DEPOSIT'
                    ? lang === 'ko'
                      ? '오른쪽 파티에서 맡길 포켓몬을 선택해 주세요.'
                      : 'Select a Pokémon from your party to deposit.'
                    : mode === 'WITHDRAW'
                    ? lang === 'ko'
                      ? `BOX ${boxIndex + 1}에서 파티로 데려올 포켓몬을 선택해 주세요.`
                      : `Select a Pokémon in BOX ${boxIndex + 1} to withdraw.`
                    : lang === 'ko'
                    ? 'BOX나 파티의 포켓몬을 선택해 이동·교체·정리할 수 있습니다.'
                    : 'Select any Pokémon in a BOX or your party to move, swap, or organize.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
