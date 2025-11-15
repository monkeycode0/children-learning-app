import { createClient } from '@supabase/supabase-js';

/**
 * Supabase配置
 * 注意：在生产环境中，这些配置应该来自环境变量
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

/**
 * Supabase客户端实例
 * 用于与后端服务进行交互
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * 数据库表名常量
 */
export const TABLES = {
  PARENTS: 'parents',
  CHILDREN: 'children',
  LEARNING_MODULES: 'learning_modules',
  LEARNING_PROGRESS: 'learning_progress',
  REWARDS: 'rewards',
  GAME_SCORES: 'game_scores'
} as const;

/**
 * 学习模块类型
 */
export const MODULE_TYPES = {
  ALPHABET: 'alphabet',
  NUMBERS: 'numbers',
  COLORS: 'colors',
  ANIMALS: 'animals',
  OBJECTS: 'objects'
} as const;

/**
 * 奖励类型
 */
export const REWARD_TYPES = {
  STICKER: 'sticker',
  STAR: 'star',
  TROPHY: 'trophy'
} as const;