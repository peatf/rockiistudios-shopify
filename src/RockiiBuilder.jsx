import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { defaultBeadLibrary, defaultCustomPricing, defaultProducts } from './config/defaults';

const BeadNode = ({ targetT, curveWidth, startY, data, isActive, onClick, onClear }) => {
  const t = useMotionValue(0);

  useEffect(() => {
    const controls = animate(t, targetT, {
      type: "spring",
      stiffness: 40,
      damping: 15,
      mass: 1.2,
    });
    return controls.stop;
  }, [targetT, t]);

  const getPointOnCurve = (v) => {
    const P0 = { x: 0, y: startY };
    const P1 = { x: curveWidth / 2, y: 320 };
    const P2 = { x: curveWidth, y: startY };
    const x = Math.pow(1 - v, 2) * P0.x + 2 * (1 - v) * v * P1.x + Math.pow(v, 2) * P2.x;
    const y = Math.pow(1 - v, 2) * P0.y + 2 * (1 - v) * v * P1.y + Math.pow(v, 2) * P2.y;
    return { x, y };
  };

  const x = useTransform(t, (v) => getPointOnCurve(v).x);
  const y = useTransform(t, (v) => getPointOnCurve(v).y);

  return (
    <motion.g
      style={{ x, y }}
      className="cursor-pointer group"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <image
        href={data.img}
        x="-35"
        y="-35"
        width="70"
        height="70"
        style={{ filter: 'drop-shadow(0px 10px 10px rgba(0,0,0,0.15))' }}
      />
      {isActive && (
        <g
          onClick={(e) => {
            e.stopPropagation();
            onClear(e);
          }}
        >
          <circle cx="20" cy="-20" r="10" fill="#2B2B2B" />
          <Trash2 size={10} strokeWidth={2} className="text-white" x="15" y="-25" />
        </g>
      )}
    </motion.g>
  );
};

const CustomBuilder = ({ beadLibrary, customPricing, productId, productVariants, onAddToCart }) => {
  const [beadCount, setBeadCount] = useState(5);
  const [selectedMetal, setSelectedMetal] = useState('silver');
  const [slots, setSlots] = useState(Array(5).fill(null));
  const [activeSlotIndex, setActiveSlotIndex] = useState(null);
  const [chainMetal, setChainMetal] = useState('silver');
  const [chainLengthType, setChainLengthType] = useState('standard');
  const [customLength, setCustomLength] = useState('20');

  const idCounter = useRef(0);
  const generateId = () => {
    idCounter.current += 1;
    return `bead-${idCounter.current}`;
  };

  const currentPrice = customPricing[beadCount] || 105;

  useEffect(() => {
    setSlots((prev) => {
      if (prev.length === beadCount) return prev;
      return beadCount > prev.length
        ? [...prev, ...Array(beadCount - prev.length).fill(null)]
        : prev.slice(0, beadCount);
    });
  }, [beadCount]);

  const handleAddBead = (beadTemplate) => {
    const newBead = { ...beadTemplate, uniqueId: generateId() };
    let targetIndex = activeSlotIndex;

    if (targetIndex === null) {
      targetIndex = slots.findIndex((s) => s === null);
      if (targetIndex === -1) targetIndex = slots.length - 1;
    }

    const newSlots = [...slots];
    newSlots[targetIndex] = newBead;
    setSlots(newSlots);

    const nextEmpty = newSlots.findIndex((s, i) => i > targetIndex && s === null);
    setActiveSlotIndex(nextEmpty !== -1 ? nextEmpty : null);
  };

  const handleClearSlot = (index) => {
    const newSlots = [...slots];
    newSlots[index] = null;
    setSlots(newSlots);
    setActiveSlotIndex(index);
  };

  const CANVAS_WIDTH = 800;
  const CANVAS_HEIGHT = 350;
  const CHAIN_START_Y = 60;

  const slotTs = useMemo(() => {
    const ts = [];
    const range = 0.6;
    const startT = 0.5 - range / 2;
    if (beadCount === 1) {
      ts.push(0.5);
    } else {
      const step = range / (beadCount - 1);
      for (let i = 0; i < beadCount; i++) {
        ts.push(startT + i * step);
      }
    }
    return ts;
  }, [beadCount]);

  const selectedProduct = defaultProducts.find((product) => product.id === productId) || defaultProducts[1];

  const buildPayload = () => {
    const lengthText = chainLengthType === 'standard' ? '18"' : `${customLength}"`;
    const metalText = chainMetal === 'silver' ? '925 Sterling Silver' : 'Gold Filled';
    const beads = slots.filter(Boolean);
    return {
      productId,
      productVariants,
      beadCount: beads.length,
      beads,
      beadCodes: beads.map((bead) => bead.code),
      chainLength: lengthText,
      chainMetal,
      chainLengthType,
      selectedMetal,
      price: currentPrice,
      selectedProduct,
      metadata: {
        description: `${metalText} Chain (${lengthText}) | ${beads.length} Beads`,
      },
    };
  };

  return (
    <div className="fixed inset-0 bg-[#F2F0E9] z-50 flex flex-col md:flex-row h-[100dvh]">
      <div className="flex-1 flex flex-col relative h-full overflow-hidden">
        <div className="absolute top-0 left-0 w-full p-4 z-20 flex justify-between items-start pointer-events-none">
          <div className="pointer-events-auto" />
          <div className="pointer-events-auto hidden md:block font-mono text-[10px] bg-[#F2F0E9]/80 backdrop-blur px-2 py-1 rounded border border-[#2B2B2B]/10 text-[#2B2B2B]/60">
            BUILD_ID: {slots.length}N-{selectedMetal.substring(0, 2).toUpperCase()}
          </div>
        </div>

        <div className="flex-1 bg-[#EBEAE4] relative flex items-center justify-center overflow-hidden shadow-[inset_0_-20px_40px_-20px_rgba(0,0,0,0.1)]">
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage: 'linear-gradient(#2B2B2B 1px, transparent 1px), linear-gradient(90deg, #2B2B2B 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />

          <div className="absolute top-8 left-8 flex flex-col gap-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#2B2B2B]/50">Precision</div>
            <div className="h-16 w-px bg-gradient-to-b from-[#2B2B2B]/50 to-transparent" />
          </div>

          <svg
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
            className="max-w-full drop-shadow-2xl"
          >
            <path
              d={`M0 ${CHAIN_START_Y} Q ${CANVAS_WIDTH / 2} 320 ${CANVAS_WIDTH} ${CHAIN_START_Y}`}
              stroke={chainMetal === 'gold' ? '#b8843e' : '#2B2B2B'}
              strokeWidth={3}
              fill="transparent"
              strokeLinecap="round"
            />

            {slotTs.map((t, i) => (
              <circle key={i} cx={(1 - t) * 0 + 2 * (1 - t) * t * (CANVAS_WIDTH / 2) + t * CANVAS_WIDTH} cy={(1 - t) * CHAIN_START_Y + 2 * (1 - t) * t * 320 + t * CHAIN_START_Y} r={4} fill="#2B2B2B" />
            ))}

            <g>
              {slots.map((bead, i) => (
                bead ? (
                  <BeadNode
                    key={bead.uniqueId}
                    targetT={slotTs[i]}
                    curveWidth={CANVAS_WIDTH}
                    startY={CHAIN_START_Y}
                    data={bead}
                    isActive={activeSlotIndex === i}
                    onClick={() => setActiveSlotIndex(i)}
                    onClear={() => handleClearSlot(i)}
                  />
                ) : (
                  <circle
                    key={`empty-${i}`}
                    cx={slotTs[i] * CANVAS_WIDTH}
                    cy={(1 - slotTs[i]) * CHAIN_START_Y + 2 * (1 - slotTs[i]) * slotTs[i] * 320 + slotTs[i] * CHAIN_START_Y}
                    r={10}
                    fill="white"
                    stroke="#2B2B2B"
                    strokeWidth={1}
                    opacity={0.2}
                    className="cursor-pointer"
                    onClick={() => setActiveSlotIndex(i)}
                  />
                )
              ))}
            </g>
          </svg>

          <div className="absolute bottom-8 right-8 flex gap-2">
            <button
              onClick={() => setBeadCount(Math.max(1, beadCount - 1))}
              className="w-10 h-10 flex items-center justify-center border border-[#2B2B2B] rounded-full bg-white shadow-sm"
            >
              <X size={14} />
            </button>
            <div className="w-20 h-10 flex items-center justify-center bg-white shadow-sm border border-[#2B2B2B] font-mono text-sm">
              {beadCount} beads
            </div>
            <button
              onClick={() => setBeadCount(Math.min(8, beadCount + 1))}
              className="w-10 h-10 flex items-center justify-center border border-[#2B2B2B] rounded-full bg-white shadow-sm"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="w-full md:w-[440px] bg-[#F8F7F2] border-l border-[#2B2B2B]/10 h-full flex flex-col">
        <div className="p-6 md:p-8 border-b border-[#2B2B2B]/10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">Composition</p>
              <h1 className="font-serif text-3xl italic text-[#2B2B2B]">Rockii Beads</h1>
              <p className="font-mono text-xs text-[#2B2B2B]/60 mt-2">Design your custom composition with up to 8 beads</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">Est. Total</p>
              <p className="font-serif text-2xl">${currentPrice.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto hide-scrollbar p-6 md:p-8 space-y-8">
          <div className="space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">Metal</span>
            <div className="grid grid-cols-2 gap-2">
              {(['silver', 'gold']).map((metal) => (
                <button
                  key={metal}
                  onClick={() => setSelectedMetal(metal)}
                  className={`px-3 py-3 font-mono text-[10px] uppercase border text-center transition-all ${selectedMetal === metal ? 'bg-[#2B2B2B] text-[#F2F0E9] border-[#2B2B2B]' : 'border-[#2B2B2B]/20 hover:border-[#2B2B2B]'}`}
                >
                  {metal}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">Beads</span>
              <span className="font-mono text-[10px] text-[#2B2B2B]/60">{beadLibrary[selectedMetal]?.length || 0} options</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {beadLibrary[selectedMetal]?.map((bead) => (
                <button
                  key={bead.id}
                  onClick={() => handleAddBead(bead)}
                  className="p-3 border border-[#2B2B2B]/15 hover:border-[#2B2B2B] transition-all bg-white shadow-sm text-left"
                >
                  <div className="aspect-square bg-[#F8F7F2] rounded-lg overflow-hidden border border-[#2B2B2B]/10 mb-2 flex items-center justify-center">
                    <img src={bead.img} alt={bead.name} className="w-16 h-16 object-contain" />
                  </div>
                  <p className="font-serif text-lg text-[#2B2B2B]">{bead.name}</p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">{bead.code}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">Slots</span>
            <ul className="space-y-2">
              {slots.map((bead, i) => (
                <li key={i} className={`flex items-center justify-between px-3 py-2 rounded border ${activeSlotIndex === i ? 'border-[#2B2B2B]' : 'border-[#2B2B2B]/20'}`}>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">Slot {i + 1}</span>
                    {bead ? (
                      <>
                        <img src={bead.img} alt={bead.name} className="w-8 h-8 object-contain" />
                        <span className="font-mono text-xs">{bead.code}</span>
                      </>
                    ) : (
                      <span className="font-mono text-xs text-[#2B2B2B]/40">Empty</span>
                    )}
                  </div>
                  {bead && (
                    <button onClick={() => handleClearSlot(i)} className="text-[#2B2B2B]/40 hover:text-red-500 transition-colors">
                      <X size={10} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-6 border-t border-[#2B2B2B]/10 space-y-6">
            <div className="space-y-3">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">Chain Material</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setChainMetal('silver')}
                  className={`px-3 py-3 font-mono text-[10px] uppercase border text-center transition-all ${chainMetal === 'silver' ? 'bg-[#2B2B2B] text-[#F2F0E9] border-[#2B2B2B]' : 'border-[#2B2B2B]/20 hover:border-[#2B2B2B]'}`}
                >
                  925 Silver
                </button>
                <button
                  onClick={() => setChainMetal('gold')}
                  className={`px-3 py-3 font-mono text-[10px] uppercase border text-center transition-all ${chainMetal === 'gold' ? 'bg-[#2B2B2B] text-[#F2F0E9] border-[#2B2B2B]' : 'border-[#2B2B2B]/20 hover:border-[#2B2B2B]'}`}
                >
                  Gold Filled
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#2B2B2B]/60">Chain Length</span>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => setChainLengthType('standard')}
                  className={`px-3 py-3 font-mono text-[10px] uppercase border text-left transition-all flex justify-between items-center ${chainLengthType === 'standard' ? 'border-[#2B2B2B] bg-[#F2F0E9]' : 'border-[#2B2B2B]/20'}`}
                >
                  <span>Standard (18")</span>
                  {chainLengthType === 'standard' && <div className="w-2 h-2 bg-[#2B2B2B] rounded-full" />}
                </button>
                <button
                  onClick={() => setChainLengthType('custom')}
                  className={`px-3 py-3 font-mono text-[10px] uppercase border text-left transition-all flex justify-between items-center ${chainLengthType === 'custom' ? 'border-[#2B2B2B] bg-[#F2F0E9]' : 'border-[#2B2B2B]/20'}`}
                >
                  <span>Custom Length</span>
                  {chainLengthType === 'custom' && <div className="w-2 h-2 bg-[#2B2B2B] rounded-full" />}
                </button>

                {chainLengthType === 'custom' && (
                  <div className="animate-in slide-in-from-top-2">
                    <div className="flex items-center border-b border-[#2B2B2B] pb-1">
                      <input
                        type="number"
                        value={customLength}
                        onChange={(e) => setCustomLength(e.target.value)}
                        className="w-full bg-transparent font-serif text-xl outline-none placeholder:text-[#2B2B2B]/20"
                        placeholder="20"
                      />
                      <span className="font-mono text-xs text-[#2B2B2B]/50">INCHES</span>
                    </div>
                    <p className="font-mono text-[9px] text-[#2B2B2B]/50 mt-2">Enter desired length in inches.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="font-mono text-[9px] text-[#2B2B2B]/50 leading-relaxed border-t border-[#2B2B2B]/10 pt-4">
              <p>Beads are 925 Sterling Silver base and 14k Gold plated. Water Resistant. Feel free to mix metals.</p>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8 bg-[#F2F0E9] border-t border-[#2B2B2B]/10">
          <div className="flex justify-between items-baseline mb-4">
            <span className="font-mono text-xs uppercase tracking-widest opacity-60">Est. Total</span>
            <span className="font-serif text-2xl">${currentPrice.toFixed(2)}</span>
          </div>
          <button
            onClick={() => onAddToCart(buildPayload())}
            disabled={!slots.some((s) => s)}
            className="w-full py-4 bg-[#2B2B2B] text-[#F2F0E9] hover:bg-[#3E3E3E] transition-all font-mono text-xs uppercase tracking-[0.2em] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm Design
          </button>
        </div>
      </div>
    </div>
  );
};

export default function RockiiBuilder({
  beadLibrary = defaultBeadLibrary,
  customPricing = defaultCustomPricing,
  productId = '002',
  productVariants = [],
  onAddToCart = () => {},
}) {
  return (
    <AnimatePresence>
      <CustomBuilder
        beadLibrary={beadLibrary}
        customPricing={customPricing}
        productId={productId}
        productVariants={productVariants}
        onAddToCart={onAddToCart}
      />
    </AnimatePresence>
  );
}
