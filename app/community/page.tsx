'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, ThumbsUp, MessageCircle, Share2, Users, Pin, Send, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { formatDistanceToNow } from 'date-fns';

const channels = [
  { id: 'general',    name: 'General',           icon: '💬' },
  { id: 'aptitude',   name: 'Aptitude Help',      icon: '🧮' },
  { id: 'coding',     name: 'Coding Doubts',      icon: '💻' },
  { id: 'placements', name: 'Placement Updates',  icon: '🏢' },
  { id: 'resources',  name: 'Resources',          icon: '📚' },
];

export default function CommunityPage() {
  const [activeChannel, setActiveChannel] = useState('general');
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPostContent, setNewPostContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userLikes, setUserLikes] = useState<Set<string>>(new Set());
  const [memberCount, setMemberCount] = useState<number | null>(null);
  const { user } = useUser();
  const supabase = createClient();

  useEffect(() => { fetchPosts(); }, [activeChannel]);
  useEffect(() => {
    supabase.from('profiles').select('*', { count: 'exact', head: true })
      .then(({ count }) => setMemberCount(count ?? 0));
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('community_posts')
      .select('*, author:profiles(id, full_name, avatar_url, level)')
      .eq('channel', activeChannel)
      .order('pinned', { ascending: false })
      .order('created_at', { ascending: false });
    if (!error && data) setPosts(data);
    if (user) {
      const { data: likes } = await supabase.from('community_likes').select('post_id').eq('user_id', user.id);
      if (likes) setUserLikes(new Set(likes.map(l => l.post_id)));
    }
    setLoading(false);
  };

  const handlePost = async () => {
    if (!newPostContent.trim() || !user) return;
    setIsSubmitting(true);
    const { data, error } = await supabase.from('community_posts').insert({ author_id: user.id, content: newPostContent.trim(), channel: activeChannel }).select('*, author:profiles(id, full_name, avatar_url, level)').single();
    if (!error && data) { setPosts(prev => [data, ...prev]); setNewPostContent(''); }
    setIsSubmitting(false);
  };

  const toggleLike = async (postId: string) => {
    if (!user) return;
    const isLiked = userLikes.has(postId);
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes_count: p.likes_count + (isLiked ? -1 : 1) } : p));
    setUserLikes(prev => { const s = new Set(prev); isLiked ? s.delete(postId) : s.add(postId); return s; });
    if (isLiked) await supabase.from('community_likes').delete().match({ post_id: postId, user_id: user.id });
    else await supabase.from('community_likes').insert({ post_id: postId, user_id: user.id });
  };

  return (
    <div className="max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
          <MessageSquare size={22} style={{ color: 'var(--color-primary)' }} /> Community
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Discuss, share tips, and learn together</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Channels Sidebar */}
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} className="p-4 h-fit"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <h3 className="text-xs font-semibold mb-3" style={{ color: 'var(--color-text-muted)' }}>Channels</h3>
          <div className="space-y-1">
            {channels.map(ch => (
              <button key={ch.id} onClick={() => setActiveChannel(ch.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-left transition-all duration-150"
                style={{ borderRadius: 'var(--radius-md)', background: activeChannel === ch.id ? 'var(--color-primary-subtle)' : 'transparent', color: activeChannel === ch.id ? 'var(--color-primary)' : 'var(--color-text-secondary)', fontWeight: activeChannel === ch.id ? 600 : 400 }}>
                <span className="text-base">{ch.icon}</span>
                <span className="text-sm flex-1">{ch.name}</span>
              </button>
            ))}
          </div>
          <div className="mt-5 pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
            <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
              <Users size={12} />
              {memberCount !== null ? `${memberCount} members` : '—'}
            </div>
          </div>
        </motion.div>

        {/* Posts Feed */}
        <div className="lg:col-span-3 space-y-4">
          {/* New Post */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4"
            style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
            <div className="flex gap-3">
              <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center text-sm font-bold text-white"
                style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)' }}>
                {user?.email?.[0]?.toUpperCase() ?? '?'}
              </div>
              <div className="flex-1 flex gap-2">
                <input type="text" value={newPostContent} onChange={e => setNewPostContent(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handlePost()}
                  placeholder={`Share something in #${activeChannel}...`}
                  disabled={isSubmitting} className="clay-input flex-1 py-2" />
                <button onClick={handlePost} disabled={isSubmitting || !newPostContent.trim()} className="btn-primary px-4 py-2 text-sm gap-2 disabled:opacity-50">
                  {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  <span className="hidden sm:inline">Post</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Posts */}
          {loading ? (
            <div className="flex justify-center p-10"><Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-primary)' }} /></div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}>
              <MessageSquare size={28} className="mx-auto mb-3" style={{ color: 'var(--color-text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No posts yet. Be the first!</p>
            </div>
          ) : (
            posts.map((post, i) => (
              <motion.div key={post.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="p-5"
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: `1.5px solid ${post.pinned ? 'rgba(245,158,11,0.3)' : 'var(--color-border)'}`, boxShadow: 'var(--shadow-2)' }}>
                {post.pinned && (
                  <div className="flex items-center gap-1 text-xs font-semibold mb-3 pb-3" style={{ color: '#B45309', borderBottom: '1px solid var(--color-border)' }}>
                    <Pin size={11} /> Pinned
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center text-sm font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)' }}>
                    {post.author?.full_name?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{post.author?.full_name || 'Anonymous'}</span>
                      <span className="text-xs px-1.5 py-0.5" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-full)' }}>Lv.{post.author?.level || 1}</span>
                      <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</span>
                    </div>
                    <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-text-secondary)' }}>{post.content}</p>
                    <div className="flex flex-wrap items-center gap-3">
                      {[
                        { icon: ThumbsUp, label: post.likes_count, liked: userLikes.has(post.id), action: () => toggleLike(post.id), activeColor: 'var(--color-danger)' },
                        { icon: MessageCircle, label: post.comments_count, liked: false, action: () => {}, activeColor: 'var(--color-primary)' },
                        { icon: Share2, label: 'Share', liked: false, action: () => {}, activeColor: 'var(--color-primary)' },
                      ].map(({ icon: Icon, label, liked, action, activeColor }, idx) => (
                        <button key={idx} onClick={action} className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition-all duration-150"
                          style={{ background: liked ? `${activeColor}10` : 'var(--color-surface-secondary)', color: liked ? activeColor : 'var(--color-text-muted)', borderRadius: 'var(--radius-full)', border: `1px solid ${liked ? `${activeColor}25` : 'var(--color-border)'}` }}>
                          <Icon size={13} style={{ fill: liked ? activeColor : 'transparent' }} /> {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
