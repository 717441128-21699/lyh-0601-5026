import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Phone,
  Mail,
  Building,
  Bell,
  Shield,
  Lock,
  Eye,
  EyeOff,
  Save,
  Settings,
  LogOut,
  Check,
  AlertTriangle,
  ChevronRight,
  Heart,
  Calendar,
  FileText,
} from 'lucide-react';
import { Badge } from '@/components/UI/Badge';
import { useUserStore } from '@/store/useUserStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { useNavigate } from 'react-router-dom';

const ProfilePage: React.FC = () => {
  const { currentUser, logout } = useUserStore();
  const { getUnreadCount } = useNotificationStore();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'basic' | 'security' | 'notifications'>('basic');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    email: currentUser?.email || '',
    department: currentUser?.department || '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [notificationSettings, setNotificationSettings] = useState({
    application: true,
    morning_check: true,
    menu: true,
    schedule: true,
    environment: true,
    growth: true,
    system: true,
    push: true,
    sms: false,
    email: true,
  });
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  const unreadCount = getUnreadCount(currentUser?.id || '');

  const roleNames: Record<string, string> = {
    admin: '系统管理员',
    director: '园长',
    doctor: '保健医',
    teacher: '教职工',
    parent: '家长',
  };

  const handleSave = () => {
    setSaveStatus('saving');
    setTimeout(() => {
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 800);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const tabs = [
    { id: 'basic', label: '基本信息', icon: <User size={18} /> },
    { id: 'security', label: '安全设置', icon: <Shield size={18} /> },
    { id: 'notifications', label: '通知设置', icon: <Bell size={18} /> },
  ];

  const quickLinks = [
    { icon: <FileText size={18} />, label: '我的申请', count: 2, color: 'primary' },
    { icon: <Bell size={18} />, label: '未读消息', count: unreadCount, color: 'warning' },
    { icon: <Calendar size={18} />, label: '我的排班', count: 5, color: 'health' },
    { icon: <Heart size={18} />, label: '关注宝宝', count: currentUser?.role === 'parent' ? 2 : 0, color: 'danger' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">个人中心</h1>
          <p className="text-gray-500 mt-1">管理您的个人信息和系统设置</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card p-6 text-center bg-gradient-to-br from-primary-500 to-health-400 text-white"
          >
            <div className="w-24 h-24 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-4 text-6xl">
              {currentUser?.avatar || '👤'}
            </div>
            <h2 className="text-xl font-bold">{currentUser?.name}</h2>
            <p className="text-white/80 mt-1">{roleNames[currentUser?.role || 'parent']}</p>
            {currentUser?.department && (
              <Badge variant="default" size="sm" className="mt-2 bg-white/20 text-white border-0">
                <Building size={12} className="mr-1" />
                {currentUser.department}
              </Badge>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-4"
          >
            <h3 className="font-semibold text-gray-800 mb-4">快捷入口</h3>
            <div className="grid grid-cols-2 gap-3">
              {quickLinks.map((link, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl cursor-pointer transition-all hover:scale-105 ${
                    link.color === 'primary' ? 'bg-primary-50 hover:bg-primary-100' :
                    link.color === 'warning' ? 'bg-warning-50 hover:bg-warning-100' :
                    link.color === 'health' ? 'bg-health-50 hover:bg-health-100' :
                    'bg-danger-50 hover:bg-danger-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      link.color === 'primary' ? 'bg-primary-500 text-white' :
                      link.color === 'warning' ? 'bg-warning-500 text-white' :
                      link.color === 'health' ? 'bg-health-500 text-white' :
                      'bg-danger-500 text-white'
                    }`}>
                      {link.icon}
                    </div>
                    {link.count > 0 && (
                      <Badge variant={link.color === 'warning' ? 'danger' : 'primary'} size="sm">
                        {link.count}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm font-medium text-gray-700">{link.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-4"
          >
            <div className="space-y-1">
              <button className="w-full p-3 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-between text-left">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                    <Settings size={16} className="text-gray-600" />
                  </div>
                  <span className="text-gray-700">系统设置</span>
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </button>
              <button className="w-full p-3 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-between text-left">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                    <AlertTriangle size={16} className="text-gray-600" />
                  </div>
                  <span className="text-gray-700">帮助中心</span>
                </div>
                <ChevronRight size={16} className="text-gray-400" />
              </button>
              <button
                onClick={handleLogout}
                className="w-full p-3 rounded-xl hover:bg-danger-50 transition-colors flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-danger-100 flex items-center justify-center">
                    <LogOut size={16} className="text-danger-600" />
                  </div>
                  <span className="text-danger-600">退出登录</span>
                </div>
                <ChevronRight size={16} className="text-danger-400" />
              </button>
            </div>
          </motion.div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-2"
          >
            <div className="flex gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </motion.div>

          {activeTab === 'basic' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-6 space-y-6"
            >
              <h3 className="font-semibold text-gray-800 text-lg">基本信息</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User size={14} className="inline mr-1" />
                    姓名
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone size={14} className="inline mr-1" />
                    手机号
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail size={14} className="inline mr-1" />
                    邮箱
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Building size={14} className="inline mr-1" />
                    部门/班级
                  </label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4">
                <button
                  onClick={handleSave}
                  disabled={saveStatus === 'saving'}
                  className="btn-primary flex items-center gap-2"
                >
                  {saveStatus === 'saving' ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      保存中...
                    </>
                  ) : saveStatus === 'success' ? (
                    <>
                      <Check size={18} />
                      保存成功
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      保存修改
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-6 space-y-6"
            >
              <h3 className="font-semibold text-gray-800 text-lg">安全设置</h3>

              <div className="p-4 rounded-xl bg-gray-50">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                    <Lock size={20} className="text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">修改登录密码</p>
                    <p className="text-sm text-gray-500">建议定期更换密码以保证账户安全</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">当前密码</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={formData.oldPassword}
                        onChange={(e) => setFormData({ ...formData, oldPassword: e.target.value })}
                        placeholder="请输入当前密码"
                        className="input-field pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">新密码</label>
                    <input
                      type="password"
                      value={formData.newPassword}
                      onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                      placeholder="请输入新密码（至少8位）"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">确认新密码</label>
                    <input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      placeholder="请再次输入新密码"
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-health-50 border border-health-200">
                <div className="flex items-start gap-3">
                  <Shield size={20} className="text-health-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-health-800">安全提示</p>
                    <ul className="text-sm text-health-700 mt-2 space-y-1">
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-health-500" />
                        密码长度至少8位，包含大小写字母和数字
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-health-500" />
                        不要在多个平台使用相同的密码
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-health-500" />
                        如发现异常登录请及时联系管理员
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4">
                <button
                  onClick={handleSave}
                  disabled={saveStatus === 'saving'}
                  className="btn-primary flex items-center gap-2"
                >
                  <Save size={18} />
                  修改密码
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-6 space-y-6"
            >
              <h3 className="font-semibold text-gray-800 text-lg">通知设置</h3>

              <div className="space-y-4">
                <p className="text-sm text-gray-600">选择您希望接收的通知类型</p>
                
                {[
                  { key: 'application', label: '入托申请通知', desc: '申请状态变更、审批结果等' },
                  { key: 'morning_check', label: '晨检预警通知', desc: '宝宝晨检异常、健康提醒等' },
                  { key: 'menu', label: '餐谱调整通知', desc: '菜品更换、过敏提醒等' },
                  { key: 'schedule', label: '排班变动通知', desc: '排班调整、请假审批等' },
                  { key: 'environment', label: '环境预警通知', desc: '温湿度异常、烟雾报警等' },
                  { key: 'growth', label: '成长记录通知', desc: '生长报告、健康建议等' },
                  { key: 'system', label: '系统通知', desc: '系统维护、功能更新等' },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-gray-800">{item.label}</p>
                      <p className="text-sm text-gray-500">{item.desc}</p>
                    </div>
                    <button
                      onClick={() => setNotificationSettings({
                        ...notificationSettings,
                        [item.key]: !notificationSettings[item.key as keyof typeof notificationSettings],
                      })}
                      className={`w-12 h-6 rounded-full transition-colors relative ${
                        notificationSettings[item.key as keyof typeof notificationSettings]
                          ? 'bg-primary-500'
                          : 'bg-gray-300'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white shadow absolute top-0.5 transition-transform ${
                          notificationSettings[item.key as keyof typeof notificationSettings]
                            ? 'translate-x-6'
                            : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                <p className="text-sm text-gray-600 mb-4">选择通知推送方式</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { key: 'push', label: 'APP推送', icon: '📱' },
                    { key: 'sms', label: '短信通知', icon: '💬' },
                    { key: 'email', label: '邮件通知', icon: '📧' },
                  ].map((item) => (
                    <button
                      key={item.key}
                      onClick={() => setNotificationSettings({
                        ...notificationSettings,
                        [item.key]: !notificationSettings[item.key as keyof typeof notificationSettings],
                      })}
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        notificationSettings[item.key as keyof typeof notificationSettings]
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <span className="text-2xl">{item.icon}</span>
                      <p className="font-medium text-gray-800 mt-2">{item.label}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {notificationSettings[item.key as keyof typeof notificationSettings] ? '已开启' : '已关闭'}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4">
                <button
                  onClick={handleSave}
                  disabled={saveStatus === 'saving'}
                  className="btn-primary flex items-center gap-2"
                >
                  <Save size={18} />
                  保存设置
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
