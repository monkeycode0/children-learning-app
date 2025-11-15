-- 创建家长表
CREATE TABLE IF NOT EXISTS public.parents (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    phone_number TEXT,
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建儿童表
CREATE TABLE IF NOT EXISTS public.children (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    parent_id UUID NOT NULL REFERENCES public.parents(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    avatar_url TEXT,
    age INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建学习模块表
CREATE TABLE IF NOT EXISTS public.learning_modules (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('alphabet', 'numbers', 'colors', 'animals', 'objects')),
    title TEXT NOT NULL,
    description TEXT,
    difficulty_level INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建学习进度表
CREATE TABLE IF NOT EXISTS public.learning_progress (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
    module_id UUID NOT NULL REFERENCES public.learning_modules(id) ON DELETE CASCADE,
    completed_items INTEGER DEFAULT 0,
    total_items INTEGER NOT NULL,
    accuracy_rate DECIMAL(5,2) DEFAULT 0.00,
    time_spent INTEGER DEFAULT 0, -- 秒数
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(child_id, module_id)
);

-- 创建奖励表
CREATE TABLE IF NOT EXISTS public.rewards (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('sticker', 'star', 'trophy')),
    title TEXT NOT NULL,
    description TEXT,
    icon_url TEXT,
    points INTEGER DEFAULT 0,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    module_id UUID REFERENCES public.learning_modules(id) ON DELETE SET NULL
);

-- 创建游戏分数表
CREATE TABLE IF NOT EXISTS public.game_scores (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
    game_type TEXT NOT NULL,
    score INTEGER NOT NULL,
    time_spent INTEGER DEFAULT 0, -- 秒数
    accuracy_rate DECIMAL(5,2) DEFAULT 0.00,
    played_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_children_parent_id ON public.children(parent_id);
CREATE INDEX IF NOT EXISTS idx_learning_progress_child_id ON public.learning_progress(child_id);
CREATE INDEX IF NOT EXISTS idx_learning_progress_module_id ON public.learning_progress(module_id);
CREATE INDEX IF NOT EXISTS idx_rewards_child_id ON public.rewards(child_id);
CREATE INDEX IF NOT EXISTS idx_game_scores_child_id ON public.game_scores(child_id);
CREATE INDEX IF NOT EXISTS idx_game_scores_played_at ON public.game_scores(played_at);

-- 创建更新时间的触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为需要自动更新 updated_at 的表创建触发器
CREATE TRIGGER update_parents_updated_at BEFORE UPDATE ON public.parents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_children_updated_at BEFORE UPDATE ON public.children
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_modules_updated_at BEFORE UPDATE ON public.learning_modules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_learning_progress_updated_at BEFORE UPDATE ON public.learning_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 启用行级安全
ALTER TABLE public.parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_scores ENABLE ROW LEVEL SECURITY;

-- 创建 RLS 策略
-- 家长只能查看和修改自己的信息
CREATE POLICY "用户只能查看自己的家长信息" ON public.parents
    FOR ALL USING (auth.uid() = id);

-- 家长只能查看和修改自己孩子的信息
CREATE POLICY "家长只能查看自己孩子的信息" ON public.children
    FOR ALL USING (parent_id = auth.uid());

-- 学习模块对所有认证用户可见
CREATE POLICY "学习模块对所有用户可见" ON public.learning_modules
    FOR SELECT USING (true);

-- 学习进度策略
CREATE POLICY "家长只能查看自己孩子的学习进度" ON public.learning_progress
    FOR ALL USING (
        child_id IN (SELECT id FROM public.children WHERE parent_id = auth.uid())
    );

-- 奖励策略
CREATE POLICY "家长只能查看自己孩子的奖励" ON public.rewards
    FOR ALL USING (
        child_id IN (SELECT id FROM public.children WHERE parent_id = auth.uid())
    );

-- 游戏分数策略
CREATE POLICY "家长只能查看自己孩子的游戏分数" ON public.game_scores
    FOR ALL USING (
        child_id IN (SELECT id FROM public.children WHERE parent_id = auth.uid())
    );

-- 授予权限给 anon 和 authenticated 角色
GRANT SELECT ON public.learning_modules TO anon, authenticated;
GRANT ALL ON public.parents TO anon, authenticated;
GRANT ALL ON public.children TO anon, authenticated;
GRANT ALL ON public.learning_progress TO anon, authenticated;
GRANT ALL ON public.rewards TO anon, authenticated;
GRANT ALL ON public.game_scores TO anon, authenticated;

-- 授予序列权限
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;