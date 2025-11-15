import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';

/**
 * 奖励类型定义
 */
interface Reward {
  id: string;
  reward_type: string;
  reward_name: string;
  reward_icon: string;
  points_value: number;
  earned_at: string;
  module_type: string;
}

/**
 * 奖励展示页面组件
 * 显示获得的奖励和学习成就
 */
const RewardsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, currentChild } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [totalStars, setTotalStars] = useState(0);
  const [totalStickers, setTotalStickers] = useState(0);
  const [totalTrophies, setTotalTrophies] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'child') {
      navigate('/welcome');
      return;
    }
    fetchRewards();
  }, [user, navigate]);

  /**
   * 获取奖励数据
   */
  const fetchRewards = async () => {
    try {
      setLoading(true);
      
      // 获取奖励列表
      const { data: rewardsData } = await supabase
        .from('rewards')
        .select('*')
        .eq('child_id', currentChild?.id)
        .order('earned_at', { ascending: false });

      if (rewardsData) {
        setRewards(rewardsData);
        
        // 统计各类奖励
        const stars = rewardsData.filter(r => r.reward_type === 'star').length;
        const stickers = rewardsData.filter(r => r.reward_type === 'sticker').length;
        const trophies = rewardsData.filter(r => r.reward_type === 'trophy').length;
        
        setTotalStars(stars);
        setTotalStickers(stickers);
        setTotalTrophies(trophies);
      }
    } catch (error) {
      console.error('获取奖励失败:', error);
      toast.error('获取奖励失败！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
    } finally {
      setLoading(false);
    }
  };

  /**
   * 获取奖励图标
   */
  const getRewardIcon = (type: string) => {
    switch (type) {
      case 'star': return '⭐';
      case 'sticker': return '🎨';
      case 'trophy': return '🏆';
      default: return '🎁';
    }
  };

  /**
   * 获取奖励颜色
   */
  const getRewardColor = (type: string) => {
    switch (type) {
      case 'star': return 'from-yellow-400 to-orange-400';
      case 'sticker': return 'from-pink-400 to-purple-400';
      case 'trophy': return 'from-amber-400 to-yellow-600';
      default: return 'from-blue-400 to-purple-400';
    }
  };

  /**
   * 获取模块图标
   */
  const getModuleIcon = (moduleType: string) => {
    switch (moduleType) {
      case 'alphabet': return '🔤';
      case 'numbers': return '🔢';
      case 'colors': return '🎨';
      case 'animals': return '🦁';
      case 'objects': return '🏠';
      case 'games': return '🎮';
      default: return '📚';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-purple-600 text-xl">加载奖励中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-pink-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 顶部导航 */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate('/home')}
            className="flex items-center bg-white/80 hover:bg-white text-gray-700 px-4 py-2 rounded-2xl shadow-lg transition-all"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            返回主页
          </button>
          
          <h1 className="text-3xl font-bold text-gray-800">我的奖励</h1>
          
          <div className="w-10"></div> {/* 占位用 */}
        </div>

        {/* 奖励统计 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-yellow-400 to-orange-400 rounded-3xl p-6 shadow-2xl text-white text-center"
          >
            <div className="text-6xl mb-4">⭐</div>
            <h3 className="text-2xl font-bold mb-2">星星</h3>
            <p className="text-4xl font-bold">{totalStars}</p>
            <p className="text-sm opacity-90">学习奖励</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-pink-400 to-purple-400 rounded-3xl p-6 shadow-2xl text-white text-center"
          >
            <div className="text-6xl mb-4">🎨</div>
            <h3 className="text-2xl font-bold mb-2">贴纸</h3>
            <p className="text-4xl font-bold">{totalStickers}</p>
            <p className="text-sm opacity-90">特殊成就</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileHover={{ scale: 1.05 }}
            className="bg-gradient-to-br from-amber-400 to-yellow-600 rounded-3xl p-6 shadow-2xl text-white text-center"
          >
            <div className="text-6xl mb-4">🏆</div>
            <h3 className="text-2xl font-bold mb-2">奖杯</h3>
            <p className="text-4xl font-bold">{totalTrophies}</p>
            <p className="text-sm opacity-90">重大成就</p>
          </motion.div>
        </div>

        {/* 奖励列表 */}
        <div className="bg-white rounded-3xl shadow-2xl p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">最新奖励</h2>
          
          {rewards.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🎁</div>
              <p className="text-gray-600 text-lg">还没有获得奖励，快去学习和游戏吧！</p>
              <button
                onClick={() => navigate('/home')}
                className="mt-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-3 rounded-2xl font-bold transition-all"
              >
                开始学习
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rewards.map((reward, index) => (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  className={`bg-gradient-to-br ${getRewardColor(reward.reward_type)} rounded-2xl p-4 text-white shadow-lg`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-3xl">{getRewardIcon(reward.reward_type)}</div>
                    <div className="text-2xl">{getModuleIcon(reward.module_type)}</div>
                  </div>
                  
                  <h4 className="font-bold text-lg mb-2">{reward.reward_name}</h4>
                  
                  <div className="flex justify-between items-center text-sm opacity-90">
                    <span>+{reward.points_value} 分</span>
                    <span>{new Date(reward.earned_at).toLocaleDateString()}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* 成就里程碑 */}
        {totalStars > 0 && (
          <div className="mt-8 bg-white rounded-3xl shadow-2xl p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">学习里程碑</h2>
            
            <div className="space-y-4">
              {/* 星星里程碑 */}
              <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-2xl">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">⭐</div>
                  <span className="font-bold text-gray-700">星星收集者</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="bg-yellow-200 rounded-full h-3 w-32">
                    <div 
                      className="bg-yellow-500 rounded-full h-3 transition-all duration-500"
                      style={{ width: `${Math.min((totalStars / 50) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold text-yellow-600">{totalStars}/50</span>
                </div>
              </div>

              {/* 学习模块里程碑 */}
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-2xl">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">📚</div>
                  <span className="font-bold text-gray-700">学习达人</span>
                </div>
                <div className="text-sm font-bold text-blue-600">
                  已解锁 {Math.floor(totalStars / 5)} 个模块
                </div>
              </div>

              {/* 连续学习里程碑 */}
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-2xl">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🔥</div>
                  <span className="font-bold text-gray-700">学习热情</span>
                </div>
                <div className="text-sm font-bold text-green-600">
                  获得 {totalStars} 颗星星
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 鼓励信息 */}
        <div className="text-center mt-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-r from-purple-400 to-pink-400 rounded-3xl p-6 text-white inline-block"
          >
            <div className="text-3xl mb-2">🌟</div>
            <p className="font-bold text-lg">继续加油！每一点进步都值得庆祝！</p>
            <p className="opacity-90">坚持学习，你会变得越来越棒！</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default RewardsPage;