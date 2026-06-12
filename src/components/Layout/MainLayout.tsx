import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Stethoscope,
  AlertTriangle,
  Utensils,
  CalendarClock,
  Wind,
  TrendingUp,
  FileBarChart,
  Bell,
  User,
  Menu,
  X,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useUserStore } from '@/store/useUserStore';
import { useNotificationStore } from '@/store/useNotificationStore';

interface MenuItem {
  icon: React.ElementType;
  label: string;
  path: string;
  roles: string[];
}

const menuItems: MenuItem[] = [
  { icon: LayoutDashboard, label: '首页概览', path: '/dashboard', roles: ['admin', 'director', 'doctor', 'teacher', 'parent'] },
  { icon: ClipboardList, label: '入托申请', path: '/applications', roles: ['admin', 'director', 'parent'] },
  { icon: Stethoscope, label: '晨检管理', path: '/morning-check', roles: ['admin', 'director', 'doctor', 'teacher'] },
  { icon: AlertTriangle, label: '预警工单', path: '/warnings', roles: ['admin', 'director', 'doctor', 'teacher'] },
  { icon: Utensils, label: '营养配餐', path: '/nutrition', roles: ['admin', 'director', 'doctor', 'teacher', 'parent'] },
  { icon: CalendarClock, label: '智能排班', path: '/schedule', roles: ['admin', 'director', 'teacher'] },
  { icon: Wind, label: '环境监测', path: '/environment', roles: ['admin', 'director', 'doctor'] },
  { icon: TrendingUp, label: '成长记录', path: '/growth', roles: ['admin', 'director', 'doctor', 'parent'] },
  { icon: FileBarChart, label: '运营报表', path: '/reports', roles: ['admin', 'director'] },
];

export const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  
  const { currentUser, logout } = useUserStore();
  const { unreadCount } = useNotificationStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredMenuItems = menuItems.filter(
    item => currentUser?.role && item.roles.includes(currentUser.role)
  );

  const roleNames: Record<string, string> = {
    admin: '系统管理员',
    director: '园长',
    doctor: '保健医',
    teacher: '教职工',
    parent: '家长',
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-primary-50 via-white to-health-50 overflow-hidden">
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-70 bg-white shadow-xl flex flex-col flex-shrink-0 z-20"
          >
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-health-400 flex items-center justify-center shadow-lg">
                  <span className="text-white font-display text-2xl">托</span>
                </div>
                <div>
                  <h1 className="font-display text-xl text-gray-800">智能托育</h1>
                  <p className="text-xs text-gray-500">安全·贴心·专业</p>
                </div>
              </div>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {filteredMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={`sidebar-link flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-200'
                        : 'text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                    }`}
                  >
                    <Icon size={20} className={isActive ? 'text-white' : ''} />
                    <span className="font-medium">{item.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="ml-auto w-2 h-2 rounded-full bg-white"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {currentUser && (
              <div className="p-4 border-t border-gray-100 bg-gradient-to-t from-gray-50 to-white">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-primary-50">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-health-400 flex items-center justify-center text-white font-semibold">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{currentUser.name}</p>
                    <p className="text-xs text-gray-500">{roleNames[currentUser.role]}</p>
                  </div>
                </div>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-6 flex-shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {sidebarOpen ? <X size={20} className="text-gray-600" /> : <Menu size={20} className="text-gray-600" />}
            </button>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                {filteredMenuItems.find(m => m.path === location.pathname)?.label || '首页概览'}
              </h2>
              <p className="text-xs text-gray-500">
                {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/notifications')}
              className="relative p-2 rounded-xl hover:bg-gray-100 transition-all"
            >
              <Bell size={20} className="text-gray-600" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-danger-500 text-white text-xs rounded-full flex items-center justify-center font-medium animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-1 pr-3 rounded-xl hover:bg-gray-100 transition-all"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-health-400 flex items-center justify-center text-white font-semibold">
                  {currentUser?.name.charAt(0)}
                </div>
                <ChevronDown size={16} className="text-gray-500" />
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50"
                  >
                    <button
                      onClick={() => { navigate('/profile'); setUserMenuOpen(false); }}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-3 text-gray-700"
                    >
                      <User size={16} />
                      个人中心
                    </button>
                    <hr className="my-1 border-gray-100" />
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-3 text-danger-600"
                    >
                      <LogOut size={16} />
                      退出登录
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
