import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, ArrowLeft, RotateCcw, Star, Mic } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

/**
 * 动物数据
 */
const animalsData = [
  { name: 'Cat', chinese: '猫', emoji: '🐱', sound: 'meow', audio: '/sounds/cat.mp3' },
  { name: 'Dog', chinese: '狗', emoji: '🐕', sound: 'woof', audio: '/sounds/dog.mp3' },
  { name: 'Bird', chinese: '鸟', emoji: '🐦', sound: 'tweet', audio: '/sounds/bird.mp3' },
  { name: 'Cow', chinese: '奶牛', emoji: '🐄', sound: 'moo', audio: '/sounds/cow.mp3' },
  { name: 'Pig', chinese: '猪', emoji: '🐷', sound: 'oink', audio: '/sounds/pig.mp3' },
  { name: 'Sheep', chinese: '羊', emoji: '🐑', sound: 'baa', audio: '/sounds/sheep.mp3' },
  { name: 'Horse', chinese: '马', emoji: '🐴', sound: 'neigh', audio: '/sounds/horse.mp3' },
  { name: 'Duck', chinese: '鸭子', emoji: '🦆', sound: 'quack', audio: '/sounds/duck.mp3' },
  { name: 'Rabbit', chinese: '兔子', emoji: '🐰', sound: 'hop', audio: '/sounds/rabbit.mp3' },
  { name: 'Elephant', chinese: '大象', emoji: '🐘', sound: 'trumpet', audio: '/sounds/elephant.mp3' }
];

/**
 * 动物学习页面组件
 * 常见动物的互动学习
 */
const AnimalsLearning: React.FC = () => {
  const navigate = useNavigate();
  const { user, currentChild } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stars, setStars] = useState(0);
  const [learnedAnimals, setLearnedAnimals] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingResult, setRecordingResult] = useState('');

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
        .eq('module_type', 'animals')
        .single();

      // 获取奖励数据
      const { data: rewardsData } = await supabase
        .from('rewards')
        .select('*')
        .eq('child_id', currentChild?.id)
        .eq('module_type', 'animals')
        .eq('reward_type', 'star');

      if (rewardsData) {
        setStars(rewardsData.length);
      }

      if (progressData?.skill_scores) {
        const learned = Object.keys(progressData.skill_scores).filter(
          animal => progressData.skill_scores[animal] > 0
        );
        setLearnedAnimals(learned);
      }
    } catch (error) {
      console.error('获取进度失败:', error);
    }
  };

  /**
   * 播放动物发音
   */
  const playAnimalSound = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.7;
      utterance.pitch = 1.2;
      speechSynthesis.speak(utterance);
    }
  };

  /**
   * 播放动物叫声（模拟）
   */
  const playAnimalNoise = (animalSound: string) => {
    // 使用Web Speech API模拟动物叫声
    const sounds = {
      meow: 'meow meow',
      woof: 'woof woof',
      tweet: 'tweet tweet',
      moo: 'moo',
      oink: 'oink oink',
      baa: 'baa baa',
      neigh: 'neigh',
      quack: 'quack quack',
      hop: 'hop hop',
      trumpet: 'pawoo'
    };

    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(sounds[animalSound as keyof typeof sounds]);
      utterance.lang = 'en-US';
      utterance.rate = 0.8;
      utterance.pitch = 1.5; // 提高音调模拟动物叫声
      speechSynthesis.speak(utterance);
    }
  };

  /**
   * 处理动物点击
   */
  const handleAnimalClick = async () => {
    const currentAnimal = animalsData[currentIndex].name;
    
    // 播放动物名称
    playAnimalSound(currentAnimal);

    // 如果还没学会这个动物，给予奖励
    if (!learnedAnimals.includes(currentAnimal)) {
      setStars(prev => prev + 1);
      setLearnedAnimals(prev => [...prev, currentAnimal]);
      
      // 保存学习进度
      try {
        const skillScores = learnedAnimals.reduce((acc, animal) => {
          acc[animal] = 1;
          return acc;
        }, {} as Record<string, number>);
        skillScores[currentAnimal] = 1;

        await supabase
          .from('learning_progress')
          .upsert({
            child_id: currentChild?.id,
            module_type: 'animals',
            completion_percentage: Math.round((learnedAnimals.length / 10) * 100),
            skill_scores: skillScores
          });

        // 添加星星奖励
        await supabase
          .from('rewards')
          .insert({
            child_id: currentChild?.id,
            reward_type: 'star',
            reward_name: `学会了动物${currentAnimal}`,
            points_value: 1,
            module_type: 'animals'
          });

        toast.success(`太棒了！学会了动物${currentAnimal}！`, {
          style: { background: '#4ecdc4', color: '#fff' }
        });
      } catch (error) {
        console.error('保存进度失败:', error);
      }
    }
  };

  /**
   * 开始录音（模拟）
   */
  const startRecording = () => {
    setIsRecording(true);
    setRecordingResult('');
    
    // 模拟录音3秒
    setTimeout(() => {
      setIsRecording(false);
      setRecordingResult('🎤 录音完成！');
      
      // 播放鼓励语音
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance('Good try! Keep practicing!');
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        utterance.pitch = 1.2;
        speechSynthesis.speak(utterance);
      }
      
      // 给予额外奖励
      setStars(prev => prev + 1);
      supabase
        .from('rewards')
        .insert({
          child_id: currentChild?.id,
          reward_type: 'star',
          reward_name: `尝试模仿${animalsData[currentIndex].name}叫声`,
          points_value: 1,
          module_type: 'animals'
        });
    }, 3000);
  };

  /**
   * 切换到下一个动物
   */
  const nextAnimal = () => {
    if (currentIndex < animalsData.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setRecordingResult('');
    } else {
      // 完成所有动物学习
      toast.success('🎉 恭喜！你学会了所有动物！', {
        style: { background: '#ffd93d', color: '#333' }
      });
    }
  };

  /**
   * 切换到上一个动物
   */
  const prevAnimal = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setRecordingResult('');
    }
  };

  /**
   * 重新开始
   */
  const resetLearning = () => {
    setCurrentIndex(0);
    setRecordingResult('');
    toast.success('重新开始学习！', {
      style: { background: '#4ecdc4', color: '#fff' }
    });
  };

  const currentAnimal = animalsData[currentIndex];
  const progress = Math.round((learnedAnimals.length / 10) * 100);

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-100 to-orange-100 p-4">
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
              className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full h-4 transition-all duration-500"
              style={{ width: `${((currentIndex + 1) / 10) * 100}%` }}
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
              {/* 动物显示 */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="mb-8"
              >
                <div
                  onClick={handleAnimalClick}
                  className={`text-8xl mb-4 cursor-pointer transition-all hover:scale-110 ${
                    learnedAnimals.includes(currentAnimal.name) 
                      ? 'grayscale-0' 
                      : 'grayscale'
                  }`}
                >
                  {currentAnimal.emoji}
                </div>
                
                <div className="space-y-4">
                  <h2 className="text-4xl font-bold text-gray-800">
                    {currentAnimal.name}
                  </h2>
                  <h3 className="text-2xl font-bold text-gray-600">
                    {currentAnimal.chinese}
                  </h3>
                  
                  <div className="flex justify-center space-x-4">
                    <button
                      onClick={handleAnimalClick}
                      className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white px-6 py-3 rounded-2xl shadow-lg transition-all flex items-center"
                    >
                      <Volume2 className="w-5 h-5 mr-2" />
                      听名称
                    </button>
                    
                    <button
                      onClick={() => playAnimalNoise(currentAnimal.sound)}
                      className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white px-6 py-3 rounded-2xl shadow-lg transition-all flex items-center"
                    >
                      🔊
                      听叫声
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* 录音模仿区 */}
              <div className="bg-yellow-50 rounded-2xl p-6">
                <h4 className="text-lg font-bold text-gray-800 mb-4">
                  试试模仿 {currentAnimal.name} 的叫声！
                </h4>
                
                <div className="flex justify-center space-x-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={startRecording}
                    disabled={isRecording}
                    className={`px-6 py-3 rounded-2xl font-bold transition-all flex items-center ${
                      isRecording 
                        ? 'bg-red-500 text-white animate-pulse' 
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                    }`}
                  >
                    <Mic className="w-5 h-5 mr-2" />
                    {isRecording ? '录音中...' : '开始录音'}
                  </motion.button>
                </div>
                
                {recordingResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 text-center"
                  >
                    <div className="text-2xl mb-2">{recordingResult}</div>
                    <p className="text-green-600 font-bold">真棒！继续加油！</p>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* 导航按钮 */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={prevAnimal}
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
            onClick={nextAnimal}
            disabled={currentIndex === animalsData.length - 1}
            className="bg-white/80 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-2xl shadow-lg transition-all font-bold text-gray-700"
          >
            下一个 →
          </button>
        </div>

        {/* 动物预览 */}
        <div className="bg-white/80 rounded-2xl p-4">
          <h4 className="text-gray-700 font-bold mb-3 text-center">动物朋友</h4>
          <div className="grid grid-cols-5 gap-3">
            {animalsData.map((animal, index) => (
              <button
                key={animal.name}
                onClick={() => {
                  setCurrentIndex(index);
                  setRecordingResult('');
                }}
                className={`aspect-square rounded-xl text-2xl transition-all ${
                  index === currentIndex
                    ? 'bg-yellow-400 scale-110 shadow-lg'
                    : learnedAnimals.includes(animal.name)
                    ? 'bg-green-400'
                    : 'bg-gray-200 hover:bg-gray-300'
                }`}
              >
                {animal.emoji}
              </button>
            ))}
          </div>
        </div>

        {/* 学习提示 */}
        <div className="text-center mt-8">
          <div className="bg-white/80 rounded-2xl p-6 inline-block">
            <div className="text-2xl mb-2">💡</div>
            <p className="text-gray-700 font-bold text-lg">学习小贴士</p>
            <p className="text-gray-600">点击动物可以听到英文名称，试试模仿它们的叫声，会有额外奖励哦！</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimalsLearning;