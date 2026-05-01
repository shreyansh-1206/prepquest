'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import { MessageSquare, ThumbsUp, MessageCircle, Share2, TrendingUp, Users, Hash, Plus, ArrowLeft, Pin, Eye } from 'lucide-react';
import Link from 'next/link';

const channels = [
  { id: 'general', name: 'General', icon: '#', members: 3241, unread: 5 },
  { id: 'aptitude', name: 'Aptitude Help', icon: '🧮', members: 1820, unread: 2 },
  { id: 'coding', name: 'Coding Doubts', icon: '💻', members: 2150, unread: 0 },
  { id: 'placements', name: 'Placement Updates', icon: '🏢', members: 4200, unread: 12 },
  { id: 'resources', name: 'Resources', icon: '📚', members: 2800, unread: 0 },
];

const posts = [
  { id: 'p1', author: 'Priya Sharma', avatar: '👩‍💻', level: 14, time: '2h ago', content: 'Just cracked the Amazon Titan boss battle on my 4th attempt! The trick is to focus on time complexity questions first. Happy to help anyone stuck on it! 🎉', likes: 42, comments: 8, channel: 'general' },
  { id: 'p2', author: 'Arjun Patel', avatar: '👨‍🎓', level: 13, time: '4h ago', content: 'Can anyone explain the approach for solving "Find the next number in series: 2, 6, 12, 20, 30..." — I keep getting it wrong in TCS mock tests.', likes: 15, comments: 12, channel: 'aptitude' },
  { id: 'p3', author: 'Sneha Reddy', avatar: '🧑‍🔬', level: 12, time: '6h ago', content: '📢 TCS NQT 2026 dates announced — registrations open from May 15. Start prepping now! Link in resources channel.', likes: 87, comments: 23, pinned: true, channel: 'placements' },
  { id: 'p4', author: 'Rahul Kumar', avatar: '🧑‍💻', level: 8, time: '1d ago', content: 'Sharing my study plan for Infosys — 2 hours daily split between aptitude (45min), reasoning (45min), and verbal (30min). Went from Level 3 to Level 8 in 2 months!', likes: 63, comments: 15, channel: 'general' },
];

export default function CommunityPage() {
  const [activeChannel, setActiveChannel] = useState('general');

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
          <h1 className="text-xl font-bold flex items-center gap-2"><MessageSquare size={20} className="text-purple-400" /> Community</h1>
          <p className="text-sm text-slate-400">Discuss, share tips, and learn together</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Channels Sidebar */}
          <motion.div initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-4">
            <h3 className="text-xs font-semibold mb-3 text-slate-400">CHANNELS</h3>
            <div className="space-y-1">
              {channels.map(ch => (
                <button key={ch.id} onClick={() => setActiveChannel(ch.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-all ${
                    activeChannel === ch.id ? 'bg-purple-500/15 text-white' : 'text-slate-400 hover:bg-white/5'
                  }`}>
                  <span className="text-sm">{ch.icon}</span>
                  <span className="text-xs flex-1">{ch.name}</span>
                  {ch.unread > 0 && (
                    <span className="text-[8px] bg-purple-500 text-white px-1.5 py-0.5 rounded-full font-bold">{ch.unread}</span>
                  )}
                </button>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-white/5">
              <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                <Users size={10} /> <span>12,211 members online</span>
              </div>
            </div>
          </motion.div>

          {/* Posts Feed */}
          <div className="lg:col-span-3 space-y-3">
            {/* New Post Input */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4">
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center text-sm flex-shrink-0">🚀</div>
                <input type="text" placeholder="Share something with the community..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500/30" />
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl text-xs font-medium text-white flex-shrink-0">
                  Post
                </motion.button>
              </div>
            </motion.div>

            {/* Posts */}
            {posts.map((post, i) => (
              <motion.div key={post.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className={`glass-card p-4 ${'pinned' in post && post.pinned ? 'border-amber-500/20' : ''}`}>
                {'pinned' in post && post.pinned && (
                  <div className="flex items-center gap-1 text-[9px] text-amber-400 mb-2"><Pin size={9} /> Pinned</div>
                )}
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center text-lg flex-shrink-0">{post.avatar}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold">{post.author}</span>
                      <span className="text-[8px] bg-purple-500/15 text-purple-400 px-1.5 py-0.5 rounded-full">Lv.{post.level}</span>
                      <span className="text-[9px] text-slate-500">{post.time}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed mb-3">{post.content}</p>
                    <div className="flex items-center gap-4">
                      <button className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-purple-400 transition-colors">
                        <ThumbsUp size={12} /> {post.likes}
                      </button>
                      <button className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-cyan-400 transition-colors">
                        <MessageCircle size={12} /> {post.comments}
                      </button>
                      <button className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-amber-400 transition-colors">
                        <Share2 size={12} /> Share
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
