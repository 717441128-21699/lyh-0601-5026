import React from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Heart,
  AlertTriangle,
  UserCheck,
  Utensils,
  Calendar,
  Wind,
  TrendingUp,
  ArrowRight,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { StatCard } from '@/components/UI/StatCard';
import { Badge } from '@/components/UI/Badge';
import { useUserStore } from '@/store/useUserStore';
import { useApplicationStore } from '@/store/useApplicationStore';
import { useHealthStore } from '@/store/useHealthStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { useStaffStore } from '@/store/useStaffStore';
import { format } from 'date-fns';

const DashboardPage: React.FC = () => {
  const { currentUser } = useUserStore();
  const { children, classes, applications } = useApplicationStore();
  const { warningOrders, sensorData, getMorningChecksByDate } = useHealthStore();
  const { notifications } = useNotificationStore();
  const { staff } = useStaffStore();

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayChecks = getMorningChecksByDate(today);
  const pendingWarnings = warningOrders.filter(w => w.status === 'pending').length;
  const processingWarnings = warningOrders.filter(w => w.status === 'processing').length;
  const pendingApplications = applications.filter(a => a.status === 'pending' || a.status === 'reviewing').length;
  const onDutyStaff = staff.filter(s => s.status === 'active').length;

  const attendanceData = [
    { date: '周一', 出勤: 95, 健康: 92 },
    { date: '周二', 出勤: 93, 健康: 90 },
    { date: '周三', 出勤: 96, 健康: 94 },
    { date: '周四', 出勤: 94, 健康: 91 },
    { date: '周五', 出勤: 92, 健康: 88 },
    { date: '周六', 出勤: 0, 健康: 0 },
    { date: '周日', 出勤: 0, 健康: 0 },
  ];

  const growthData = [
    { month: '1月', 身高: 75, 体重: 10 },
    { month: '2月', 身高: 77, 体重: 10.3 },
    { month: '3月', 身高: 79, 体重: 10.6 },
    { month: '4月', 身高: 81, 体重: 10.9 },
    { month: '5月', 身高: 83, 体重: 11.2 },
    { month: '6月', 身高: 85, 体重: 11.5 },
  ];

  const recentNotifications = notifications.slice(0, 5);
  const recentWarnings = warningOrders.slice(0, 3);

  const roleNames: Record<string, string> = {
    admin: '系统管理员',
    director: '园长',
    doctor: '保健医',
    teacher: '教职工',
    parent: '家长',
  };

  const welcomeMessages: Record<string, string> = {
    admin: '欢迎使用智能托育管理系统，您可以进行系统管理和配置。',
    director: '欢迎，园长！今日运营数据已为您汇总，请查看。',
    doctor: '欢迎，保健医！请关注今日晨检异常情况。',
    teacher: '欢迎，老师！请查看您今日的排班和负责的宝宝。',
    parent: '欢迎，家长！您可以查看宝宝的在园情况和成长记录。',
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6 bg-gradient-to-r from-primary-500 to-health-400 text-white"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">
              您好，{currentUser?.name} 👋
            </h2>
            <p className="text-white/80">{welcomeMessages[currentUser?.role || 'parent']}</p>
            <div className="flex items-center gap-3 mt-4">
              <Badge variant="default" size="sm" className="bg-white/20 text-white border-0">
                <Clock size={12} className="mr-1" />
                {roleNames[currentUser?.role || 'parent']}
              </Badge>
              <span className="text-white/70 text-sm">
                {new Date().toLocaleDateString('zh-CN', { weekday: 'long' })}
              </span>
            </div>
          </div>
          <div className="hidden sm:block">
            <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center text-5xl">
              🌞
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          title="在园宝宝"
          value={`${children.length} 人`}
          subtitle={`${classes.length} 个班级`}
          color="primary"
          trend={2.5}
        />
        <StatCard
          icon={Heart}
          title="今日晨检"
          value={`${todayChecks.length} 次`}
          subtitle={`${todayChecks.filter(c => c.status === 'normal').length} 人正常`}
          color="health"
          trend={-1.2}
        />
        <StatCard
          icon={AlertTriangle}
          title="待处理预警"
          value={`${pendingWarnings + processingWarnings} 条`}
          subtitle={`${pendingWarnings} 待分配 ${processingWarnings} 处理中`}
          color="warning"
        />
        <StatCard
          icon={UserCheck}
          title="在岗教职工"
          value={`${onDutyStaff} 人`}
          subtitle={`${staff.length} 人总计`}
          color="danger"
          trend={5}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-800 text-lg">本周出勤与健康趋势</h3>
            <Badge variant="info" size="sm">近7天</Badge>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceData}>
                <defs>
                  <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4A90D9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4A90D9" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4ECDC4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4ECDC4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="出勤"
                  stroke="#4A90D9"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorAttendance)"
                />
                <Area
                  type="monotone"
                  dataKey="健康"
                  stroke="#4ECDC4"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorHealth)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 text-lg">快速操作</h3>
          </div>
          <div className="space-y-3">
            <button className="w-full p-4 rounded-xl bg-primary-50 hover:bg-primary-100 transition-colors flex items-center gap-3 text-left group">
              <div className="w-10 h-10 rounded-lg bg-primary-500 flex items-center justify-center text-white">
                <Utensils size={20} />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-800 group-hover:text-primary-600">查看今日餐谱</p>
                <p className="text-xs text-gray-500">营养配餐 · 过敏提醒</p>
              </div>
              <ArrowRight size={16} className="text-gray-400 group-hover:text-primary-500" />
            </button>

            <button className="w-full p-4 rounded-xl bg-health-50 hover:bg-health-100 transition-colors flex items-center gap-3 text-left group">
              <div className="w-10 h-10 rounded-lg bg-health-400 flex items-center justify-center text-white">
                <Calendar size={20} />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-800 group-hover:text-health-600">今日排班</p>
                <p className="text-xs text-gray-500">教职工排班 · 请假管理</p>
              </div>
              <ArrowRight size={16} className="text-gray-400 group-hover:text-health-500" />
            </button>

            <button className="w-full p-4 rounded-xl bg-warning-50 hover:bg-warning-100 transition-colors flex items-center gap-3 text-left group">
              <div className="w-10 h-10 rounded-lg bg-warning-400 flex items-center justify-center text-white">
                <Wind size={20} />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-800 group-hover:text-warning-600">环境监测</p>
                <p className="text-xs text-gray-500">温湿度 · 烟雾监测</p>
              </div>
              <ArrowRight size={16} className="text-gray-400 group-hover:text-warning-500" />
            </button>

            <button className="w-full p-4 rounded-xl bg-danger-50 hover:bg-danger-100 transition-colors flex items-center gap-3 text-left group">
              <div className="w-10 h-10 rounded-lg bg-danger-400 flex items-center justify-center text-white">
                <TrendingUp size={20} />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-800 group-hover:text-danger-600">成长记录</p>
                <p className="text-xs text-gray-500">生长曲线 · 每日记录</p>
              </div>
              <ArrowRight size={16} className="text-gray-400 group-hover:text-danger-500" />
            </button>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 text-lg">预警工单</h3>
            <Badge variant="danger" size="sm">{pendingWarnings + processingWarnings} 待处理</Badge>
          </div>
          <div className="space-y-3">
            {recentWarnings.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <CheckCircle size={40} className="mx-auto mb-2 opacity-50" />
                <p>暂无预警工单</p>
              </div>
            ) : (
              recentWarnings.map((warning) => (
                <div
                  key={warning.id}
                  className="p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors border border-gray-100"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          warning.level === 'high'
                            ? 'bg-danger-100 text-danger-600'
                            : warning.level === 'medium'
                            ? 'bg-warning-100 text-warning-600'
                            : 'bg-primary-100 text-primary-600'
                        }`}
                      >
                        {warning.level === 'high' ? (
                          <AlertCircle size={20} />
                        ) : (
                          <AlertTriangle size={20} />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{warning.childName}</p>
                        <p className="text-sm text-gray-500">{warning.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge
                            variant={
                              warning.status === 'pending'
                                ? 'warning'
                                : warning.status === 'processing'
                                ? 'info'
                                : 'success'
                            }
                            size="sm"
                          >
                            {warning.status === 'pending'
                              ? '待分配'
                              : warning.status === 'processing'
                              ? '处理中'
                              : '已完成'}
                          </Badge>
                          <span className="text-xs text-gray-400">{warning.createdAt}</span>
                        </div>
                      </div>
                    </div>
                    {warning.suggestHomeObservation && (
                      <Badge variant="danger" size="sm">建议居家</Badge>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 text-lg">最新通知</h3>
            <Badge variant="info" size="sm">{recentNotifications.length} 条</Badge>
          </div>
          <div className="space-y-3">
            {recentNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 rounded-xl transition-colors border ${
                  notification.read
                    ? 'bg-white border-gray-100'
                    : 'bg-primary-50 border-primary-100'
                }`}
              >
                <div className="flex items-start gap-3">
                  {!notification.read && (
                    <div className="w-2 h-2 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className={`font-medium ${notification.read ? 'text-gray-600' : 'text-gray-800'}`}>
                        {notification.title}
                      </p>
                      <Badge
                        variant={
                          notification.type === 'warning'
                            ? 'danger'
                            : notification.type === 'application'
                            ? 'info'
                            : 'default'
                        }
                        size="sm"
                      >
                        {notification.typeName}
                      </Badge>
                    </div>
                    <p className={`text-sm mt-1 ${notification.read ? 'text-gray-400' : 'text-gray-500'}`}>
                      {notification.content}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">{notification.createdAt}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="card p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-gray-800 text-lg">平均生长曲线</h3>
          <Badge variant="success" size="sm">近6个月</Badge>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={growthData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
              <YAxis yAxisId="left" stroke="#9CA3AF" fontSize={12} />
              <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="身高"
                stroke="#4A90D9"
                strokeWidth={2}
                dot={{ fill: '#4A90D9', r: 4 }}
                name="身高(cm)"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="体重"
                stroke="#4ECDC4"
                strokeWidth={2}
                dot={{ fill: '#4ECDC4', r: 4 }}
                name="体重(kg)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
};

export default DashboardPage;
