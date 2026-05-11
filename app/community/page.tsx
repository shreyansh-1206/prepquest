'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import { MessageSquare, ThumbsUp, MessageCircle, Share2, Users, Pin, Send, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { formatDistanceToNow } from 'date-fns';

const channels = [
  { id: 'general', name: 'General', icon: '#', unread: 0 },
  { id: 'aptitude', name: 'Aptitude Help', icon: '🧮', unread: 0 },
  { id: 'coding', name: 'Coding Doubts', icon: '💻', unread: 0 },
  { id: 'placements', name: 'Placement Updates', icon: '🏢', unread: 0 },
  { id: 'resources', name: 'Resources', icon: '📚', unread: 0 },
];

export default function CommunityPage() {
  const [activeChannel, setActiveChannel] = useState('general');
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPostContent, setNewPostContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userLikes, setUserLikes] = useState<Set<string>>(new Set());

  const { user } = useUser();
  const supabase = createClient();

  useEffect(() => {
    fetchPosts();
  }, [activeChannel]);

  const fetchPosts = async () => {
    setLoading(true);
    const { data: fetchedPosts, error } = await supabase
      .from('community_posts')
      .select('*, author:profiles(id, full_name, avatar_url, level)')
      .eq('channel', activeChannel)
      .order('pinned', { ascending: false })
      .order('created_at', { ascending: false });

    if (!error && fetchedPosts) {
      setPosts(fetchedPosts);
    }

    if (user) {
      const { data: likes } = await supabase
        .from('community_likes')
        .select('post_id')
        .eq('user_id', user.id);
      if (likes) {
        setUserLikes(new Set(likes.map(l => l.post_id)));
      }
    }
    setLoading(false);
  };

  const handlePost = async () => {
    if (!newPostContent.trim() || !user) return;
    setIsSubmitting(true);
    
    const { data, error } = await supabase
      .from('community_posts')
      .insert({
        author_id: user.id,
        content: newPostContent.trim(),
        channel: activeChannel,
      })
      .select('*, author:profiles(id, full_name, avatar_url, level)')
      .single();

    if (!error && data) {
      setPosts(prev => [data, ...prev]);
      setNewPostContent('');
    }
    setIsSubmitting(false);
  };

  const toggleLike = async (postId: string) => {
    if (!user) return;
    const isLiked = userLikes.has(postId);

    // Optimistic UI update
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, likes_count: p.likes_count + (isLiked ? -1 : 1) };
      }
      return p;
    }));
    setUserLikes(prev => {
      const newSet = new Set(prev);
      isLiked ? newSet.delete(postId) : newSet.add(postId);
      return newSet;
    });

    if (isLiked) {
      await supabase.from('community_likes').delete().match({ post_id: postId, user_id: user.id });
    } else {
      await supabase.from('community_likes').insert({ post_id: postId, user_id: user.id });
    }
  };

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
                  <input type="text" 
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handlePost()}
                    placeholder={`Share something in #${activeChannel}...`}
                    disabled={isSubmitting}
                    className="w-full h-12 bg-white border-2 border-black rounded-none px-4 py-2 text-sm font-bold text-black placeholder:text-black/20 focus:outline-none focus:shadow-[2px_2px_0px_#111111] transition-all disabled:opacity-50" 
                  />
                </div>
                <motion.button 
                  onClick={handlePost}
                  disabled={isSubmitting || !newPostContent.trim()}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="h-12 px-6 bg-black text-[var(--primary)] border-2 border-black rounded-none text-sm font-bold flex items-center gap-2 shadow-[2px_2px_0px_#ffffff] hover:shadow-[1px_1px_0px_#ffffff] transition-all disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-[2px_2px_0px_#ffffff]">
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} strokeWidth={3} />}
                  <span className="hidden sm:inline">Post</span>
                </motion.button>
              </div>
            </motion.div>

            {/* Posts */}
            {loading ? (
              <div className="flex justify-center p-10"><Loader2 className="animate-spin text-black" size={32} /></div>
            ) : posts.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-black/20 p-10 text-center">
                <p className="text-black/40 font-mono font-bold text-sm uppercase">No posts in this channel yet. Be the first!</p>
              </div>
            ) : (
              posts.map((post, i) => (
                <motion.div key={post.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`bg-white border-2 border-black p-6 shadow-[4px_4px_0px_#111111] relative overflow-hidden ${post.pinned ? 'border-l-8 border-l-[#ffda4d]' : ''}`}>
                  {post.pinned && (
                    <div className="flex items-center gap-1 text-[9px] font-black text-black bg-[#ffda4d] px-2 py-0.5 border-b-2 border-r-2 border-black absolute top-0 left-0 uppercase tracking-widest"><Pin size={9} strokeWidth={3} /> Pinned</div>
                  )}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-black border-2 border-black shadow-[2px_2px_0px_#ffffff] flex items-center justify-center text-2xl flex-shrink-0">
                      {post.author?.avatar_url ? <img src={post.author.avatar_url} alt="avatar" className="w-full h-full object-cover" /> : '🧑‍💻'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
                        <span className="text-base font-display font-bold text-black">{post.author?.full_name || 'Anonymous User'}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] bg-[var(--primary)] text-black px-2 py-0.5 border-2 border-black font-black shadow-[1px_1px_0px_#111111]">LV.{post.author?.level || 1}</span>
                          <span className="text-[10px] font-bold font-mono text-black/40">{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</span>
                        </div>
                      </div>
                      <p className="text-sm font-bold text-black leading-relaxed mb-4">{post.content}</p>
                      <div className="flex flex-wrap items-center gap-4">
                        <button 
                          onClick={() => toggleLike(post.id)}
                          className={`flex items-center gap-2 text-[11px] font-bold text-black group px-2 py-1 border border-transparent hover:border-black transition-all ${userLikes.has(post.id) ? 'bg-[#ff6b6b] border-black shadow-[2px_2px_0px_#111111]' : 'hover:bg-[#ff6b6b]'}`}>
                          <ThumbsUp size={14} strokeWidth={3} className={`group-hover:rotate-12 ${userLikes.has(post.id) ? 'fill-black' : ''}`} /> {post.likes_count}
                        </button>
                        <button className="flex items-center gap-2 text-[11px] font-bold text-black group hover:bg-[#b68cf2] px-2 py-1 border border-transparent hover:border-black transition-all">
                          <MessageCircle size={14} strokeWidth={3} className="group-hover:scale-110" /> {post.comments_count}
                        </button>
                        <button className="flex items-center gap-2 text-[11px] font-bold text-black group hover:bg-[var(--primary)] px-2 py-1 border border-transparent hover:border-black transition-all">
                          <Share2 size={14} strokeWidth={3} className="group-hover:-translate-y-0.5" /> Share
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
