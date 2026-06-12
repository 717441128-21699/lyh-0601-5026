import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  Shield,
  Heart,
  Clock,
} from 'lucide-react';
import { useUserStore } from '@/store/useUserStore';
import { Badge } from '@/components/UI/Badge';

const loginSchema = z.object({
  userId: z.string().min(1, '请输入用户名'),
  password: z.string().min(1, '请输入密码'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const features = [
  { icon: Shield, title: '安全可靠', description: '多重数据加密保护' },
  { icon: Heart, title: '贴心守护', description: '全方位健康管理' },
  { icon: Clock, title: '智能高效', description: '自动化流程处理' },
];

const users = [
  { id: 'admin_001', name: '张系统', role: '系统管理员' },
  { id: 'director_001', name: '王园长', role: '园长' },
  { id: 'doctor_001', name: '李保健', role: '保健医' },
  { id: 'teacher_001', name: '陈老师', role: '教职工' },
  { id: 'parent_001', name: '林家长', role: '家长' },
];

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useUserStore();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setError('');
      const success = await login(data.userId, data.password);
      if (success) {
        navigate('/dashboard');
      } else {
        setError('用户名或密码错误');
      }
    } catch {
      setError('登录失败，请稍后重试');
    }
  };

  const handleSelectUser = (userId: string) => {
    setSelectedUser(userId);
    setValue('userId', userId);
    setValue('password', '123456');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-health-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="hidden md:block"
          >
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-health-400 flex items-center justify-center shadow-xl">
                  <span className="text-white font-display text-4xl">托</span>
                </div>
                <div>
                  <h1 className="font-display text-4xl text-gray-800">智能托育</h1>
                  <p className="text-gray-500">全方位智能化托儿所管理系统</p>
                </div>
              </div>
              <p className="text-gray-600 text-lg leading-relaxed">
                集入托申请、健康监测、营养配餐、智能排班、环境监控、成长记录于一体的现代化托育管理平台，为宝宝提供安全、贴心、专业的成长环境。
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    className="card p-4 text-center"
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center mx-auto mb-3">
                      <Icon size={24} className="text-primary-600" />
                    </div>
                    <h3 className="font-semibold text-gray-800 mb-1">{feature.title}</h3>
                    <p className="text-xs text-gray-500">{feature.description}</p>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-8 p-6 card">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <Sparkles size={18} className="text-warning-500" />
                快速登录测试账号
              </h3>
              <div className="flex flex-wrap gap-2">
                {users.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleSelectUser(user.id)}
                    className={`px-3 py-2 rounded-lg text-sm transition-all ${
                      selectedUser === user.id
                        ? 'bg-primary-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-700 hover:bg-primary-100'
                    }`}
                  >
                    {user.name} · {user.role}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-3">默认密码：123456</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="card p-8 shadow-xl"
          >
            <div className="md:hidden flex items-center justify-center gap-3 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-health-400 flex items-center justify-center">
                <span className="text-white font-display text-3xl">托</span>
              </div>
              <div>
                <h1 className="font-display text-2xl text-gray-800">智能托育</h1>
                <p className="text-xs text-gray-500">安全·贴心·专业</p>
              </div>
            </div>

            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">欢迎回来</h2>
              <p className="text-gray-500">请登录以继续访问系统</p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mb-4 p-3 bg-danger-50 text-danger-700 rounded-xl text-sm border border-danger-200"
              >
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  用户名
                </label>
                <div className="relative">
                  <User
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    {...register('userId')}
                    type="text"
                    placeholder="请输入用户名"
                    className="input-field pl-12"
                  />
                </div>
                {errors.userId && (
                  <p className="mt-1 text-sm text-danger-600">{errors.userId.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  密码
                </label>
                <div className="relative">
                  <Lock
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="请输入密码"
                    className="input-field pl-12 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-danger-600">{errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded border-gray-300 text-primary-600" />
                  <span className="text-gray-600">记住我</span>
                </label>
                <button type="button" className="text-primary-600 hover:text-primary-700">
                  忘记密码？
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full py-3 text-base font-semibold disabled:opacity-50"
              >
                {isSubmitting ? '登录中...' : '登 录'}
              </button>
            </form>

            <div className="mt-6 flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400">版本 v1.0.0</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              <Badge variant="info" size="sm">支持多角色</Badge>
              <Badge variant="success" size="sm">实时通知</Badge>
              <Badge variant="warning" size="sm">智能预警</Badge>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
