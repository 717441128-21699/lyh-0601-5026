import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  CheckCheck,
  Trash2,
  Filter,
  FileText,
  AlertTriangle,
  Utensils,
  Calendar,
  Wind,
  TrendingUp,
  Settings,
  ChevronDown,
  Search,
} from 'lucide-react';
import { Badge } from '@/components/UI/Badge';
import { useNotificationStore } from '@/store/useNotificationStore';
import { useUserStore } from '@/store/useUserStore';
import type { Notification, NotificationType } from '@/types';

const NotificationsPage: React.FC = () => {
  const { currentUser } = useUserStore();
  const {
    notifications,
    getNotificationsByUser,
    getNotificationsByType,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotificationStore();

  const [filterType, setFilterType] = useState<NotificationType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const userId = currentUser?.id || '';
  const userNotifications = getNotificationsByUser(userId);
  const unreadCount = getUnreadCount(userId);

  const filteredNotifications = userNotifications.filter(notification => {
    const matchesType = filterType === 'all' || notification.type === filterType;
    const matchesSearch = notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notification.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const typeFilters: { value: NotificationType | 'all'; label: string; icon: React.ReactNode }[] = [
    { value: 'all', label: '全部', icon: <Bell size={16} /> },
    { value: 'application', label: '入托申请', icon: <FileText size={16} /> },
    { value: 'morning_check', label: '晨检预警', icon: <AlertTriangle size={16} /> },
    { value: 'menu', label: '餐谱调整', icon: <Utensils size={16} /> },
    { value: 'schedule', label: '排班变动', icon: <Calendar size={16} /> },
    { value: 'environment', label: '环境预警', icon: <Wind size={16} /> },
    { value: 'growth', label: '成长记录', icon: <TrendingUp size={16} /> },
    { value: 'system', label: '系统通知', icon: <Settings size={16} /> },
  ];

  const getTypeIcon = (type: NotificationType) => {
    switch (type) {
      case 'application': return <FileText size={18} />;
      case 'morning_check': return <AlertTriangle size={18} />;
      case 'menu': return <Utensils size={18} />;
      case 'schedule': return <Calendar size={18} />;
      case 'environment': return <Wind size={18} />;
      case 'growth': return <TrendingUp size={18} />;
      case 'system': return <Settings size={18} />;
      default: return <Bell size={18} />;
    }
  };

  const getTypeColor = (type: NotificationType, priority?: string) => {
    if (priority === 'high') return 'bg-danger-100 text-danger-600';
    if (priority === 'medium') return 'bg-warning-100 text-warning-600';
    switch (type) {
      case 'application': return 'bg-primary-100 text-primary-600';
      case 'morning_check': return 'bg-warning-100 text-warning-600';
      case 'menu': return 'bg-health-100 text-health-600';
      case 'schedule': return 'bg-primary-100 text-primary-600';
      case 'environment': return 'bg-danger-100 text-danger-600';
      case 'growth': return 'bg-health-100 text-health-600';
      case 'system': return 'bg-gray-100 text-gray-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const handleMarkAsRead = (notificationId: string) => {
    markAsRead(notificationId, userId);
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead(userId);
  };

  const handleDelete = (notificationId: string) => {
    deleteNotification(notificationId);
  };

  const isRead = (notification: Notification) => {
    return notification.readBy.includes(userId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">通知中心</h1>
          <p className="text-gray-500 mt-1">查看所有系统通知和消息提醒</p>
        </div>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              <CheckCheck size={18} />
              全部已读
              <Badge variant="danger" size="sm">{unreadCount}</Badge>
            </button>
          )}
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="搜索通知..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter size={18} className="text-gray-400" />
            <div className="flex flex-wrap gap-2">
              {typeFilters.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setFilterType(filter.value)}
                  className={`px-3 py-1.5 rounded-xl text-sm flex items-center gap-1.5 transition-colors ${
                    filterType === filter.value
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {filter.icon}
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card p-12 text-center"
          >
            <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Bell size={40} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-800 mb-2">暂无通知</h3>
            <p className="text-gray-500">
              {filterType !== 'all' ? '当前筛选条件下没有通知' : '您还没有收到任何通知'}
            </p>
          </motion.div>
        ) : (
          filteredNotifications.map((notification, index) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`card p-4 transition-all ${
                !isRead(notification) ? 'border-l-4 border-l-primary-500 bg-primary-50/30' : ''
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${getTypeColor(notification.type, notification.priority)}`}>
                  {notification.icon ? (
                    <span className="text-2xl">{notification.icon}</span>
                  ) : (
                    getTypeIcon(notification.type)
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className={`font-medium ${
                          !isRead(notification) ? 'text-gray-900' : 'text-gray-600'
                        }`}>
                          {notification.title}
                        </h4>
                        {!isRead(notification) && (
                          <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />
                        )}
                        {notification.priority === 'high' && (
                          <Badge variant="danger" size="sm">紧急</Badge>
                        )}
                      </div>
                      <p className={`text-sm mt-1 line-clamp-2 ${
                        !isRead(notification) ? 'text-gray-600' : 'text-gray-400'
                      }`}>
                        {notification.content}
                      </p>
                      <div className="flex items-center gap-3 mt-2">
                        <Badge variant="default" size="sm">
                          {notification.typeName}
                        </Badge>
                        <span className="text-xs text-gray-400">
                          {notification.createdAt}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {!isRead(notification) && (
                        <button
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-primary-500"
                          title="标记已读"
                        >
                          <CheckCheck size={18} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(notification.id)}
                        className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-danger-500"
                        title="删除"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <div className="card p-6 bg-gradient-to-r from-gray-50 to-primary-50/30">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
            <Bell size={24} className="text-primary-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800 mb-2">通知推送说明</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div className="p-3 rounded-xl bg-white">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-6 h-6 rounded-lg bg-danger-100 flex items-center justify-center">
                    <AlertTriangle size={14} className="text-danger-600" />
                  </div>
                  <span className="font-medium text-gray-700">实时推送</span>
                </div>
                <p className="text-gray-500 text-xs">晨检异常、环境预警等紧急通知实时推送</p>
              </div>
              <div className="p-3 rounded-xl bg-white">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-6 h-6 rounded-lg bg-warning-100 flex items-center justify-center">
                    <Bell size={14} className="text-warning-600" />
                  </div>
                  <span className="font-medium text-gray-700">多渠道通知</span>
                </div>
                <p className="text-gray-500 text-xs">支持APP推送、短信、微信等多种通知方式</p>
              </div>
              <div className="p-3 rounded-xl bg-white">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-6 h-6 rounded-lg bg-health-100 flex items-center justify-center">
                    <Settings size={14} className="text-health-600" />
                  </div>
                  <span className="font-medium text-gray-700">个性化设置</span>
                </div>
                <p className="text-gray-500 text-xs">可在个人中心自定义通知接收偏好</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
