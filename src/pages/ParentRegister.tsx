import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Phone, Lock, Mail, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

/**
 * 家长注册页面组件
 * 提供家长用户注册功能
 */
const ParentRegister: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    name: '',
    email: ''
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
    if (!formData.email || !formData.password || !formData.name) {
      toast.error('请填写所有必填项！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('两次输入的密码不一致！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
      return;
    }

    if (formData.password.length < 6) {
      toast.error('密码长度至少6位！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
      return;
    }

    try {
      setLoading(true);
      await register(
        formData.email,
        formData.password,
        formData.name,
        formData.phoneNumber || undefined
      );
      
      toast.success('注册成功！欢迎加入我们！', {
        style: { background: '#4ecdc4', color: '#fff' }
      });
      
      // 跳转到儿童档案创建页面
      navigate('/child/select');
    } catch (error: any) {
      toast.error(error.message || '注册失败，请重试！', {
        style: { background: '#ff6b6b', color: '#fff' }
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-200 via-pink-200 to-orange-200 flex items-center justify-center p-4">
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
            👨‍👩‍👧‍👦
          </motion.div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">家长注册</h1>
          <p className="text-gray-600">为孩子创建安全的学习环境</p>
        </div>

        {/* 注册表单 */}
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
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:outline-none transition-colors text-lg"
              required
            />
          </div>

          {/* 姓名 */}
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              name="name"
              placeholder="请输入您的姓名"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:outline-none transition-colors text-lg"
              required
            />
          </div>

          {/* 手机号（可选） */}
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="tel"
              name="phoneNumber"
              placeholder="请输入手机号（可选）"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:outline-none transition-colors text-lg"
            />
          </div>

          {/* 密码 */}
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="password"
              name="password"
              placeholder="请输入密码（至少6位）"
              value={formData.password}
              onChange={handleInputChange}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:outline-none transition-colors text-lg"
              required
            />
          </div>

          {/* 确认密码 */}
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="password"
              name="confirmPassword"
              placeholder="请再次输入密码"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-purple-500 focus:outline-none transition-colors text-lg"
              required
            />
          </div>

          {/* 提交按钮 */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-4 rounded-2xl shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                注册中...
              </div>
            ) : (
              '立即注册'
            )}
          </motion.button>
        </form>

        {/* 登录链接 */}
        <div className="text-center mt-6">
          <p className="text-gray-600">
            已有账号？
            <button
              onClick={() => navigate('/parent/login')}
              className="text-purple-600 hover:text-purple-800 font-bold ml-2 transition-colors"
            >
              立即登录
            </button>
          </p>
        </div>

        {/* 安全提示 */}
        <div className="bg-blue-50 rounded-2xl p-4 mt-6">
          <div className="flex items-center mb-2">
            <div className="text-2xl mr-2">🔒</div>
            <div className="text-blue-800 font-bold">安全承诺</div>
          </div>
          <p className="text-blue-700 text-sm">
            我们严格保护您和孩子的隐私信息，所有数据都经过加密处理，符合儿童在线隐私保护标准。
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default ParentRegister;