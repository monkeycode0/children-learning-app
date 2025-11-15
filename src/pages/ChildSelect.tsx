import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

/**
 * 儿童档案类型定义
 */
interface Child {
  id: string;
  name: string;
  age: number;
  avatar_url: string;
  daily_time_limit: number;
}

/**
 * 儿童选择页面组件
 * 显示儿童档案列表，供选择或创建新档案
 */
const ChildSelect: React.FC = () => {
  const navigate = useNavigate();
  const { user, selectChild, loading: authLoading } = useAuth();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newChild, setNewChild] = useState({
    name: '',
    age: 6,
    avatar_url: ''
  });

  // 头像选项
  const avatarOptions = [
    '👶', '👧', '👦', '👶‍🦰', '👶‍🦱', '👶‍🦳', '🧒', '👧‍🦰', '👦‍🦱', '🧒‍🦳'
  ];

  /**
   * 认证状态变更处理
   * 等待认证加载完成后再决定是否重定向或获取数据
   */
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/parent/login');
      return;
    }
    fetchChildren();
  }, [user, authLoading, navigate]);

  /**
   * 获取儿童列表
   */
  const fetchChildren = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('children')
        .select('*')
        .eq('parent_id', user?.id);

      if (error) throw error;
      setChildren(data || []);
    } catch (error) {
      console.error('获取儿童列表失败:', error);
      toast.error('获取儿童列表失败，请重试！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
    } finally {
      setLoading(false);
    }
  };

  /**
   * 选择儿童档案
   */
  const handleSelectChild = (child: Child) => {
    selectChild(child.id);
    toast.success(`欢迎回来，${child.name}！`, {
      style: { background: '#4ecdc4', color: '#fff' }
    });
    navigate('/home');
  };

  /**
   * 创建新儿童档案
   */
  const handleCreateChild = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('当前用户:', user);
    console.log('创建儿童档案 - 表单数据:', newChild);
    
    if (!user?.id) {
      toast.error('用户未登录，请先登录！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
      return;
    }
    
    if (!newChild.name.trim()) {
      toast.error('请输入孩子的昵称！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
      return;
    }

    try {
      const childData = {
        parent_id: user.id,
        name: newChild.name.trim(),
        age: newChild.age,
        avatar_url: newChild.avatar_url || avatarOptions[0],
        daily_time_limit: 30
      };
      
      console.log('准备插入的儿童数据:', childData);
      
      const { error } = await supabase
        .from('children')
        .insert(childData);

      if (error) throw error;

      toast.success('儿童档案创建成功！', {
        style: { background: '#4ecdc4', color: '#fff' }
      });
      
      setShowCreateForm(false);
      setNewChild({ name: '', age: 6, avatar_url: '' });
      fetchChildren();
    } catch (error) {
      console.error('创建儿童档案失败:', error);
      toast.error('创建失败，请重试！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-200 to-purple-200 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-white text-xl">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-200 to-purple-200 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 返回按钮 */}
        <button
          onClick={() => navigate('/welcome')}
          className="flex items-center text-white hover:text-gray-200 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          返回
        </button>

        {/* 标题 */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="text-6xl mb-4"
          >
            👨‍👩‍👧‍👦
          </motion.div>
          <h1 className="text-4xl font-bold text-white mb-2">选择小朋友</h1>
          <p className="text-white/80 text-lg">选择要进入学习的小朋友档案</p>
        </div>

        {/* 儿童列表 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {children.map((child, index) => (
            <motion.div
              key={child.id}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleSelectChild(child)}
              className="bg-white rounded-3xl p-6 shadow-2xl cursor-pointer hover:shadow-3xl transition-all duration-300 text-center"
            >
              <div className="text-6xl mb-4">{child.avatar_url}</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">{child.name}</h3>
              <p className="text-gray-600 mb-4">{child.age}岁</p>
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold py-2 px-4 rounded-2xl">
                开始学习
              </div>
            </motion.div>
          ))}

          {/* 添加新儿童 */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: children.length * 0.1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreateForm(true)}
            className="bg-white/80 rounded-3xl p-6 shadow-2xl cursor-pointer hover:shadow-3xl transition-all duration-300 text-center border-2 border-dashed border-gray-400"
          >
            <div className="text-6xl mb-4 text-gray-400">➕</div>
            <h3 className="text-2xl font-bold text-gray-600 mb-2">添加小朋友</h3>
            <p className="text-gray-500">创建新的学习档案</p>
          </motion.div>
        </div>

        {/* 创建儿童表单模态框 */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md"
            >
              <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">添加小朋友</h2>
              
              <form onSubmit={handleCreateChild} className="space-y-6">
                {/* 昵称 */}
                <div>
                  <label className="block text-gray-700 font-bold mb-2">小朋友昵称</label>
                  <input
                    type="text"
                    value={newChild.name}
                    onChange={(e) => setNewChild(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:outline-none transition-colors text-lg"
                    placeholder="请输入昵称"
                    required
                  />
                </div>

                {/* 年龄 */}
                <div>
                  <label className="block text-gray-700 font-bold mb-2">年龄</label>
                  <select
                    value={newChild.age}
                    onChange={(e) => setNewChild(prev => ({ ...prev, age: parseInt(e.target.value) }))}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:outline-none transition-colors text-lg"
                  >
                    {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(age => (
                      <option key={age} value={age}>{age}岁</option>
                    ))}
                  </select>
                </div>

                {/* 头像选择 */}
                <div>
                  <label className="block text-gray-700 font-bold mb-2">选择头像</label>
                  <div className="grid grid-cols-5 gap-3">
                    {avatarOptions.map((avatar, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setNewChild(prev => ({ ...prev, avatar_url: avatar }))}
                        className={`text-3xl p-2 rounded-xl transition-all ${
                          newChild.avatar_url === avatar 
                            ? 'bg-purple-500 scale-110 shadow-lg' 
                            : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        {avatar}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 按钮组 */}
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-bold py-3 rounded-2xl transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 rounded-2xl transition-all"
                  >
                    创建
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChildSelect;