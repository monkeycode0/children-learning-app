import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Construction } from 'lucide-react';

/**
 * 互动游戏页面组件（开发中）
 */
const InteractiveGames: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-100 to-blue-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 顶部导航 */}
        <button
          onClick={() => navigate('/home')}
          className="flex items-center bg-white/80 hover:bg-white text-gray-700 px-4 py-2 rounded-2xl shadow-lg transition-all mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          返回主页
        </button>

        {/* 开发中提示 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-2xl p-12 text-center"
        >
          <div className="text-8xl mb-6">🎮</div>
          <Construction className="w-16 h-16 text-teal-500 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-4">趣味游戏</h1>
          <p className="text-gray-600 text-lg mb-8">这个模块正在开发中，敬请期待！</p>
          
          <div className="bg-teal-50 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-teal-800 mb-4">即将推出：</h3>
            <ul className="text-left text-teal-700 space-y-2">
              <li>• 单词配对游戏</li>
              <li>• 听力选择题</li>
              <li>• 图片分类游戏</li>
              <li>• 记忆翻牌游戏</li>
              <li>• 拼写挑战</li>
              <li>• 计时答题模式</li>
            </ul>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default InteractiveGames;