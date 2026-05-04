'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import { MessageSquare, ThumbsUp, MessageCircle, Share2, Users, Plus, Pin, Send } from 'lucide-react';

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
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-display font-bold flex items-center gap-2 text-black">
            <MessageSquare size={28} strokeWidth={3} className="text-black" /> Community
          </h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1">Discuss, share tips, and learn together</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Channels Sidebar */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} 
            className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_#111111] h-fit">
            <h3 className="text-[10px] font-black mb-4 text-black/40 uppercase tracking-widest font-mono">Channels</h3>
            <div className="space-y-1">
              {channels.map(ch => (
                <button key={ch.id} onClick={() => setActiveChannel(ch.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-none text-left transition-all border-2 ${
                    activeChannel === ch.id ? 'bg-[var(--primary)] text-black border-black shadow-[2px_2px_0px_#111111]' : 'text-black/60 border-transparent hover:text-black hover:bg-black/5'
                  }`}>
                  <span className="text-base">{ch.icon}</span>
                  <span className="text-xs font-bold font-mono flex-1">{ch.name}</span>
                  {ch.unread > 0 && (
                    <span className="text-[9px] bg-black text-white px-1.5 py-0.5 rounded-none font-black shadow-[1px_1px_0px_#ffffff]">{ch.unread}</span>
                  )}
                </button>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t-2 border-black/10">
              <div className="flex items-center gap-2 text-[10px] font-bold font-mono text-black/40">
                <Users size={12} strokeWidth={3} /> <span>12,211 members online</span>
              </div>
            </div>
          </motion.div>

          {/* Posts Feed */}
          <div className="lg:col-span-3 space-y-4">
            {/* New Post Input */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} 
              className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#111111]">
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-black border-2 border-black shadow-[2px_2px_0px_var(--primary)] flex items-center justify-center text-xl flex-shrink-0">🚀</div>
                <div className="flex-1 relative">
                  <input type="text" placeholder="Share something with the community..."
                    className="w-full h-12 bg-white border-2 border-black rounded-none px-4 py-2 text-sm font-bold text-black placeholder:text-black/20 focus:outline-none focus:shadow-[2px_2px_0px_#111111] transition-all" />
                </div>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="h-12 px-6 bg-black text-[var(--primary)] border-2 border-black rounded-none text-sm font-bold flex items-center gap-2 shadow-[2px_2px_0px_#ffffff] hover:shadow-[1px_1px_0px_#ffffff] transition-all">
                  <Send size={16} strokeWidth={3} /> <span className="hidden sm:inline">Post</span>
                </motion.button>
              </div>
            </motion.div>

            {/* Posts */}
            {posts.map((post, i) => (
              <motion.div key={post.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className={`bg-white border-2 border-black p-6 shadow-[4px_4px_0px_#111111] relative overflow-hidden ${post.pinned ? 'border-l-8 border-l-[#ffda4d]' : ''}`}>
                {post.pinned && (
                  <div className="flex items-center gap-1 text-[9px] font-black text-black bg-[#ffda4d] px-2 py-0.5 border-b-2 border-r-2 border-black absolute top-0 left-0 uppercase tracking-widest"><Pin size={9} strokeWidth={3} /> Pinned</div>
                )}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-black border-2 border-black shadow-[2px_2px_0px_#ffffff] flex items-center justify-center text-2xl flex-shrink-0">{post.avatar}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
                      <span className="text-base font-display font-bold text-black">{post.author}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] bg-[var(--primary)] text-black px-2 py-0.5 border-2 border-black font-black shadow-[1px_1px_0px_#111111]">LV.{post.level}</span>
                        <span className="text-[10px] font-bold font-mono text-black/40">{post.time}</span>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-black leading-relaxed mb-4">{post.content}</p>
                    <div className="flex flex-wrap items-center gap-4">
                      <button className="flex items-center gap-2 text-[11px] font-bold text-black group hover:bg-[#ff6b6b] px-2 py-1 border border-transparent hover:border-black transition-all">
                        <ThumbsUp size={14} strokeWidth={3} className="group-hover:rotate-12" /> {post.likes}
                      </button>
                      <button className="flex items-center gap-2 text-[11px] font-bold text-black group hover:bg-[#b68cf2] px-2 py-1 border border-transparent hover:border-black transition-all">
                        <MessageCircle size={14} strokeWidth={3} className="group-hover:scale-110" /> {post.comments}
                      </button>
                      <button className="flex items-center gap-2 text-[11px] font-bold text-black group hover:bg-[var(--primary)] px-2 py-1 border border-transparent hover:border-black transition-all">
                        <Share2 size={14} strokeWidth={3} className="group-hover:-translate-y-0.5" /> Share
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
