import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, BookOpen, Award, TrendingUp, Settings } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';

/**
 * 学习报告数据类型定义
 */
interface LearningReport {
  totalStars: number;
  totalTime: number;
  completedModules: number;
  totalSessions: number;
  averageScore: number;
  lastActive: string;
}

/**
 * 模块进度类型定义
 */
interface ModuleProgress {
  module_type: string;
  completion_percentage: number;
  total_sessions: number;
  total_time_minutes: number;
  last_accessed: string;
}

/**
 * 家长监控面板组件
 * 显示孩子的学习报告和进度统计
 */
const ParentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [report, setReport] = useState<LearningReport | null>(null);
  const [moduleProgress, setModuleProgress] = useState<ModuleProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'parent') {
      navigate('/parent/login');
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
      
      // 获取孩子的学习进度
      const { data: childrenData } = await supabase
        .from('children')
        .select('*')
        .eq('parent_id', user?.id);

      if (childrenData && childrenData.length > 0) {
        const childId = childrenData[0].id;
        
        // 获取总体学习报告
        const { data: progressData } = await supabase
          .from('learning_progress')
          .select('*')
          .eq('child_id', childId);

        // 获取奖励数据
        const { data: rewardsData } = await supabase
          .from('rewards')
          .select('*')
          .eq('child_id', childId);

        // 计算总体统计
        const totalStars = rewardsData?.filter(r => r.reward_type === 'star').length || 0;
        const totalTime = progressData?.reduce((sum, p) => sum + (p.total_time_minutes || 0), 0) || 0;
        const completedModules = progressData?.filter(p => p.completion_percentage === 100).length || 0;
        const totalSessions = progressData?.reduce((sum, p) => sum + (p.total_sessions || 0), 0) || 0;
        const averageScore = progressData && progressData.length > 0 
          ? Math.round(progressData.reduce((sum, p) => sum + p.completion_percentage, 0) / progressData.length)
          : 0;
        const lastActive = progressData && progressData.length > 0
          ? new Date(Math.max(...progressData.map(p => new Date(p.last_accessed).getTime()))).toLocaleDateString()
          : '暂无记录';

        setReport({
          totalStars,
          totalTime,
          completedModules,
          totalSessions,
          averageScore,
          lastActive
        });

        setModuleProgress(progressData || []);
      }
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

  /**
   * 获取模块名称
   */
  const getModuleName = (moduleType: string) => {
    switch (moduleType) {
      case 'alphabet': return '字母学习';
      case 'numbers': return '数字学习';
      case 'colors': return '颜色学习';
      case 'animals': return '动物学习';
      case 'objects': return '日常用品';
      case 'games': return '趣味游戏';
      default: return '其他';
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
      <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-blue-600 text-xl">加载数据中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* 顶部导航 */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">家长监控面板</h1>
          <button
            onClick={handleLogout}
            className="flex items-center bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-2xl shadow-lg transition-all"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            退出登录
          </button>
        </div>

        {/* 欢迎信息 */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="text-4xl">👨‍👩‍👧‍👦</div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">欢迎回来，{user?.name}！</h2>
              <p className="text-gray-600">以下是孩子的学习情况报告</p>
            </div>
          </div>
        </div>

        {/* 学习概览 */}
        {report && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              whileHover={{ scale: 1.05 }}
              className="bg-gradient-to-br from-yellow-400 to-orange-400 rounded-3xl p-6 shadow-2xl text-white text-center"
            >
              <Award className="w-8 h-8 mx-auto mb-3" />
              <h3 className="text-lg font-bold mb-2">获得星星</h3>
              <p className="text-3xl font-bold">{report.totalStars}</p>
              <p className="text-sm opacity-90">学习奖励</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              whileHover={{ scale: 1.05 }}
              className="bg-gradient-to-br from-blue-400 to-cyan-400 rounded-3xl p-6 shadow-2xl text-white text-center"
            >
              <Clock className="w-8 h-8 mx-auto mb-3" />
              <h3 className="text-lg font-bold mb-2">学习时长</h3>
              <p className="text-3xl font-bold">{report.totalTime}</p>
              <p className="text-sm opacity-90">分钟</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              whileHover={{ scale: 1.05 }}
              className="bg-gradient-to-br from-green-400 to-emerald-400 rounded-3xl p-6 shadow-2xl text-white text-center"
            >
              <Award className="w-8 h-8 mx-auto mb-3" />
              <h3 className="text-lg font-bold mb-2">完成模块</h3>
              <p className="text-3xl font-bold">{report.completedModules}</p>
              <p className="text-sm opacity-90">个模块</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              whileHover={{ scale: 1.05 }}
              className="bg-gradient-to-br from-purple-400 to-pink-400 rounded-3xl p-6 shadow-2xl text-white text-center"
            >
              <TrendingUp className="w-8 h-8 mx-auto mb-3" />
              <h3 className="text-lg font-bold mb-2">平均分数</h3>
              <p className="text-3xl font-bold">{report.averageScore}%</p>
              <p className="text-sm opacity-90">掌握程度</p>
            </motion.div>
          </div>
        )}

        {/* 模块进度详情 */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 mb-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <BookOpen className="w-6 h-6 mr-3 text-blue-500" />
            学习模块进度
          </h3>
          
          {moduleProgress.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">📚</div>
              <p className="text-gray-600 text-lg">孩子还没有开始学习，快去鼓励他/她吧！</p>
            </div>
          ) : (
            <div className="space-y-4">
              {moduleProgress.map((module, index) => (
                <motion.div
                  key={module.module_type}
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gray-50 rounded-2xl p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">{getModuleIcon(module.module_type)}</div>
                      <div>
                        <h4 className="font-bold text-gray-800">{getModuleName(module.module_type)}</h4>
                        <p className="text-sm text-gray-600">
                          学习 {module.total_sessions} 次，用时 {module.total_time_minutes} 分钟
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">{module.completion_percentage}%</p>
                      <p className="text-xs text-gray-500">
                        最后学习：{new Date(module.last_accessed).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-blue-400 to-purple-400 rounded-full h-3 transition-all duration-500"
                      style={{ width: `${module.completion_percentage}%` }}
                    ></div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* 学习建议 */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 mb-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <Settings className="w-6 h-6 mr-3 text-green-500" />
            学习建议
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-green-50 rounded-2xl p-4">
              <h4 className="font-bold text-green-800 mb-2">📈 学习表现</h4>
              <ul className="text-green-700 space-y-1 text-sm">
                <li>• 孩子的平均分数是 {report?.averageScore || 0}%，表现{(report?.averageScore || 0) >= 80 ? '优秀' : (report?.averageScore || 0) >= 60 ? '良好' : '需要加强'}</li>
                <li>• 已完成 {report?.completedModules || 0} 个学习模块</li>
                <li>• 最近活跃时间：{report?.lastActive}</li>
              </ul>
            </div>
            
            <div className="bg-blue-50 rounded-2xl p-4">
              <h4 className="font-bold text-blue-800 mb-2">💡 改进建议</h4>
              <ul className="text-blue-700 space-y-1 text-sm">
                <li>• 建议每天学习15-30分钟，保持学习的连续性</li>
                <li>• 可以和孩子一起复习已学过的内容</li>
                <li>• 多鼓励孩子，每一点进步都值得表扬</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('/home')}
            className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8 py-4 rounded-2xl font-bold shadow-lg transition-all"
          >
            进入学习模式
          </button>
          
          <button
            onClick={fetchLearningData}
            className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white px-8 py-4 rounded-2xl font-bold shadow-lg transition-all"
          >
            刷新数据
          </button>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;