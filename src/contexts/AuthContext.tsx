import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

/**
 * 用户类型定义
 */
interface User {
  id: string;
  phoneNumber?: string;
  email?: string;
  name?: string;
  role: 'parent' | 'child';
}

/**
 * 认证上下文类型定义
 */
interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (phoneNumber: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, phoneNumber?: string) => Promise<void>;
  logout: () => Promise<void>;
  selectChild: (childId: string) => void;
  currentChild: any;
}

/**
 * 认证上下文
 * 管理用户登录状态和认证操作
 */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * 认证提供者组件
 * 提供用户认证状态和操作方法
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [currentChild, setCurrentChild] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 检查当前会话
    checkUser();
  }, []);

  /**
   * 检查当前用户会话
   */
  async function checkUser() {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        // 获取用户信息（优先使用 parents 表）
        const { data: parentData } = await supabase
          .from('parents')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (parentData) {
          setUser({
            id: parentData.id,
            phoneNumber: parentData.phone_number,
            email: parentData.email,
            name: parentData.name,
            role: 'parent'
          });
        } else {
          // 如果 parents 记录不存在，自动创建
          console.log('未找到家长记录，正在创建...', { userId: session.user.id, email: session.user.email });
          try {
            const parentDataToInsert = {
              id: session.user.id,
              email: session.user.email ?? '',
              name: session.user.email?.split('@')[0] ?? '家长',
              phone_number: null
            };
            console.log('准备插入家长数据:', parentDataToInsert);
            
            const { error: createError } = await supabase
              .from('parents')
              .insert(parentDataToInsert);

            if (createError) {
              console.error('创建家长记录失败:', createError);
              console.error('错误详情:', { code: createError.code, message: createError.message, details: createError.details });
              // 即使创建失败，也使用最小化用户对象
              setUser({
                id: session.user.id,
                email: session.user.email ?? undefined,
                role: 'parent'
              });
            } else {
              console.log('家长记录创建成功');
              // 创建成功，使用完整用户对象
              setUser({
                id: session.user.id,
                email: session.user.email ?? undefined,
                name: session.user.email?.split('@')[0] ?? '家长',
                role: 'parent'
              });
            }
          } catch (createError) {
            console.error('创建家长记录异常:', createError);
            // 异常情况下使用最小化用户对象
            setUser({
              id: session.user.id,
              email: session.user.email ?? undefined,
              role: 'parent'
            });
          }
        }
      }
    } catch (error) {
      console.error('检查用户失败:', error);
    } finally {
      setLoading(false);
    }
  }

  /**
   * 家长登录
   */
  /**
   * 家长登录（使用邮箱）
   * 若 parents 表无记录，回退为最小化用户以避免登录后跳回登录页
   */
  async function login(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (error) throw error;

      if (data.user) {
        // 获取家长信息（优先使用 parents 表）
        const { data: parentData } = await supabase
          .from('parents')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (parentData) {
          setUser({
            id: parentData.id,
            email: parentData.email,
            phoneNumber: parentData.phone_number,
            name: parentData.name,
            role: 'parent'
          });
        } else {
          // 如果 parents 记录不存在，自动创建
          console.log('未找到家长记录，正在创建...', { userId: data.user.id, email: data.user.email });
          try {
            const parentDataToInsert = {
              id: data.user.id,
              email: data.user.email ?? '',
              name: data.user.email?.split('@')[0] ?? '家长',
              phone_number: null
            };
            console.log('准备插入家长数据:', parentDataToInsert);
            
            const { error: createError } = await supabase
              .from('parents')
              .insert(parentDataToInsert);

            if (createError) {
              console.error('创建家长记录失败:', createError);
              console.error('错误详情:', { code: createError.code, message: createError.message, details: createError.details });
              // 即使创建失败，也使用最小化用户对象
              setUser({
                id: data.user.id,
                email: data.user.email ?? undefined,
                role: 'parent'
              });
            } else {
              console.log('家长记录创建成功');
              // 创建成功，使用完整用户对象
              setUser({
                id: data.user.id,
                email: data.user.email ?? undefined,
                name: data.user.email?.split('@')[0] ?? '家长',
                role: 'parent'
              });
            }
          } catch (createError) {
            console.error('创建家长记录异常:', createError);
            // 异常情况下使用最小化用户对象
            setUser({
              id: data.user.id,
              email: data.user.email ?? undefined,
              role: 'parent'
            });
          }
        }
      }
    } catch (error) {
      console.error('登录失败:', error);
      throw error;
    }
  }

  /**
   * 家长注册
   */
  async function register(email: string, password: string, name: string, phoneNumber?: string) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
      });

      if (error) throw error;

      if (data.user) {
        // 创建家长记录
        const { error: insertError } = await supabase
          .from('parents')
          .insert({
            id: data.user.id,
            email: email,
            phone_number: phoneNumber,
            name: name,
          });

        if (insertError) throw insertError;

        setUser({
          id: data.user.id,
          email,
          phoneNumber,
          name,
          role: 'parent'
        });
      }
    } catch (error) {
      console.error('注册失败:', error);
      throw error;
    }
  }

  /**
   * 用户登出
   */
  async function logout() {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setCurrentChild(null);
    } catch (error) {
      console.error('登出失败:', error);
      throw error;
    }
  }

  /**
   * 选择儿童档案
   */
  function selectChild(child: any) {
    setCurrentChild(child);
    setUser({
      ...user!,
      role: 'child'
    });
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    selectChild,
    currentChild
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * 使用认证上下文的钩子函数
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth 必须在 AuthProvider 中使用');
  }
  return context;
}