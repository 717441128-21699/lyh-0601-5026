import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Scale,
  Ruler,
  Thermometer,
  Droplets,
  Utensils,
  Moon,
  Baby,
  Smile,
  Frown,
  Meh,
  AlertCircle,
  CheckCircle,
  Plus,
  ChevronDown,
  Activity,
  Heart,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
  ComposedChart,
  Bar,
} from 'recharts';
import { Badge } from '@/components/UI/Badge';
import { useHealthStore } from '@/store/useHealthStore';
import { useApplicationStore } from '@/store/useApplicationStore';
import { useUserStore } from '@/store/useUserStore';
import { format, parseISO } from 'date-fns';
import type { Child, DailyRecord, GrowthRecord } from '@/types';

const GrowthPage: React.FC = () => {
  const { currentUser } = useUserStore();
  const { children, getChildById, getChildrenByParent } = useApplicationStore();
  const { getGrowthRecords, getDailyRecords, addGrowthRecord, checkGrowthDeviation } = useHealthStore();

  const [selectedChildId, setSelectedChildId] = useState<string>('child_001');
  const [showAddGrowthModal, setShowAddGrowthModal] = useState(false);
  const [newGrowth, setNewGrowth] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    height: '',
    weight: '',
    headCircumference: '',
  });

  const selectedChild = getChildById(selectedChildId);
  const growthRecords = selectedChild ? getGrowthRecords(selectedChildId) : [];
  const dailyRecords = selectedChild ? getDailyRecords(selectedChildId) : [];

  const displayChildren = currentUser?.role === 'parent'
    ? getChildrenByParent(currentUser.id)
    : children;

  const deviationResult = selectedChild
    ? checkGrowthDeviation(selectedChildId, selectedChild.ageMonths, selectedChild.gender)
    : { deviation: 'normal' as const, percentile: 50, suggestion: '' };

  const growthChartData = growthRecords.map(record => ({
    date: format(parseISO(record.date), 'MM-dd'),
    身高: record.height,
    体重: record.weight,
    BMI: record.bmi,
    百分位: record.percentile,
  }));

  const getDeviationColor = (deviation: string) => {
    switch (deviation) {
      case 'normal': return 'text-health-600 bg-health-50';
      case 'below': return 'text-warning-600 bg-warning-50';
      case 'above': return 'text-danger-600 bg-danger-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getDeviationText = (deviation: string) => {
    switch (deviation) {
      case 'normal': return '正常范围';
      case 'below': return '低于标准';
      case 'above': return '高于标准';
      default: return '未知';
    }
  };

  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case 'happy': return <Smile size={18} className="text-health-500" />;
      case 'unhappy': return <Frown size={18} className="text-danger-500" />;
      default: return <Meh size={18} className="text-warning-500" />;
    }
  };

  const getAppetiteColor = (appetite: string) => {
    switch (appetite) {
      case 'good': return 'bg-health-100 text-health-700';
      case 'poor': return 'bg-danger-100 text-danger-700';
      default: return 'bg-warning-100 text-warning-700';
    }
  };

  const handleAddGrowth = () => {
    if (!selectedChild || !newGrowth.height || !newGrowth.weight) return;

    addGrowthRecord({
      childId: selectedChildId,
      childName: selectedChild.name,
      date: newGrowth.date,
      height: parseFloat(newGrowth.height),
      weight: parseFloat(newGrowth.weight),
      headCircumference: newGrowth.headCircumference ? parseFloat(newGrowth.headCircumference) : undefined,
    });

    setShowAddGrowthModal(false);
    setNewGrowth({
      date: format(new Date(), 'yyyy-MM-dd'),
      height: '',
      weight: '',
      headCircumference: '',
    });
  };

  const latestGrowth = growthRecords[growthRecords.length - 1];
  const latestDaily = dailyRecords[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">成长记录</h1>
          <p className="text-gray-500 mt-1">追踪宝宝的生长发育情况和每日生活记录</p>
        </div>
        <button
          onClick={() => setShowAddGrowthModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={18} />
          添加生长记录
        </button>
      </div>

      <div className="card p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="text-gray-600 font-medium">选择宝宝：</span>
          <div className="relative">
            <select
              value={selectedChildId}
              onChange={(e) => setSelectedChildId(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2 rounded-xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
            >
              {displayChildren.map((child: Child) => (
                <option key={child.id} value={child.id}>
                  {child.avatar} {child.name} - {child.className}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          {selectedChild && (
            <div className="flex items-center gap-3 ml-auto">
              <Badge variant={selectedChild.gender === 'male' ? 'primary' : 'info'} size="sm">
                {selectedChild.gender === 'male' ? '👦 男宝' : '👧 女宝'}
              </Badge>
              <Badge variant="default" size="sm">
                {selectedChild.ageMonths} 个月
              </Badge>
              {selectedChild.allergies.length > 0 && (
                <Badge variant="danger" size="sm">
                  ⚠️ {selectedChild.allergies.length} 项过敏
                </Badge>
              )}
            </div>
          )}
        </div>
      </div>

      {selectedChild && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                  <Ruler size={24} className="text-primary-600" />
                </div>
                <Badge variant="info" size="sm">最新</Badge>
              </div>
              <p className="text-gray-500 text-sm mb-1">身高</p>
              <p className="text-2xl font-bold text-gray-800">
                {latestGrowth?.height || '--'} <span className="text-sm font-normal text-gray-400">cm</span>
              </p>
              {growthRecords.length >= 2 && (
                <p className="text-xs text-health-600 mt-2 flex items-center gap-1">
                  <TrendingUp size={12} />
                  较上月 +{(growthRecords[growthRecords.length - 1].height - growthRecords[growthRecords.length - 2].height).toFixed(1)} cm
                </p>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-health-100 flex items-center justify-center">
                  <Scale size={24} className="text-health-600" />
                </div>
                <Badge variant="info" size="sm">最新</Badge>
              </div>
              <p className="text-gray-500 text-sm mb-1">体重</p>
              <p className="text-2xl font-bold text-gray-800">
                {latestGrowth?.weight || '--'} <span className="text-sm font-normal text-gray-400">kg</span>
              </p>
              {growthRecords.length >= 2 && (
                <p className="text-xs text-health-600 mt-2 flex items-center gap-1">
                  <TrendingUp size={12} />
                  较上月 +{(growthRecords[growthRecords.length - 1].weight - growthRecords[growthRecords.length - 2].weight).toFixed(1)} kg
                </p>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-warning-100 flex items-center justify-center">
                  <Activity size={24} className="text-warning-600" />
                </div>
                <Badge variant="default" size="sm">BMI</Badge>
              </div>
              <p className="text-gray-500 text-sm mb-1">BMI指数</p>
              <p className="text-2xl font-bold text-gray-800">
                {latestGrowth?.bmi || '--'}
              </p>
              <p className={`text-xs mt-2 px-2 py-1 rounded-lg inline-block ${getDeviationColor(deviationResult.deviation)}`}>
                {getDeviationText(deviationResult.deviation)}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-danger-100 flex items-center justify-center">
                  <Heart size={24} className="text-danger-600" />
                </div>
                <Badge variant="default" size="sm">百分位</Badge>
              </div>
              <p className="text-gray-500 text-sm mb-1">生长百分位</p>
              <p className="text-2xl font-bold text-gray-800">
                {latestGrowth?.percentile || '--'} <span className="text-sm font-normal text-gray-400">%</span>
              </p>
              <p className="text-xs text-gray-500 mt-2">
                高于 {latestGrowth?.percentile || 0}% 的同龄儿童
              </p>
            </motion.div>
          </div>

          {deviationResult.suggestion && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`p-4 rounded-xl border ${
                deviationResult.deviation === 'normal'
                  ? 'bg-health-50 border-health-200'
                  : 'bg-warning-50 border-warning-200'
              }`}
            >
              <div className="flex items-start gap-3">
                {deviationResult.deviation === 'normal' ? (
                  <CheckCircle size={24} className="text-health-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={24} className="text-warning-500 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p className={`font-medium ${
                    deviationResult.deviation === 'normal' ? 'text-health-700' : 'text-warning-700'
                  }`}>
                    {deviationResult.deviation === 'normal' ? '发育良好' : '健康建议'}
                  </p>
                  <p className={`text-sm mt-1 ${
                    deviationResult.deviation === 'normal' ? 'text-health-600' : 'text-warning-600'
                  }`}>
                    {deviationResult.suggestion}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-gray-800 text-lg">身高体重生长曲线</h3>
                <Badge variant="success" size="sm">近{growthRecords.length}个月</Badge>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={growthChartData}>
                    <defs>
                      <linearGradient id="colorHeight" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4A90D9" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#4A90D9" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} />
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
                    <Legend />
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="身高"
                      stroke="#4A90D9"
                      strokeWidth={2}
                      fill="url(#colorHeight)"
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
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-gray-800 text-lg">BMI与百分位趋势</h3>
                <Badge variant="info" size="sm">数据分析</Badge>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={growthChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} />
                    <YAxis yAxisId="left" stroke="#9CA3AF" fontSize={12} />
                    <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" fontSize={12} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        border: 'none',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                      }}
                    />
                    <Legend />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="BMI"
                      stroke="#FF6B6B"
                      strokeWidth={2}
                      dot={{ fill: '#FF6B6B', r: 4 }}
                      name="BMI"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="百分位"
                      stroke="#FFE66D"
                      strokeWidth={2}
                      dot={{ fill: '#FFE66D', r: 4 }}
                      name="百分位(%)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          {latestDaily && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-gray-800 text-lg">今日生活记录</h3>
                <div className="flex items-center gap-3">
                  <Badge variant="default" size="sm">{latestDaily.date}</Badge>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">心情：</span>
                    {getMoodIcon(latestDaily.mood)}
                    <span className="text-sm text-gray-600">{latestDaily.moodName}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-primary-50 to-health-50">
                  <div className="flex items-center gap-2 mb-3">
                    <Utensils size={18} className="text-primary-500" />
                    <span className="font-medium text-gray-700">饮食情况</span>
                  </div>
                  <div className="space-y-2">
                    {latestDaily.meals.map((meal, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">{meal.typeName}</span>
                        <Badge className={getAppetiteColor(meal.appetite)} size="sm">
                          {meal.appetite === 'good' ? '好' : meal.appetite === 'poor' ? '差' : '一般'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-br from-health-50 to-warning-50">
                  <div className="flex items-center gap-2 mb-3">
                    <Droplets size={18} className="text-health-500" />
                    <span className="font-medium text-gray-700">饮水量</span>
                  </div>
                  <p className="text-3xl font-bold text-gray-800">
                    {latestDaily.waterIntake}
                    <span className="text-sm font-normal text-gray-400 ml-1">ml</span>
                  </p>
                  <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-health-400 rounded-full transition-all"
                      style={{ width: `${Math.min((latestDaily.waterIntake / 1000) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">目标 1000ml</p>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-br from-warning-50 to-danger-50">
                  <div className="flex items-center gap-2 mb-3">
                    <Moon size={18} className="text-warning-500" />
                    <span className="font-medium text-gray-700">午睡情况</span>
                  </div>
                  {latestDaily.naps.map((nap, idx) => (
                    <div key={idx} className="space-y-2">
                      <p className="text-sm text-gray-600">
                        {nap.startTime} - {nap.endTime}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">睡眠质量</span>
                        <Badge variant={nap.quality === 'good' ? 'success' : nap.quality === 'poor' ? 'danger' : 'warning'} size="sm">
                          {nap.qualityName}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-br from-danger-50 to-primary-50">
                  <div className="flex items-center gap-2 mb-3">
                    <Baby size={18} className="text-danger-500" />
                    <span className="font-medium text-gray-700">换尿布</span>
                  </div>
                  <p className="text-3xl font-bold text-gray-800">
                    {latestDaily.diaperChanges.length}
                    <span className="text-sm font-normal text-gray-400 ml-1">次</span>
                  </p>
                  <div className="mt-3 space-y-1">
                    {latestDaily.diaperChanges.slice(0, 3).map((diaper, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">{diaper.time}</span>
                        <span className={`px-2 py-0.5 rounded-full ${
                          diaper.type === 'wet' ? 'bg-primary-100 text-primary-700' :
                          diaper.type === 'soiled' ? 'bg-warning-100 text-warning-700' :
                          'bg-danger-100 text-danger-700'
                        }`}>
                          {diaper.typeName}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {latestDaily.activities.length > 0 && (
                <div className="mt-4 p-4 rounded-xl bg-gray-50">
                  <p className="text-sm font-medium text-gray-700 mb-2">今日活动</p>
                  <div className="flex flex-wrap gap-2">
                    {latestDaily.activities.map((activity, idx) => (
                      <Badge key={idx} variant="default" size="sm">
                        {activity}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {latestDaily.remark && (
                <div className="mt-4 p-4 rounded-xl bg-primary-50 border border-primary-100">
                  <p className="text-sm text-primary-700">
                    <span className="font-medium">老师备注：</span>
                    {latestDaily.remark}
                  </p>
                </div>
              )}
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-800 text-lg">生长记录历史</h3>
              <Badge variant="info" size="sm">共 {growthRecords.length} 条记录</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">日期</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">身高(cm)</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">体重(kg)</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">头围(cm)</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">BMI</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">百分位</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {growthRecords.slice().reverse().map((record: GrowthRecord) => (
                    <tr key={record.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 text-sm text-gray-800">{record.date}</td>
                      <td className="py-3 px-4 text-sm text-gray-800">{record.height}</td>
                      <td className="py-3 px-4 text-sm text-gray-800">{record.weight}</td>
                      <td className="py-3 px-4 text-sm text-gray-800">{record.headCircumference || '-'}</td>
                      <td className="py-3 px-4 text-sm text-gray-800">{record.bmi}</td>
                      <td className="py-3 px-4 text-sm text-gray-800">{record.percentile}%</td>
                      <td className="py-3 px-4">
                        <Badge className={getDeviationColor(record.deviation)} size="sm">
                          {getDeviationText(record.deviation)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </>
      )}

      {showAddGrowthModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-md"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-6">添加生长记录</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">测量日期</label>
                <input
                  type="date"
                  value={newGrowth.date}
                  onChange={(e) => setNewGrowth({ ...newGrowth, date: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">身高 (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="请输入身高"
                  value={newGrowth.height}
                  onChange={(e) => setNewGrowth({ ...newGrowth, height: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">体重 (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="请输入体重"
                  value={newGrowth.weight}
                  onChange={(e) => setNewGrowth({ ...newGrowth, weight: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">头围 (cm) <span className="text-gray-400 font-normal">选填</span></label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="请输入头围"
                  value={newGrowth.headCircumference}
                  onChange={(e) => setNewGrowth({ ...newGrowth, headCircumference: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddGrowthModal(false)}
                className="flex-1 py-2 px-4 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAddGrowth}
                className="flex-1 btn-primary"
              >
                保存记录
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default GrowthPage;
