import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, BookOpen, Users } from 'lucide-react';
import { toast } from 'sonner';

/**
 * 欢迎页面组件
 * 应用启动页面，包含欢迎动画和角色选择
 */
const WelcomePage: React.FC = () => {
  const navigate = useNavigate();
  const [showRoleSelection, setShowRoleSelection] = useState(false);

  useEffect(() => {
    // 3秒后显示角色选择
    const timer = setTimeout(() => {
      setShowRoleSelection(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  /**
   * 处理角色选择
   */
  const handleRoleSelect = (role: 'parent' | 'child') => {
    if (role === 'parent') {
      navigate('/parent/login');
    } else {
      // 检查是否有已登录的家长
      const hasParent = localStorage.getItem('parent_token');
      if (hasParent) {
        navigate('/child/select');
      } else {
        toast.error('需要家长先登录哦！', {
          style: {
            background: '#ff6b6b',
            color: '#fff'
          }
        });
        navigate('/parent/login');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200 flex items-center justify-center p-4">
      <div className="text-center">
        {/* 欢迎动画 */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="mb-8"
        >
          <div className="relative inline-block">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-8xl mb-4"
            >
              📚
            </motion.div>
            <motion.div
              animate={{ y: [-10, 10, -10] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -top-4 -right-4 text-4xl"
            >
              ⭐
            </motion.div>
            <motion.div
              animate={{ y: [10, -10, 10] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="absolute -bottom-4 -left-4 text-4xl"
            >
              🌟
            </motion.div>
          </div>
        </motion.div>

        <motion.h1
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="text-6xl font-bold text-white mb-4 drop-shadow-lg"
        >
          英语小天才
        </motion.h1>

        <motion.p
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="text-2xl text-white mb-8 drop-shadow-md"
        >
          让学习变得有趣又简单！ 🎉
        </motion.p>

        {/* 角色选择 */}
        {showRoleSelection && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <h2 className="text-3xl font-bold text-white drop-shadow-lg mb-6">
              你是谁呀？
            </h2>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              {/* 儿童选择 */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleRoleSelect('child')}
                className="bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white font-bold py-6 px-8 rounded-3xl shadow-2xl transition-all duration-300 flex flex-col items-center space-y-3 min-w-48"
              >
                <div className="text-5xl">👶</div>
                <div className="text-xl font-bold">我是小朋友</div>
                <div className="text-sm opacity-90">我要学习英语！</div>
              </motion.button>

              {/* 家长选择 */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleRoleSelect('parent')}
                className="bg-gradient-to-r from-purple-400 to-pink-500 hover:from-purple-500 hover:to-pink-600 text-white font-bold py-6 px-8 rounded-3xl shadow-2xl transition-all duration-300 flex flex-col items-center space-y-3 min-w-48"
              >
                <div className="text-5xl">👨‍👩‍👧‍👦</div>
                <div className="text-xl font-bold">我是家长</div>
                <div className="text-sm opacity-90">我要查看学习报告</div>
              </motion.button>
            </div>

            {/* 特色功能展示 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto"
            >
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 text-center">
                <Sparkles className="w-8 h-8 text-yellow-300 mx-auto mb-2" />
                <div className="text-white font-bold text-lg">有趣的学习</div>
                <div className="text-white/80 text-sm">动画和游戏</div>
              </div>
              
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 text-center">
                <BookOpen className="w-8 h-8 text-blue-300 mx-auto mb-2" />
                <div className="text-white font-bold text-lg">丰富的内容</div>
                <div className="text-white/80 text-sm">字母数字颜色</div>
              </div>
              
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 text-center">
                <Users className="w-8 h-8 text-pink-300 mx-auto mb-2" />
                <div className="text-white font-bold text-lg">家长陪伴</div>
                <div className="text-white/80 text-sm">安全的学习环境</div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* 加载动画 */}
        {!showRoleSelection && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="inline-block"
          >
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full"></div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default WelcomePage;