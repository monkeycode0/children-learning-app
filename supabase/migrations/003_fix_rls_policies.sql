-- 修复 parents 表的 RLS 策略
-- 删除现有的策略
DROP POLICY IF EXISTS "用户只能查看自己的家长信息" ON public.parents;

-- 创建新的策略：允许注册用户插入自己的信息
CREATE POLICY "允许注册用户插入自己的家长信息" ON public.parents
    FOR INSERT WITH CHECK (auth.uid() = id);

-- 创建查询策略：用户只能查看自己的信息
CREATE POLICY "用户只能查看自己的家长信息" ON public.parents
    FOR SELECT USING (auth.uid() = id);

-- 创建更新策略：用户只能更新自己的信息
CREATE POLICY "用户只能更新自己的家长信息" ON public.parents
    FOR UPDATE USING (auth.uid() = id);

-- 创建删除策略：用户只能删除自己的信息
CREATE POLICY "用户只能删除自己的家长信息" ON public.parents
    FOR DELETE USING (auth.uid() = id);

-- 修复其他表的 RLS 策略
-- 删除现有的策略
DROP POLICY IF EXISTS "家长只能查看自己孩子的信息" ON public.children;
DROP POLICY IF EXISTS "学习模块对所有用户可见" ON public.learning_modules;
DROP POLICY IF EXISTS "家长只能查看自己孩子的学习进度" ON public.learning_progress;
DROP POLICY IF EXISTS "家长只能查看自己孩子的奖励" ON public.rewards;
DROP POLICY IF EXISTS "家长只能查看自己孩子的游戏分数" ON public.game_scores;

-- 重新创建 children 表的策略
CREATE POLICY "家长只能查看自己孩子的信息" ON public.children
    FOR ALL USING (parent_id = auth.uid());

-- 重新创建 learning_modules 表的策略
CREATE POLICY "学习模块对所有用户可见" ON public.learning_modules
    FOR SELECT USING (true);

-- 重新创建 learning_progress 表的策略
CREATE POLICY "家长只能查看自己孩子的学习进度" ON public.learning_progress
    FOR ALL USING (
        child_id IN (SELECT id FROM public.children WHERE parent_id = auth.uid())
    );

-- 重新创建 rewards 表的策略
CREATE POLICY "家长只能查看自己孩子的奖励" ON public.rewards
    FOR ALL USING (
        child_id IN (SELECT id FROM public.children WHERE parent_id = auth.uid())
    );

-- 重新创建 game_scores 表的策略
CREATE POLICY "家长只能查看自己孩子的游戏分数" ON public.game_scores
    FOR ALL USING (
        child_id IN (SELECT id FROM public.children WHERE parent_id = auth.uid())
    );