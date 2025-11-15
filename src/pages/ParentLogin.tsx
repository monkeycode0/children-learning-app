import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

/**
 * 家长登录页面组件
 * 提供家长用户登录功能
 */
const ParentLogin: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  /**
   * 处理表单输入变化
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  /**
   * 处理表单提交
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 表单验证
    if (!formData.email || !formData.password) {
      toast.error('请填写邮箱和密码！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
      return;
    }

    try {
      setLoading(true);
      await login(formData.email, formData.password);
      
      toast.success('登录成功！欢迎回来！', {
        style: { background: '#4ecdc4', color: '#fff' }
      });
      
      // 跳转到儿童选择页面
      navigate('/child/select');
    } catch (error: any) {
      toast.error(error.message || '登录失败，请检查账号密码！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-200 via-green-200 to-yellow-200 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md"
      >
        {/* 返回按钮 */}
        <button
          onClick={() => navigate('/welcome')}
          className="flex items-center text-gray-600 hover:text-gray-800 mb-6 transition-colors"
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
            🔐
          </motion.div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">家长登录</h1>
          <p className="text-gray-600">欢迎回来，继续陪伴孩子学习</p>
        </div>

        {/* 登录表单 */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 邮箱 */}
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="email"
              name="email"
              placeholder="请输入邮箱地址"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:outline-none transition-colors text-lg"
              required
            />
          </div>

          {/* 密码 */}
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="password"
              name="password"
              placeholder="请输入密码"
              value={formData.password}
              onChange={handleInputChange}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:outline-none transition-colors text-lg"
              required
            />
          </div>

          {/* 提交按钮 */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 text-white font-bold py-4 rounded-2xl shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                登录中...
              </div>
            ) : (
              '立即登录'
            )}
          </motion.button>
        </form>

        {/* 注册链接 */}
        <div className="text-center mt-6">
          <p className="text-gray-600">
            还没有账号？
            <button
              onClick={() => navigate('/parent/register')}
              className="text-blue-600 hover:text-blue-800 font-bold ml-2 transition-colors"
            >
              立即注册
            </button>
          </p>
        </div>

        {/* 快速提示 */}
        <div className="bg-green-50 rounded-2xl p-4 mt-6">
          <div className="flex items-center mb-2">
            <div className="text-2xl mr-2">💡</div>
            <div className="text-green-800 font-bold">温馨提示</div>
          </div>
          <p className="text-green-700 text-sm">
            登录后您可以查看孩子的学习进度，设置学习时间，并管理孩子的档案信息。
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default ParentLogin;