import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, ArrowLeft, RotateCcw, Star, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

/**
 * 数字数据（1-20）
 */
const numbersData = [
  { number: 1, word: 'One', image: '🍎', count: 1 },
  { number: 2, word: 'Two', image: '🐰', count: 2 },
  { number: 3, word: 'Three', image: '🌟', count: 3 },
  { number: 4, word: 'Four', image: '🦋', count: 4 },
  { number: 5, word: 'Five', image: '🖐️', count: 5 },
  { number: 6, word: 'Six', image: '🐛', count: 6 },
  { number: 7, word: 'Seven', image: '🌈', count: 7 },
  { number: 8, word: 'Eight', image: '🕷️', count: 8 },
  { number: 9, word: 'Nine', image: '🎈', count: 9 },
  { number: 10, word: 'Ten', image: '👦', count: 10 },
  { number: 11, word: 'Eleven', image: '🚗', count: 11 },
  { number: 12, word: 'Twelve', image: '🥚', count: 12 },
  { number: 13, word: 'Thirteen', image: '🍀', count: 13 },
  { number: 14, word: 'Fourteen', image: '🍫', count: 14 },
  { number: 15, word: 'Fifteen', image: '🍭', count: 15 },
  { number: 16, word: 'Sixteen', image: '🍰', count: 16 },
  { number: 17, word: 'Seventeen', image: '🌺', count: 17 },
  { number: 18, word: 'Eighteen', image: '🐠', count: 18 },
  { number: 19, word: 'Nineteen', image: '🍄', count: 19 },
  { number: 20, word: 'Twenty', image: '🎂', count: 20 }
];

/**
 * 数字学习页面组件
 * 1-20数字的互动学习
 */
const NumbersLearning: React.FC = () => {
  const navigate = useNavigate();
  const { user, currentChild } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stars, setStars] = useState(0);
  const [learnedNumbers, setLearnedNumbers] = useState<number[]>([]);
  const [showCounting, setShowCounting] = useState(false);
  const [draggedItems, setDraggedItems] = useState<number[]>([]);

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
        .eq('module_type', 'numbers')
        .single();

      // 获取奖励数据
      const { data: rewardsData } = await supabase
        .from('rewards')
        .select('*')
        .eq('child_id', currentChild?.id)
        .eq('module_type', 'numbers')
        .eq('reward_type', 'star');

      if (rewardsData) {
        setStars(rewardsData.length);
      }

      if (progressData?.skill_scores) {
        const learned = Object.keys(progressData.skill_scores)
          .map(num => parseInt(num))
          .filter(num => progressData.skill_scores[num] > 0);
        setLearnedNumbers(learned);
      }
    } catch (error) {
      console.error('获取进度失败:', error);
    }
  };

  /**
   * 播放数字发音
   */
  const playSound = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.7;
      utterance.pitch = 1.2;
      speechSynthesis.speak(utterance);
    }
  };

  /**
   * 处理数字点击
   */
  const handleNumberClick = async () => {
    const currentNumber = numbersData[currentIndex].number;
    
    // 播放发音
    playSound(numbersData[currentIndex].word);

    // 如果还没学会这个数字，给予奖励
    if (!learnedNumbers.includes(currentNumber)) {
      setStars(prev => prev + 1);
      setLearnedNumbers(prev => [...prev, currentNumber]);
      
      // 保存学习进度
      try {
        const skillScores = learnedNumbers.reduce((acc, num) => {
          acc[num] = 1;
          return acc;
        }, {} as Record<number, number>);
        skillScores[currentNumber] = 1;

        await supabase
          .from('learning_progress')
          .upsert({
            child_id: currentChild?.id,
            module_type: 'numbers',
            completion_percentage: Math.round((learnedNumbers.length / 20) * 100),
            skill_scores: skillScores
          });

        // 添加星星奖励
        await supabase
          .from('rewards')
          .insert({
            child_id: currentChild?.id,
            reward_type: 'star',
            reward_name: `学会了数字${currentNumber}`,
            points_value: 1,
            module_type: 'numbers'
          });

        toast.success(`太棒了！学会了数字${currentNumber}！`, {
          style: { background: '#4ecdc4', color: '#fff' }
        });
      } catch (error) {
        console.error('保存进度失败:', error);
      }
    }
  };

  /**
   * 开始数数游戏
   */
  const startCounting = () => {
    setShowCounting(true);
    setDraggedItems([]);
    playSound(`Let's count to ${numbersData[currentIndex].number}`);
  };

  /**
   * 处理拖拽
   */
  const handleDrag = (itemId: number) => {
    if (draggedItems.length < numbersData[currentIndex].number) {
      setDraggedItems(prev => [...prev, itemId]);
      playSound((draggedItems.length + 1).toString());
    }
  };

  /**
   * 切换到下一个数字
   */
  const nextNumber = () => {
    if (currentIndex < numbersData.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setShowCounting(false);
      setDraggedItems([]);
    } else {
      // 完成所有数字学习
      toast.success('🎉 恭喜！你学会了1到20的数字！', {
        style: { background: '#ffd93d', color: '#333' }
      });
    }
  };

  /**
   * 切换到上一个数字
   */
  const prevNumber = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setShowCounting(false);
      setDraggedItems([]);
    }
  };

  /**
   * 重新开始
   */
  const resetLearning = () => {
    setCurrentIndex(0);
    setShowCounting(false);
    setDraggedItems([]);
    toast.success('重新开始学习！', {
      style: { background: '#4ecdc4', color: '#fff' }
    });
  };

  const currentNumber = numbersData[currentIndex];
  const progress = Math.round((learnedNumbers.length / 20) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-cyan-100 p-4">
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
            <span className="text-gray-600">{currentIndex + 1} / 20</span>
          </div>
          <div className="bg-gray-200 rounded-full h-4">
            <div
              className="bg-gradient-to-r from-blue-400 to-cyan-500 rounded-full h-4 transition-all duration-500"
              style={{ width: `${((currentIndex + 1) / 20) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* 主要学习内容 */}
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
              {/* 数字显示 */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="mb-8"
              >
                <div
                  onClick={handleNumberClick}
                  className={`text-8xl font-bold mb-4 cursor-pointer transition-all hover:scale-110 ${
                    learnedNumbers.includes(currentNumber.number) 
                      ? 'text-green-500' 
                      : 'text-blue-500'
                  }`}
                >
                  {currentNumber.number}
                </div>
                <div className="text-4xl font-bold text-gray-800 mb-4">
                  {currentNumber.word}
                </div>
                <button
                  onClick={handleNumberClick}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-6 py-3 rounded-2xl shadow-lg transition-all flex items-center mx-auto"
                >
                  <Volume2 className="w-5 h-5 mr-2" />
                  点击听发音
                </button>
              </motion.div>

              {/* 图片和数量显示 */}
              <div className="mb-8">
                <div className="text-6xl mb-4">
                  {Array.from({ length: currentNumber.count }, (_, i) => (
                    <span key={i} className="inline-block mx-1">{currentNumber.image}</span>
                  ))}
                </div>
                <p className="text-gray-600 text-lg">这里有 {currentNumber.number} 个</p>
              </div>

              {/* 数数游戏按钮 */}
              {!showCounting && (
                <button
                  onClick={startCounting}
                  className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white px-6 py-3 rounded-2xl shadow-lg transition-all flex items-center mx-auto"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  开始数数游戏
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* 数数游戏 */}
        {showCounting && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-2xl p-8 mb-6"
          >
            <h3 className="text-2xl font-bold text-center text-gray-800 mb-6">
              数数游戏 - 数到 {currentNumber.number}
            </h3>
            
            {/* 拖拽区域 */}
            <div className="bg-blue-50 rounded-2xl p-6 mb-6 min-h-32">
              <p className="text-center text-gray-700 mb-4">
                已收集: {draggedItems.length} / {currentNumber.number}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {draggedItems.map((itemId) => (
                  <motion.div
                    key={itemId}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-2xl"
                  >
                    {currentNumber.image}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* 物品区域 */}
            <div className="grid grid-cols-5 gap-4">
              {Array.from({ length: currentNumber.count * 2 }, (_, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleDrag(index)}
                  disabled={draggedItems.includes(index)}
                  className={`text-3xl p-4 rounded-2xl transition-all ${
                    draggedItems.includes(index)
                      ? 'bg-gray-200 opacity-50'
                      : 'bg-white hover:bg-blue-100 shadow-lg'
                  }`}
                >
                  {currentNumber.image}
                </motion.button>
              ))}
            </div>

            {draggedItems.length === currentNumber.number && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-center mt-6"
              >
                <div className="text-4xl mb-2">🎉</div>
                <p className="text-green-600 font-bold text-xl">太棒了！数对了！</p>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* 导航按钮 */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={prevNumber}
            disabled={currentIndex === 0}
            className="bg-white/80 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-2xl shadow-lg transition-all font-bold text-gray-700"
          >
            ← 上一个
          </button>

          <button
            onClick={resetLearning}
            className="bg-white/80 hover:bg-white px-4 py-3 rounded-2xl shadow-lg transition-all flex items-center text-gray-700"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            重新开始
          </button>

          <button
            onClick={nextNumber}
            disabled={currentIndex === numbersData.length - 1}
            className="bg-white/80 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-2xl shadow-lg transition-all font-bold text-gray-700"
          >
            下一个 →
          </button>
        </div>

        {/* 数字预览 */}
        <div className="bg-white/80 rounded-2xl p-4">
          <h4 className="text-gray-700 font-bold mb-3 text-center">数字表</h4>
          <div className="grid grid-cols-10 gap-2">
            {numbersData.map((item, index) => (
              <button
                key={item.number}
                onClick={() => {
                  setCurrentIndex(index);
                  setShowCounting(false);
                  setDraggedItems([]);
                }}
                className={`w-10 h-10 rounded-xl text-sm font-bold transition-all ${
                  index === currentIndex
                    ? 'bg-blue-500 text-white scale-110'
                    : learnedNumbers.includes(item.number)
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {item.number}
              </button>
            ))}
          </div>
        </div>

        {/* 学习提示 */}
        <div className="text-center mt-8">
          <div className="bg-white/80 rounded-2xl p-6 inline-block">
            <div className="text-2xl mb-2">💡</div>
            <p className="text-gray-700 font-bold text-lg">学习小贴士</p>
            <p className="text-gray-600">点击数字可以听到英文发音，数数游戏让学习更有趣！</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NumbersLearning;