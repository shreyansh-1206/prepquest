'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Coins, Check, X, Sparkles, Loader2 } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';
import { createClient } from '@/lib/supabase/client';

type StoreItem = { id: string; name: string; description: string; price: number; type: string; rarity: string; icon: string; };
const categories = ['All', 'avatar', 'title'];
const rarityColors: Record<string, { color: string; bg: string }> = {
  common:    { color: 'var(--color-text-muted)',  bg: 'var(--color-surface-secondary)' },
  rare:      { color: '#3B82F6',                  bg: 'rgba(59,130,246,0.08)' },
  epic:      { color: '#8B5CF6',                  bg: 'rgba(139,92,246,0.08)' },
  legendary: { color: '#F59E0B',                  bg: 'rgba(245,158,11,0.08)' },
};

export default function StorePage() {
  const { profile, spendCoins } = useUser();
  const [items, setItems] = useState<StoreItem[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [modal, setModal] = useState<StoreItem | null>(null);
  const [purchased, setPurchased] = useState<Set<string>>(new Set());
  const [justPurchased, setJustPurchased] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function loadStore() {
      if (!profile?.id) return;
      const { data: storeData } = await supabase.from('store_items').select('*');
      const { data: invData } = await supabase.from('user_inventory').select('item_id').eq('user_id', profile.id);
      if (storeData) setItems(storeData as StoreItem[]);
      if (invData) setPurchased(new Set(invData.map(i => i.item_id)));
      setLoading(false);
    }
    loadStore();
  }, [profile?.id]);

  const filtered = activeCategory === 'All' ? items : items.filter(i => i.type === activeCategory);

  const handleRedeem = async (item: StoreItem) => {
    if (!profile?.id || (profile?.coins ?? 0) < item.price || purchased.has(item.id)) return;
    setModal(null);
    spendCoins(item.price);
    setPurchased(prev => new Set(prev).add(item.id));
    setJustPurchased(item.id);
    await supabase.from('user_inventory').insert({ user_id: profile.id, item_id: item.id });
    await supabase.from('profiles').update({ coins: profile.coins - item.price }).eq('id', profile.id);
    setTimeout(() => setJustPurchased(null), 2000);
  };

  if (loading) return (
    <div className="flex justify-center p-20">
      <Loader2 className="animate-spin" size={28} style={{ color: 'var(--color-primary)' }} />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
            <ShoppingBag size={22} style={{ color: 'var(--color-primary)' }} /> Rewards Store
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Spend your hard-earned coins on premium content</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5" style={{ background: 'rgba(245,158,11,0.1)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(245,158,11,0.2)' }}>
          <Coins size={16} style={{ color: '#B45309' }} />
          <span className="font-bold text-base" style={{ color: '#B45309' }}>{(profile?.coins ?? 0).toLocaleString()}</span>
          <span className="text-xs" style={{ color: 'rgba(180,83,9,0.7)' }}>coins</span>
        </div>
      </motion.div>

      {/* Category Tabs */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }} className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)} className="px-4 py-2 text-sm font-medium whitespace-nowrap capitalize transition-all duration-150"
            style={{ borderRadius: 'var(--radius-full)', background: activeCategory === cat ? 'var(--color-primary)' : 'var(--color-surface)', color: activeCategory === cat ? 'white' : 'var(--color-text-secondary)', border: `1px solid ${activeCategory === cat ? 'transparent' : 'var(--color-border)'}`, fontWeight: activeCategory === cat ? 600 : 400 }}>
            {cat}
          </button>
        ))}
      </motion.div>

      {/* Items Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}>
          <ShoppingBag size={32} className="mx-auto mb-4" style={{ color: 'var(--color-text-muted)' }} />
          <p className="font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>No items available yet</p>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Run gamification_schema.sql to seed store items</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item, i) => {
            const owned = purchased.has(item.id);
            const canAfford = (profile?.coins ?? 0) >= item.price;
            const rarityStyle = rarityColors[item.rarity] ?? rarityColors.common;
            return (
              <motion.div key={item.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.05 }}>
                <div className="relative p-5 h-full transition-all duration-200"
                  style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)', opacity: owned ? 0.7 : 1 }}
                  onMouseEnter={e => { if (!owned) { e.currentTarget.style.boxShadow = 'var(--shadow-3)'; e.currentTarget.style.transform = 'translateY(-2px)'; } }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow-2)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                  {/* Legendary badge */}
                  {item.rarity === 'legendary' && !owned && (
                    <div className="absolute top-3 right-3 flex items-center gap-1 text-xs font-semibold px-2 py-0.5" style={{ background: 'rgba(245,158,11,0.12)', color: '#B45309', borderRadius: 'var(--radius-full)', border: '1px solid rgba(245,158,11,0.2)' }}>
                      <Sparkles size={10} /> Legendary
                    </div>
                  )}
                  {/* Success overlay */}
                  {justPurchased === item.id && (
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="absolute inset-0 flex items-center justify-center z-10"
                      style={{ background: 'rgba(34,197,94,0.95)', borderRadius: 'var(--radius-xl)' }}>
                      <div className="flex items-center gap-2 text-white font-bold text-lg"><Check size={24} /> Purchased!</div>
                    </motion.div>
                  )}
                  <div className="text-4xl mb-4 w-14 h-14 flex items-center justify-center" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                    {item.icon || '🎁'}
                  </div>
                  <div className="mb-1 flex items-center gap-2">
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>{item.name}</h3>
                    <span className="text-xs px-2 py-0.5 capitalize" style={{ background: rarityStyle.bg, color: rarityStyle.color, borderRadius: 'var(--radius-full)' }}>{item.rarity}</span>
                  </div>
                  <p className="text-xs mb-5 leading-relaxed line-clamp-2" style={{ color: 'var(--color-text-muted)' }}>{item.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Coins size={14} style={{ color: '#B45309' }} />
                      <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{item.price}</span>
                    </div>
                    {owned ? (
                      <span className="flex items-center gap-1 text-xs font-medium px-2.5 py-1" style={{ background: 'rgba(34,197,94,0.08)', color: 'var(--color-success)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(34,197,94,0.2)' }}>
                        <Check size={11} /> Owned
                      </span>
                    ) : (
                      <button onClick={() => setModal(item)} disabled={!canAfford}
                        className="text-sm font-medium px-3 py-1.5 transition-all duration-150"
                        style={{ background: canAfford ? 'var(--color-primary)' : 'var(--color-surface-secondary)', color: canAfford ? 'white' : 'var(--color-text-muted)', borderRadius: 'var(--radius-md)', cursor: canAfford ? 'pointer' : 'not-allowed', opacity: canAfford ? 1 : 0.6 }}>
                        {canAfford ? 'Redeem' : 'Need more'}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Confirm Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
            style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)' }}
            onClick={() => setModal(null)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()} className="max-w-sm w-full p-8 relative"
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-2xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-4)' }}>
              <button onClick={() => setModal(null)} className="absolute top-4 right-4 p-1.5 transition-colors"
                style={{ color: 'var(--color-text-muted)', borderRadius: 'var(--radius-sm)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <X size={16} />
              </button>
              <div className="text-5xl mb-4">{modal.icon || '🎁'}</div>
              <h3 className="text-lg font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>{modal.name}</h3>
              <p className="text-sm mb-5 leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{modal.description}</p>
              <div className="flex items-center gap-2 mb-6 p-3" style={{ background: 'rgba(245,158,11,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <Coins size={16} style={{ color: '#B45309' }} />
                <span className="font-bold" style={{ color: '#B45309' }}>{modal.price} coins will be deducted</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setModal(null)} className="btn-ghost py-2.5">Cancel</button>
                <button onClick={() => handleRedeem(modal)} className="btn-primary py-2.5 justify-center">Confirm</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
