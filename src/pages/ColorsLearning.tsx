import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, ArrowLeft, RotateCcw, Star, Palette } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

/**
 * 颜色数据
 */
const colorsData = [
  { color: 'Red', chinese: '红色', hex: '#FF6B6B', sound: '/sounds/red.mp3' },
  { color: 'Blue', chinese: '蓝色', hex: '#4ECDC4', sound: '/sounds/blue.mp3' },
  { color: 'Yellow', chinese: '黄色', hex: '#FFD93D', sound: '/sounds/yellow.mp3' },
  { color: 'Green', chinese: '绿色', hex: '#6BCF7F', sound: '/sounds/green.mp3' },
  { color: 'Orange', chinese: '橙色', hex: '#FFA500', sound: '/sounds/orange.mp3' },
  { color: 'Purple', chinese: '紫色', hex: '#A78BFA', sound: '/sounds/purple.mp3' },
  { color: 'Pink', chinese: '粉色', hex: '#F472B6', sound: '/sounds/pink.mp3' },
  { color: 'Brown', chinese: '棕色', hex: '#A0522D', sound: '/sounds/brown.mp3' },
  { color: 'Black', chinese: '黑色', hex: '#2D3748', sound: '/sounds/black.mp3' },
  { color: 'White', chinese: '白色', hex: '#FFFFFF', sound: '/sounds/white.mp3' }
];

/**
 * 颜色学习页面组件
 * 基础颜色的互动学习
 */
const ColorsLearning: React.FC = () => {
  const navigate = useNavigate();
  const { user, currentChild } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stars, setStars] = useState(0);
  const [learnedColors, setLearnedColors] = useState<string[]>([]);
  const [gameMode, setGameMode] = useState(false);
  const [gameQuestion, setGameQuestion] = useState<any>(null);
  const [gameOptions, setGameOptions] = useState<any[]>([]);

  useEffect(() => {
    if (!user || user.role !== 'child') {
      navigate('/welcome');
      return;
    }
    fetchProgress();
  }, [user, navigate]);

  /**
   * 获取学习进度
   */
  const fetchProgress = async () => {
    try {
      // 获取学习进度
      const { data: progressData } = await supabase
        .from('learning_progress')
        .select('*')
        .eq('child_id', currentChild?.id)
        .eq('module_type', 'colors')
        .single();

      // 获取奖励数据
      const { data: rewardsData } = await supabase
        .from('rewards')
        .select('*')
        .eq('child_id', currentChild?.id)
        .eq('module_type', 'colors')
        .eq('reward_type', 'star');

      if (rewardsData) {
        setStars(rewardsData.length);
      }

      if (progressData?.skill_scores) {
        const learned = Object.keys(progressData.skill_scores).filter(
          color => progressData.skill_scores[color] > 0
        );
        setLearnedColors(learned);
      }
    } catch (error) {
      console.error('获取进度失败:', error);
    }
  };

  /**
   * 播放颜色发音
   */
  const playSound = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.8;
      utterance.pitch = 1.2;
      speechSynthesis.speak(utterance);
    }
  };

  /**
   * 处理颜色点击
   */
  const handleColorClick = async () => {
    const currentColor = colorsData[currentIndex].color;
    
    // 播放发音
    playSound(currentColor);

    // 如果还没学会这个颜色，给予奖励
    if (!learnedColors.includes(currentColor)) {
      setStars(prev => prev + 1);
      setLearnedColors(prev => [...prev, currentColor]);
      
      // 保存学习进度
      try {
        const skillScores = learnedColors.reduce((acc, color) => {
          acc[color] = 1;
          return acc;
        }, {} as Record<string, number>);
        skillScores[currentColor] = 1;

        await supabase
          .from('learning_progress')
          .upsert({
            child_id: currentChild?.id,
            module_type: 'colors',
            completion_percentage: Math.round((learnedColors.length / 10) * 100),
            skill_scores: skillScores
          });

        // 添加星星奖励
        await supabase
          .from('rewards')
          .insert({
            child_id: currentChild?.id,
            reward_type: 'star',
            reward_name: `学会了颜色${currentColor}`,
            points_value: 1,
            module_type: 'colors'
          });

        toast.success(`太棒了！学会了颜色${currentColor}！`, {
          style: { background: '#4ecdc4', color: '#fff' }
        });
      } catch (error) {
        console.error('保存进度失败:', error);
      }
    }
  };

  /**
   * 开始配色游戏
   */
  const startColorGame = () => {
    // 随机选择一个已学会的颜色作为问题
    const availableColors = learnedColors.length > 0 ? learnedColors : colorsData.map(c => c.color);
    const questionColor = availableColors[Math.floor(Math.random() * availableColors.length)];
    const correctColor = colorsData.find(c => c.color === questionColor);
    
    // 生成选项（包含正确答案和3个干扰项）
    const wrongColors = colorsData.filter(c => c.color !== questionColor);
    const shuffledWrong = wrongColors.sort(() => 0.5 - Math.random()).slice(0, 3);
    const options = [correctColor, ...shuffledWrong].sort(() => 0.5 - Math.random());

    setGameQuestion(correctColor);
    setGameOptions(options);
    setGameMode(true);
    
    // 播放问题
    playSound(`Find ${questionColor}`);
  };

  /**
   * 处理游戏答案
   */
  const handleGameAnswer = (selectedColor: any) => {
    if (selectedColor.color === gameQuestion.color) {
      // 答对了
      toast.success('🎉 答对了！颜色配对成功！', {
        style: { background: '#4ecdc4', color: '#fff' }
      });
      setStars(prev => prev + 2);
      
      // 添加额外奖励
      supabase
        .from('rewards')
        .insert({
          child_id: currentChild?.id,
          reward_type: 'star',
          reward_name: `颜色配对游戏胜利`,
          points_value: 2,
          module_type: 'colors'
        });
    } else {
      // 答错了
      toast.error('再试试看！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
    }
    
    setTimeout(() => {
      setGameMode(false);
      setGameQuestion(null);
      setGameOptions([]);
    }, 1500);
  };

  /**
   * 切换到下一个颜色
   */
  const nextColor = () => {
    if (currentIndex < colorsData.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // 完成所有颜色学习
      toast.success('🎉 恭喜！你学会了所有颜色！', {
        style: { background: '#ffd93d', color: '#333' }
      });
    }
  };

  /**
   * 切换到上一个颜色
   */
  const prevColor = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  /**
   * 重新开始
   */
  const resetLearning = () => {
    setCurrentIndex(0);
    setGameMode(false);
    toast.success('重新开始学习！', {
      style: { background: '#4ecdc4', color: '#fff' }
    });
  };

  const currentColor = colorsData[currentIndex];
  const progress = Math.round((learnedColors.length / 10) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 to-emerald-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 顶部导航 */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate('/home')}
            className="flex items-center bg-white/80 hover:bg-white text-gray-700 px-4 py-2 rounded-2xl shadow-lg transition-all"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            返回主页
          </button>

          <div className="flex items-center space-x-4">
            <div className="bg-white/80 rounded-2xl px-4 py-2 shadow-lg">
              <div className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <span className="font-bold text-gray-700">{stars}</span>
              </div>
            </div>
            <div className="bg-white/80 rounded-2xl px-4 py-2 shadow-lg">
              <span className="text-gray-700 font-bold">{progress}%</span>
            </div>
          </div>
        </div>

        {/* 进度条 */}
        <div className="bg-white/80 rounded-2xl p-4 mb-6 shadow-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-700 font-bold">学习进度</span>
            <span className="text-gray-600">{currentIndex + 1} / 10</span>
          </div>
          <div className="bg-gray-200 rounded-full h-4">
            <div
              className="bg-gradient-to-r from-green-400 to-emerald-500 rounded-full h-4 transition-all duration-500"
              style={{ width: `${((currentIndex + 1) / 10) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* 游戏模式 */}
        {gameMode && gameQuestion && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl p-8 mb-6"
          >
            <h3 className="text-3xl font-bold text-center text-gray-800 mb-6">
              找出 {gameQuestion.chinese} ({gameQuestion.color})
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              {gameOptions.map((option, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleGameAnswer(option)}
                  className="aspect-square rounded-3xl shadow-lg transition-all"
                  style={{ backgroundColor: option.hex }}
                >
                  <div className="text-white font-bold text-lg">
                    {option.chinese}
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* 主要学习内容 */}
        {!gameMode && (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, scale: 0.8, x: 100 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.8, x: -100 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-3xl shadow-2xl p-8 mb-6"
            >
              <div className="text-center">
                {/* 颜色显示 */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="mb-8"
                >
                  <div
                    onClick={handleColorClick}
                    className={`w-48 h-48 mx-auto rounded-3xl shadow-2xl cursor-pointer hover:scale-105 transition-all duration-300 flex items-center justify-center`}
                    style={{ backgroundColor: currentColor.hex }}
                  >
                    <div className="text-white text-6xl">
                      <Palette className="w-16 h-16" />
                    </div>
                  </div>
                  <button
                    onClick={handleColorClick}
                    className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-6 py-3 rounded-2xl shadow-lg transition-all flex items-center mx-auto mt-6"
                  >
                    <Volume2 className="w-5 h-5 mr-2" />
                    点击听发音
                  </button>
                </motion.div>

                {/* 颜色名称 */}
                <div className="mb-8">
                  <h2 className="text-5xl font-bold text-gray-800 mb-4">
                    {currentColor.color}
                  </h2>
                  <h3 className="text-3xl font-bold text-gray-600">
                    {currentColor.chinese}
                  </h3>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        {/* 导航按钮 */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={prevColor}
            disabled={currentIndex === 0}
            className="bg-white/80 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-2xl shadow-lg transition-all font-bold text-gray-700"
          >
            ← 上一个
          </button>

          <div className="flex space-x-4">
            <button
              onClick={resetLearning}
              className="bg-white/80 hover:bg-white px-4 py-3 rounded-2xl shadow-lg transition-all flex items-center text-gray-700"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              重新开始
            </button>
            
            {learnedColors.length >= 3 && (
              <button
                onClick={startColorGame}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-3 rounded-2xl shadow-lg transition-all flex items-center"
              >
                <Palette className="w-5 h-5 mr-2" />
                配色游戏
              </button>
            )}
          </div>

          <button
            onClick={nextColor}
            disabled={currentIndex === colorsData.length - 1}
            className="bg-white/80 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-2xl shadow-lg transition-all font-bold text-gray-700"
          >
            下一个 →
          </button>
        </div>

        {/* 颜色预览 */}
        <div className="bg-white/80 rounded-2xl p-4">
          <h4 className="text-gray-700 font-bold mb-3 text-center">颜色表</h4>
          <div className="grid grid-cols-5 gap-3">
            {colorsData.map((color, index) => (
              <button
                key={color.color}
                onClick={() => {
                  setCurrentIndex(index);
                  setGameMode(false);
                }}
                className={`aspect-square rounded-xl transition-all ${
                  index === currentIndex
                    ? 'ring-4 ring-white scale-110 shadow-lg'
                    : learnedColors.includes(color.color)
                    ? 'ring-2 ring-green-400'
                    : 'hover:scale-105'
                }`}
                style={{ backgroundColor: color.hex }}
                title={color.chinese}
              >
                {index === currentIndex && (
                  <div className="w-full h-full flex items-center justify-center text-white font-bold text-xs">
                    {color.chinese.charAt(0)}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 学习提示 */}
        <div className="text-center mt-8">
          <div className="bg-white/80 rounded-2xl p-6 inline-block">
            <div className="text-2xl mb-2">💡</div>
            <p className="text-gray-700 font-bold text-lg">学习小贴士</p>
            <p className="text-gray-600">点击颜色块可以听到英文发音，学会3个颜色后可以玩配色游戏！</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorsLearning;