-- 添加 daily_time_limit 列到 children 表
ALTER TABLE public.children 
ADD COLUMN daily_time_limit INTEGER DEFAULT 30;  -- 默认30分钟

-- 添加学习进度相关字段
ALTER TABLE public.children 
ADD COLUMN total_study_time INTEGER DEFAULT 0,      -- 总学习时长（分钟）
ADD COLUMN last_study_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN streak_days INTEGER DEFAULT 0;          -- 连续学习天数