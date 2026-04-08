import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera } from 'lucide-react';
import { getWeekKey, getStoreName, getCouponTypeInfo, randomCode } from '../lib/utils';
import { STORES, MY_COUPONS, MOCK_STOCK } from '../constants';
import { Coupon } from '../types';
import { Tag, FieldLabel, FieldSelect } from './UI';
import { cn } from '../lib/utils';

function Confetti({ show }: { show: boolean }) {
  if (!show) return null;
  const particles = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 1,
    dur: 2 + Math.random() * 2,
    color: ['#1a9e5c', '#e07b00', '#6c40cc', '#d43a3a', '#ffd700'][i % 5],
    size: 6 + Math.random() * 6,
  }));

  return (
    <div className="pointer-events-none fixed inset-0 z-[999] overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="animate-confetti-fall absolute top-[-10px]"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            borderRadius: p.size > 9 ? '50%' : '2px',
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
          }}
        />
      ))}
    </div>
  );
}

function LuckyBox({ isDrawing, resultType }: { isDrawing: boolean; resultType: string | null }) {
  return (
    <div className="relative mx-auto mb-8 h-[240px] w-[240px]">
      {/* Stars background */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={isDrawing ? { opacity: [0, 1, 0], scale: [0, 1.2, 0.8], y: [-20, -100], x: (i % 2 === 0 ? 40 : -40) } : { opacity: 0 }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
            className="absolute top-1/2 left-1/2 text-2xl text-yellow-400"
          >
            ⭐
          </motion.div>
        ))}
      </div>

      {/* The Box */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          animate={isDrawing ? { rotate: [-2, 2, -2], scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 0.2, repeat: Infinity }}
          className="relative h-48 w-48 rounded-xl bg-linear-to-br from-red-500 to-red-600 shadow-xl"
        >
          {/* Ribbon */}
          <div className="absolute top-0 left-1/2 h-full w-8 -translate-x-1/2 bg-orange-400/80" />
          <div className="absolute top-1/2 left-0 h-8 w-full -translate-y-1/2 bg-orange-400/80" />
          
          {/* Hole */}
          <div className="absolute top-1/2 left-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-900/40 shadow-inner" />
          
          {/* Text */}
          <div className="absolute right-2 bottom-6 rotate-[-15deg] rounded bg-yellow-400 px-2 py-1 text-xl font-black text-red-600 shadow-sm">
            抽獎
          </div>
        </motion.div>
      </div>

      {/* The Hand */}
      <AnimatePresence>
        {isDrawing && (
          <motion.div
            initial={{ y: -150, x: 0 }}
            animate={{ y: [-150, -20, -150] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute top-0 left-1/2 z-10 -translate-x-1/2"
          >
            <div className="h-32 w-12 rounded-full bg-orange-200 shadow-md">
              <div className="absolute bottom-0 h-12 w-12 rounded-full bg-orange-200" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating items */}
      {!isDrawing && !resultType && (
        <div className="absolute -bottom-4 left-0 flex w-full justify-around opacity-60">
          <div className="text-2xl">💰</div>
          <div className="text-2xl">🟡</div>
          <div className="text-2xl">🔵</div>
          <div className="text-2xl">🪙</div>
        </div>
      )}
    </div>
  );
}

function StampCard({ stamps, required, reward }: { stamps: number; required: number; reward: string }) {
  return (
    <div className="mb-6 rounded-2xl bg-linear-to-br from-brand-green/5 to-brand-green/10 p-5 border border-brand-green/10">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-[14px] font-bold text-brand-green-dark">集點卡進度</div>
        <div className="text-[12px] font-medium text-gray-500">集滿 {required} 點：{reward === 'extra_draw' ? '額外抽獎一次' : '贈送優惠券'}</div>
      </div>
      <div className="grid grid-cols-5 gap-3">
        {[...Array(required)].map((_, i) => (
          <div
            key={i}
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all",
              i < stamps 
                ? "border-brand-green bg-brand-green text-white shadow-md shadow-brand-green/20" 
                : "border-dashed border-gray-200 bg-white text-gray-200"
            )}
          >
            {i < stamps ? '✨' : i + 1}
          </div>
        ))}
      </div>
      <div className="mt-4 text-center text-[12px] text-brand-green font-medium">
        目前已集 {stamps} / {required} 點
      </div>
    </div>
  );
}

export function UserPage({ showToast }: { showToast: (msg: string, type?: 'success' | 'error') => void }) {
  const [activeTab, setActiveTab] = useState<'lottery' | 'coupons'>('lottery');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [result, setResult] = useState<Coupon | null>(null);
  const [coupons, setCoupons] = useState<Coupon[]>(MY_COUPONS);
  const [showConfetti, setShowConfetti] = useState(false);
  const [selectedStoreId, setSelectedStoreId] = useState('STORE-001');
  const weekKey = getWeekKey();

  const selectedStore = useMemo(() => STORES.find(s => s.storeId === selectedStoreId), [selectedStoreId]);
  const storeStock = useMemo(() => MOCK_STOCK[selectedStoreId] || [], [selectedStoreId]);
  
  // Mock user stamps
  const [userStamps, setUserStamps] = useState<number>(5);

  const handleDraw = () => {
    if (hasDrawn || drawing) return;
    setDrawing(true);
    setResult(null);
    
    // Lucky box animation time
    setTimeout(() => {
      const types = ['100', '50', '20'];
      const weights = [0.1, 0.3, 0.6];
      const rand = Math.random();
      let cumulative = 0;
      let chosenType = '20';
      for (let i = 0; i < types.length; i++) {
        cumulative += weights[i];
        if (rand < cumulative) {
          chosenType = types[i];
          break;
        }
      }
      const code = randomCode();
      const newCoupon: Coupon = {
        code,
        type: chosenType,
        storeId: selectedStoreId,
        holder: '陳小明',
        method: 'draw',
        status: 'assigned',
        obtainedAt: new Date().toISOString().slice(0, 10),
        usedAt: null,
      };
      setResult(newCoupon);
      setCoupons((prev) => [newCoupon, ...prev]);
      setHasDrawn(true);
      setDrawing(false);
      setShowConfetti(true);
      
      // Add a stamp
      setUserStamps(prev => Math.min(prev + 1, selectedStore?.stampsRequired || 10));
      
      setTimeout(() => setShowConfetti(false), 4000);
    }, 3000);
  };

  return (
    <div className="flex min-h-[calc(100vh-56px)] items-start justify-center bg-linear-to-br from-brand-green-light via-gray-50 to-gray-50 p-4 pt-8 md:p-8">
      <Confetti show={showConfetti} />
      <div className="animate-slide-up w-full max-w-[420px] overflow-hidden rounded-[24px] bg-white shadow-2xl">
        {/* Header */}
        <div className="relative overflow-hidden bg-linear-to-br from-brand-green to-brand-green-dark p-7 pb-6 text-white">
          <div className="absolute top-[-20px] right-[-20px] h-[120px] w-[120px] rounded-full bg-white/10" />
          <div className="absolute bottom-[-30px] left-[-30px] h-[80px] w-[80px] rounded-full bg-white/5" />
          <div className="mb-3 flex h-[52px] w-[52px] items-center justify-center rounded-full border-2 border-white/40 bg-white/25 text-2xl">
            🧑
          </div>
          <div className="mb-0.5 text-[13px] opacity-85">你好，歡迎回來</div>
          <div className="text-xl font-bold">陳小明</div>
          <span className="mt-2 inline-block rounded-full border border-white/30 bg-white/20 px-3 py-0.5 text-[12px]">
            ✦ {selectedStore?.storeName} 會員
          </span>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setActiveTab('lottery')}
            className={cn(
              "flex-1 py-4 text-sm font-bold transition-all",
              activeTab === 'lottery' ? "text-brand-green border-b-2 border-brand-green" : "text-gray-400"
            )}
          >
            幸運抽獎
          </button>
          <button
            onClick={() => setActiveTab('coupons')}
            className={cn(
              "flex-1 py-4 text-sm font-bold transition-all",
              activeTab === 'coupons' ? "text-brand-green border-b-2 border-brand-green" : "text-gray-400"
            )}
          >
            我的優惠碼 ({coupons.length})
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {activeTab === 'lottery' ? (
            <div className="animate-fade-in">
              {/* Store selector */}
              <div className="mb-4">
                <FieldLabel>選擇參加抽獎的店家</FieldLabel>
                <FieldSelect
                  value={selectedStoreId}
                  onChange={(v) => {
                    setSelectedStoreId(v);
                    setResult(null);
                    setHasDrawn(false);
                  }}
                >
                  {STORES.map((s) => (
                    <option key={s.storeId} value={s.storeId}>
                      {s.storeName}
                    </option>
                  ))}
                </FieldSelect>
              </div>

              {/* Week status */}
              <div
                className={cn(
                  'mb-5 flex items-center gap-2.5 rounded-xl p-3.5 transition-colors',
                  hasDrawn ? 'bg-brand-red-light' : 'bg-brand-green-light'
                )}
              >
                <div className={cn('h-2 w-2 flex-shrink-0 rounded-full', hasDrawn ? 'bg-brand-red' : 'bg-brand-green')} />
                <span className={cn('text-[13px]', hasDrawn ? 'text-brand-red' : 'text-brand-green-dark')}>
                  {hasDrawn ? `本週已完成抽獎（${weekKey}）` : `本週尚未抽獎（${weekKey}）`}
                </span>
              </div>

              {/* Lucky Box Visualization */}
              {!hasDrawn && (
                <div className="mb-6 rounded-2xl bg-gray-50 p-6 text-center">
                  <div className="mb-6 text-sm font-bold text-gray-600 uppercase tracking-widest">幸運摸彩箱</div>
                  <LuckyBox isDrawing={drawing} resultType={result?.type || null} />
                  <button
                    onClick={handleDraw}
                    disabled={drawing}
                    className={cn(
                      'w-full rounded-2xl border-none p-4.5 text-lg font-bold tracking-wider text-white transition-all active:scale-95 disabled:cursor-not-allowed disabled:active:scale-100',
                      drawing
                        ? 'bg-gray-200 text-gray-400'
                        : 'bg-linear-to-br from-brand-green to-brand-green-dark shadow-lg shadow-brand-green/40'
                    )}
                  >
                    {drawing ? '正在摸彩...' : '🎁 點我抽獎'}
                  </button>
                </div>
              )}

              {/* Result */}
              <AnimatePresence>
                {result && (
                  <motion.div
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mb-6 rounded-2xl border-2 border-dashed border-brand-amber bg-brand-amber-light p-6 text-center"
                  >
                    <div className="mb-2 text-[12px] text-gray-500">🎉 恭喜！您獲得以下優惠碼</div>
                    <div className="mb-4 inline-block rounded-lg bg-brand-amber px-4 py-1.5 text-[13px] font-bold text-white shadow-sm">
                      {result.type} 點優惠
                    </div>
                    <div className="mb-2 font-mono text-[36px] font-black tracking-[4px] text-brand-amber leading-none">
                      {result.code}
                    </div>
                    <div className="mb-3 text-[13px] font-bold text-gray-600">{getStoreName(result.storeId)}</div>
                    <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
                      <Camera className="h-3 w-3" />
                      請截圖保存，出示給店員使用
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Stamp Card */}
              {selectedStore?.enableStampCard && (
                <StampCard 
                  stamps={userStamps} 
                  required={selectedStore.stampsRequired} 
                  reward={selectedStore.stampRewardType} 
                />
              )}

              {/* Stock Display (Conditional) */}
              {selectedStore?.showStockToUsers && (
                <div className="mb-6 rounded-2xl bg-gray-50 p-5">
                  <div className="mb-4 text-[13px] font-bold text-gray-500 uppercase tracking-wider">剩餘獎項庫存</div>
                  <div className="space-y-3">
                    {storeStock.map((s) => (
                      <div key={s.type} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full bg-brand-green" />
                          <span className="text-[13px] font-medium text-gray-700">{s.label}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-[13px] font-black text-brand-green">{s.available}</span>
                          <span className="text-[11px] text-gray-400">份</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="animate-fade-in">
              <div className="mb-4 text-sm font-bold">我的優惠碼紀錄</div>
              {coupons.length === 0 && (
                <div className="py-12 text-center">
                  <div className="mb-3 text-4xl opacity-20">🎫</div>
                  <div className="text-[13px] text-gray-400">尚無優惠碼，快來抽獎取得！</div>
                </div>
              )}
              <div className="space-y-3">
                {coupons.map((c, i) => {
                  const ti = getCouponTypeInfo(c.type);
                  return (
                    <motion.div
                      key={c.code}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4 shadow-sm"
                    >
                      <div
                        className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-xl shadow-inner"
                        style={{ backgroundColor: ti.bgColor }}
                      >
                        {ti.icon}
                      </div>
                      <div className="flex-1">
                        <div className="font-mono text-[16px] font-black tracking-wider text-gray-800">{c.code}</div>
                        <div className="mt-0.5 text-[12px] font-medium text-gray-400">
                          {getStoreName(c.storeId)} · {c.type}點 · {c.obtainedAt?.slice(0, 10)} 取得
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
