-- Gamification Tables for PrepQuest

-- 1. Store Items
CREATE TABLE IF NOT EXISTS public.store_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    price INT NOT NULL DEFAULT 0,
    icon TEXT,
    type TEXT NOT NULL DEFAULT 'avatar', -- avatar, banner, title
    rarity TEXT NOT NULL DEFAULT 'common', -- common, rare, epic, legendary
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. User Inventory
CREATE TABLE IF NOT EXISTS public.user_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_id UUID REFERENCES public.store_items(id) ON DELETE CASCADE,
    equipped BOOLEAN DEFAULT FALSE,
    purchased_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, item_id)
);

-- 3. Skill Nodes
CREATE TABLE IF NOT EXISTS public.skill_nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    level_required INT DEFAULT 1,
    xp_cost INT DEFAULT 0,
    icon TEXT,
    parent_node_id UUID REFERENCES public.skill_nodes(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. User Skills (Unlocked skills)
CREATE TABLE IF NOT EXISTS public.user_skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    skill_id UUID REFERENCES public.skill_nodes(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, skill_id)
);

-- 5. Battles (Match history)
CREATE TABLE IF NOT EXISTS public.battles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player1_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    player2_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    winner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'completed', -- pending, active, completed
    type TEXT NOT NULL DEFAULT '1v1',
    wager INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.store_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.battles ENABLE ROW LEVEL SECURITY;

-- Public read access for store items and skill nodes
CREATE POLICY "Store items are viewable by everyone" ON public.store_items FOR SELECT USING (true);
CREATE POLICY "Skill nodes are viewable by everyone" ON public.skill_nodes FOR SELECT USING (true);

-- User inventory policies
CREATE POLICY "Users can view own inventory" ON public.user_inventory FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own inventory" ON public.user_inventory FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own inventory" ON public.user_inventory FOR UPDATE USING (auth.uid() = user_id);

-- User skills policies
CREATE POLICY "Users can view own skills" ON public.user_skills FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own skills" ON public.user_skills FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Battles policies
CREATE POLICY "Users can view battles they are in" ON public.battles FOR SELECT USING (auth.uid() = player1_id OR auth.uid() = player2_id);
CREATE POLICY "Users can insert battles" ON public.battles FOR INSERT WITH CHECK (auth.uid() = player1_id OR auth.uid() = player2_id);

-- Insert some default store items
INSERT INTO public.store_items (name, description, price, type, rarity, icon) VALUES 
('Neon Avatar', 'A glowing neon border for your avatar', 500, 'avatar', 'rare', '✨'),
('Golden Crown', 'Show everyone who the boss is', 1500, 'avatar', 'legendary', '👑'),
('Speedster Title', 'Title for quick thinkers', 300, 'title', 'common', '⚡')
ON CONFLICT DO NOTHING;

-- Insert some default skill nodes
INSERT INTO public.skill_nodes (title, description, category, level_required, xp_cost, icon) VALUES
('Basic Math', 'Unlock easy aptitude questions', 'aptitude', 1, 0, '📐'),
('Advanced Logic', 'Unlock hard reasoning patterns', 'reasoning', 5, 1000, '🧠'),
('Data Structures', 'Master arrays and linked lists', 'coding', 3, 500, '💻')
ON CONFLICT DO NOTHING;
