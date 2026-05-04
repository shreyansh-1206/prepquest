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

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-black" size={40} /></div>;

  return (
    <div className="max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-2 text-black"><ShoppingBag size={28} strokeWidth={3} className="text-black" /> Rewards Store</h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1">Spend your hard-earned coins on premium content</p>
        </div>
        <div className="flex items-center gap-2 bg-[#ffda4d] border-2 border-black shadow-[2px_2px_0px_#111111] rounded-none px-4 py-2.5">
          <Coins size={18} strokeWidth={3} className="text-black" />
          <span className="font-bold text-black text-lg">{(profile?.coins ?? 0).toLocaleString()}</span>
          <span className="text-[10px] text-black/60 font-bold uppercase tracking-wider">coins</span>
        </div>
      </motion.div>

      {/* Categories */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }} className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)}
            className={cn('px-4 py-2 rounded-none border-2 text-xs font-bold whitespace-nowrap capitalize transition-all',
              activeCategory === cat ? 'bg-[var(--primary)] text-black border-black shadow-[2px_2px_0px_#111111]' : 'bg-white border-transparent text-black/60 hover:text-black hover:border-black')}>
            {cat}
          </button>
        ))}
      </motion.div>

      {/* Items Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-black/40 font-bold font-mono uppercase tracking-widest leading-relaxed">No items available in the store yet.<br/>(Please run gamification_schema.sql in your Supabase dashboard to seed items)</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item, i) => {
            const owned = purchased.has(item.id);
            const canAfford = (profile?.coins ?? 0) >= item.price;
            return (
              <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}
                whileHover={!owned ? { y: -4 } : {}}>
                <div className={cn('bg-white border-2 border-black p-5 h-full relative overflow-hidden shadow-[4px_4px_0px_#111111] transition-all', owned && 'opacity-60')}>
                  {item.rarity === 'legendary' && !owned && (
                    <div className="absolute top-3 right-3 bg-black text-[var(--primary)] text-[8px] font-bold px-2 py-0.5 rounded-none flex items-center gap-0.5 shadow-[2px_2px_0px_#d1ff4d]">
                      <Sparkles size={8} strokeWidth={3} /> LEGENDARY
                    </div>
                  )}
                  {justPurchased === item.id && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute inset-0 bg-[#d1ff4d] flex items-center justify-center z-10 border-2 border-black">
                      <div className="flex items-center gap-2 text-black font-bold text-xl"><Check size={28} strokeWidth={3} /> Purchased!</div>
                    </motion.div>
                  )}
                  <div className="text-4xl mb-4 p-3 border-2 border-black bg-white inline-block shadow-[2px_2px_0px_#111111]">{item.icon || '🎁'}</div>
                  <h3 className="font-bold text-lg mb-1 text-black font-display">{item.name}</h3>
                  <p className="text-xs font-mono font-bold text-black/60 mb-6 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-1.5">
                      <Coins size={16} strokeWidth={3} className="text-[#ffda4d]" style={{ filter: 'drop-shadow(1px 1px 0px black)' }} />
                      <span className="font-bold text-lg text-black">{item.price}</span>
                    </div>
                    {owned ? (
                      <span className="text-[10px] bg-[#d1ff4d] text-black border-2 border-black px-2 py-1 font-bold flex items-center gap-1"><Check size={12} strokeWidth={3} /> Owned</span>
                    ) : (
                      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setModal(item)}
                        className={cn('px-4 py-2 rounded-none border-2 border-black text-xs font-bold transition-all',
                          canAfford ? 'bg-black text-[var(--primary)] hover:shadow-[2px_2px_0px_#ffffff]' :
                          'bg-white text-black/40 cursor-not-allowed shadow-none')}>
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
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-white/80 backdrop-blur-sm"
            onClick={() => setModal(null)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} onClick={e => e.stopPropagation()}
              className="bg-white border-4 border-black p-6 max-w-sm w-full relative shadow-[8px_8px_0px_#111111]">
              <button onClick={() => setModal(null)} className="absolute top-4 right-4 text-black hover:text-[var(--primary)] transition-colors bg-black p-1"><X size={18} strokeWidth={3} /></button>
              <div className="text-5xl mb-4">{modal.icon || '🎁'}</div>
              <h3 className="font-bold text-2xl mb-1 text-black font-display">{modal.name}</h3>
              <p className="text-sm font-bold font-mono text-black/60 mb-6">{modal.description}</p>
              <div className="flex items-center gap-2 mb-8 p-3 bg-[#ffda4d] border-2 border-black shadow-[2px_2px_0px_#111111]">
                <Coins size={18} strokeWidth={3} className="text-black" />
                <span className="font-bold text-black text-xl">{modal.price}</span>
                <span className="text-xs font-bold text-black/60 uppercase tracking-wider">coins will be deducted</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setModal(null)} className="py-3 bg-white text-black border-2 border-black rounded-none text-sm font-bold hover:bg-black hover:text-white transition-all shadow-[2px_2px_0px_#111111]">Cancel</button>
                <button onClick={() => handleRedeem(modal)}
                  className="py-3 bg-black text-[var(--primary)] border-2 border-black rounded-none text-sm font-bold hover:shadow-[2px_2px_0px_#ffffff] transition-all shadow-[2px_2px_0px_#111111]">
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
