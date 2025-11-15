import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Trophy, Clock, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';

/**
 * 学习模块类型定义
 */
interface LearningModule {
  id: string;
  type: string;
  name: string;
  icon: string;
  color: string;
  progress: number;
  totalStars: number;
}

/**
 * 学习主页组件
 * 显示学习模块选择和进度概览
 */
const LearningHome: React.FC = () => {
  const navigate = useNavigate();
  const { user, currentChild, logout } = useAuth();
  const [modules, setModules] = useState<LearningModule[]>([]);
  const [totalStars, setTotalStars] = useState(0);
  const [todayTime, setTodayTime] = useState(0);
  const [loading, setLoading] = useState(true);

  // 学习模块配置
  const moduleConfig = [
    { type: 'alphabet', name: '字母学习', icon: '🔤', color: 'from-red-400 to-pink-500' },
    { type: 'numbers', name: '数字学习', icon: '🔢', color: 'from-blue-400 to-cyan-500' },
    { type: 'colors', name: '颜色学习', icon: '🎨', color: 'from-green-400 to-emerald-500' },
    { type: 'animals', name: '动物学习', icon: '🦁', color: 'from-yellow-400 to-orange-500' },
    { type: 'objects', name: '物品学习', icon: '🏠', color: 'from-purple-400 to-indigo-500' },
    { type: 'games', name: '趣味游戏', icon: '🎮', color: 'from-teal-400 to-blue-500' }
  ];

  useEffect(() => {
    if (!user || user.role !== 'child') {
      navigate('/welcome');
      return;
    }
    fetchLearningData();
  }, [user, navigate]);

  /**
   * 获取学习数据
   */
  const fetchLearningData = async () => {
    try {
      setLoading(true);
      
      // 获取学习进度
      const { data: progressData } = await supabase
        .from('learning_progress')
        .select('*')
        .eq('child_id', currentChild?.id);

      // 获取奖励数据
      const { data: rewardsData } = await supabase
        .from('rewards')
        .select('*')
        .eq('child_id', currentChild?.id);

      // 获取今日学习时间
      const today = new Date().toISOString().split('T')[0];
      const { data: todayData } = await supabase
        .from('learning_progress')
        .select('total_time_minutes')
        .eq('child_id', currentChild?.id)
        .gte('last_accessed', today);

      // 计算总星星数
      const stars = rewardsData?.filter(r => r.reward_type === 'star').length || 0;
      setTotalStars(stars);

      // 计算今日学习时间
      const todayMinutes = todayData?.reduce((sum, item) => sum + (item.total_time_minutes || 0), 0) || 0;
      setTodayTime(todayMinutes);

      // 构建模块数据
      const modulesData = moduleConfig.map(config => {
        const progress = progressData?.find(p => p.module_id === config.type);
        const moduleStars = rewardsData?.filter(r => r.module_type === config.type && r.reward_type === 'star').length || 0;
        
        return {
          id: config.type,
          type: config.type,
          name: config.name,
          icon: config.icon,
          color: config.color,
          progress: progress?.completion_percentage || 0,
          totalStars: moduleStars
        };
      });

      setModules(modulesData);
    } catch (error) {
      console.error('获取学习数据失败:', error);
      toast.error('获取学习数据失败！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
    } finally {
      setLoading(false);
    }
  };

  /**
   * 处理模块点击
   */
  const handleModuleClick = (moduleType: string) => {
    if (moduleType === 'games') {
      navigate('/games');
    } else {
      navigate(`/learning/${moduleType}`);
    }
  };

  /**
   * 处理登出
   */
  const handleLogout = async () => {
    try {
      await logout();
      toast.success('已安全退出！', {
        style: { background: '#4ecdc4', color: '#fff' }
      });
      navigate('/welcome');
    } catch (error) {
      toast.error('退出失败，请重试！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-100 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-blue-600 text-xl">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-orange-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 顶部导航 */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <div className="text-4xl">{currentChild?.avatar_url}</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">你好，{currentChild?.nickname}！</h1>
              <p className="text-gray-600">今天想学习什么呢？</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/rewards')}
              className="bg-yellow-400 hover:bg-yellow-500 text-white p-3 rounded-2xl shadow-lg transition-all"
            >
              <Trophy className="w-6 h-6" />
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-400 hover:bg-red-500 text-white p-3 rounded-2xl shadow-lg transition-all"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* 统计信息 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-white rounded-2xl p-4 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">总星星数</p>
                <p className="text-2xl font-bold text-yellow-600">{totalStars}</p>
              </div>
              <Star className="w-8 h-8 text-yellow-500" />
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-white rounded-2xl p-4 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">今日学习</p>
                <p className="text-2xl font-bold text-blue-600">{todayTime}分钟</p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-white rounded-2xl p-4 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">总体进度</p>
                <p className="text-2xl font-bold text-green-600">
                  {Math.round(modules.reduce((sum, m) => sum + m.progress, 0) / modules.length)}%
                </p>
              </div>
              <Trophy className="w-8 h-8 text-green-500" />
            </div>
          </motion.div>
        </div>

        {/* 学习模块 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module, index) => (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05, rotate: 2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleModuleClick(module.type)}
              className={`bg-gradient-to-br ${module.color} rounded-3xl p-6 shadow-2xl cursor-pointer hover:shadow-3xl transition-all duration-300 text-white`}
            >
              <div className="text-center">
                <div className="text-6xl mb-4">{module.icon}</div>
                <h3 className="text-2xl font-bold mb-2">{module.name}</h3>
                
                {/* 进度条 */}
                <div className="bg-white/30 rounded-full h-3 mb-2">
                  <div
                    className="bg-white rounded-full h-3 transition-all duration-500"
                    style={{ width: `${module.progress}%` }}
                  ></div>
                </div>
                <p className="text-white/90 text-sm">{module.progress}% 完成</p>
                
                {/* 星星显示 */}
                {module.totalStars > 0 && (
                  <div className="flex justify-center items-center mt-2">
                    <Star className="w-4 h-4 text-yellow-300 mr-1" />
                    <span className="text-sm">{module.totalStars}</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* 底部提示 */}
        <div className="text-center mt-12">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="bg-white/80 rounded-2xl p-6 inline-block"
          >
            <div className="text-2xl mb-2">🌟</div>
            <p className="text-gray-700 font-bold text-lg">每天学习一点点，进步看得见！</p>
            <p className="text-gray-600">完成每个模块都能获得星星奖励哦～</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LearningHome;