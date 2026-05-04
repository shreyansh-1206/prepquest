'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Coins, Check, X, Sparkles, Loader2 } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';
import { cn } from '@/lib/cn';
import { createClient } from '@/lib/supabase/client';

type StoreItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  type: string;
  rarity: string;
  icon: string;
};

const categories = ['All', 'avatar', 'title'];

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
      
      // Fetch store items
      const { data: storeData } = await supabase.from('store_items').select('*');
      
      // Fetch user inventory
      const { data: invData } = await supabase.from('user_inventory').select('item_id').eq('user_id', profile.id);

      if (storeData) setItems(storeData as StoreItem[]);
      if (invData) setPurchased(new Set(invData.map(i => i.item_id)));
      
      setLoading(false);
    }
    loadStore();
  }, [profile?.id, supabase]);

  const filtered = activeCategory === 'All' ? items : items.filter(i => i.type === activeCategory);

  const handleRedeem = async (item: StoreItem) => {
    if (!profile?.id) return;
    if ((profile?.coins ?? 0) >= item.price && !purchased.has(item.id)) {
      setModal(null);
      // Deduct locally and optimistically
      spendCoins(item.price);
      setPurchased(prev => new Set(prev).add(item.id));
      setJustPurchased(item.id);
      
      // DB call
      await supabase.from('user_inventory').insert({
        user_id: profile.id,
        item_id: item.id
      });
      
      // Spend coins on profile
      await supabase.from('profiles').update({ coins: profile.coins - item.price }).eq('id', profile.id);

      setTimeout(() => setJustPurchased(null), 2000);
    }
  };

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-purple-500" size={40} /></div>;

  return (
    <div className="max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><ShoppingBag size={24} className="text-purple-400" /> Rewards Store</h1>
          <p className="text-sm text-slate-400">Spend your hard-earned coins on premium content</p>
        </div>
        <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-2.5">
          <Coins size={18} className="text-yellow-400" />
          <span className="font-bold text-yellow-400">{(profile?.coins ?? 0).toLocaleString()}</span>
          <span className="text-[10px] text-slate-500">coins</span>
        </div>
      </motion.div>

      {/* Categories */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }} className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)}
            className={cn('px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap capitalize transition-all',
              activeCategory === cat ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-white/5 text-slate-400 hover:bg-white/10')}>
            {cat}
          </button>
        ))}
      </motion.div>

      {/* Items Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-500">No items available in the store yet.<br/>(Please run gamification_schema.sql in your Supabase dashboard to seed items)</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item, i) => {
            const owned = purchased.has(item.id);
            const canAfford = (profile?.coins ?? 0) >= item.price;
            return (
              <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}
                whileHover={!owned ? { y: -4 } : {}}>
                <div className={cn('glass-card p-5 h-full relative overflow-hidden', owned && 'opacity-60')}>
                  {item.rarity === 'legendary' && !owned && (
                    <div className="absolute top-3 right-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[8px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                      <Sparkles size={8} /> LEGENDARY
                    </div>
                  )}
                  {justPurchased === item.id && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center z-10 rounded-2xl">
                      <div className="flex items-center gap-2 text-emerald-400 font-bold"><Check size={24} /> Purchased!</div>
                    </motion.div>
                  )}
                  <div className="text-3xl mb-3">{item.icon || '🎁'}</div>
                  <h3 className="font-semibold text-sm mb-1">{item.name}</h3>
                  <p className="text-xs text-slate-400 mb-4 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Coins size={14} className="text-yellow-400" />
                      <span className="font-bold text-sm text-yellow-400">{item.price}</span>
                    </div>
                    {owned ? (
                      <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1"><Check size={12} /> Owned</span>
                    ) : (
                      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setModal(item)}
                        className={cn('px-4 py-1.5 rounded-lg text-xs font-medium transition-all',
                          canAfford ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white hover:shadow-lg hover:shadow-purple-500/20' :
                          'bg-white/5 text-slate-500 cursor-not-allowed')}>
                        {canAfford ? 'Redeem' : 'Not enough'}
                      </motion.button>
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
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setModal(null)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} onClick={e => e.stopPropagation()}
              className="glass-card p-6 max-w-sm w-full relative">
              <button onClick={() => setModal(null)} className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"><X size={18} /></button>
              <div className="text-4xl mb-3">{modal.icon || '🎁'}</div>
              <h3 className="font-bold text-lg mb-1">{modal.name}</h3>
              <p className="text-sm text-slate-400 mb-4">{modal.description}</p>
              <div className="flex items-center gap-2 mb-6 p-3 bg-yellow-500/5 rounded-xl border border-yellow-500/10">
                <Coins size={18} className="text-yellow-400" />
                <span className="font-bold text-yellow-400">{modal.price}</span>
                <span className="text-xs text-slate-500">coins will be deducted</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setModal(null)} className="py-2.5 bg-white/5 text-slate-400 rounded-xl text-sm hover:bg-white/10 transition-all">Cancel</button>
                <button onClick={() => handleRedeem(modal)}
                  className="py-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all">
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
