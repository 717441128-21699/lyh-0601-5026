import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Download,
  Calendar,
  Users,
  Heart,
  AlertTriangle,
  UserCheck,
  TrendingUp,
  TrendingDown,
  FileSpreadsheet,
  FileDown,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
  ComposedChart,
} from 'recharts';
import { StatCard } from '@/components/UI/StatCard';
import { Badge } from '@/components/UI/Badge';
import { useReportStore } from '@/store/useReportStore';
import { format, subDays } from 'date-fns';

const ReportsPage: React.FC = () => {
  const { currentReport, generateReport, exportToExcel } = useReportStore();

  const [startDate, setStartDate] = useState(format(subDays(new Date(), 6), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateReport = () => {
    setIsGenerating(true);
    setTimeout(() => {
      generateReport(startDate, endDate);
      setIsGenerating(false);
    }, 500);
  };

  const handleExportExcel = () => {
    if (currentReport) {
      exportToExcel(currentReport);
    }
  };

  const dailyChartData = currentReport?.dailyBreakdown.map(d => ({
    date: d.date.slice(5),
    出勤率: d.attendanceRate,
    健康异常: d.healthWarnings,
    过敏事件: d.allergyIncidents,
  })) || [];

  const classChartData = currentReport?.classBreakdown.map(c => ({
    班级: c.className.split('（')[0],
    出勤率: Math.round(c.attendanceRate * 10) / 10,
    健康异常: c.healthAbnormalCount,
    过敏处理: c.allergyHandleCount,
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">运营报表</h1>
          <p className="text-gray-500 mt-1">统计分析托儿所运营数据，支持多维度导出</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleGenerateReport}
            disabled={isGenerating}
            className="btn-primary flex items-center gap-2"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <FileText size={18} />
                生成报表
              </>
            )}
          </button>
          <button
            onClick={handleExportExcel}
            disabled={!currentReport}
            className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={18} />
            导出Excel
          </button>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-gray-400" />
            <span className="text-gray-600 font-medium">统计周期：</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input-field w-auto"
            />
            <span className="text-gray-400">至</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input-field w-auto"
            />
          </div>
          {currentReport && (
            <Badge variant="success" size="sm" className="ml-auto">
              <FileSpreadsheet size={12} className="mr-1" />
              报表已生成
            </Badge>
          )}
        </div>
      </div>

      {currentReport && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Users}
              title="平均出勤率"
              value={`${currentReport.attendanceRate}%`}
              subtitle={`${currentReport.dateRange[0]} ~ ${currentReport.dateRange[1]}`}
              color="primary"
              trend={currentReport.attendanceRate > 90 ? 2.3 : -1.5}
            />
            <StatCard
              icon={AlertTriangle}
              title="健康异常数"
              value={`${currentReport.healthAbnormalCount} 次`}
              subtitle="晨检预警记录"
              color="warning"
              trend={-3.2}
            />
            <StatCard
              icon={Heart}
              title="过敏处理数"
              value={`${currentReport.allergyHandleCount} 次`}
              subtitle="餐谱过敏调整"
              color="health"
              trend={1.8}
            />
            <StatCard
              icon={UserCheck}
              title="教职工在岗率"
              value={`${currentReport.staffAttendanceRate}%`}
              subtitle="含请假调班统计"
              color="danger"
              trend={0.5}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-gray-800 text-lg">每日出勤率趋势</h3>
                <Badge variant="info" size="sm">折线图</Badge>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyChartData}>
                    <defs>
                      <linearGradient id="colorAttendance2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4A90D9" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#4A90D9" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} />
                    <YAxis stroke="#9CA3AF" fontSize={12} domain={[80, 100]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        border: 'none',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                      }}
                      formatter={(value: number) => [`${value}%`, '出勤率']}
                    />
                    <Area
                      type="monotone"
                      dataKey="出勤率"
                      stroke="#4A90D9"
                      strokeWidth={2}
                      fill="url(#colorAttendance2)"
                      name="出勤率(%)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-gray-800 text-lg">每日健康与过敏事件</h3>
                <Badge variant="warning" size="sm">柱状图</Badge>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyChartData}>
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
                    <Legend />
                    <Bar dataKey="健康异常" fill="#FFE66D" radius={[4, 4, 0, 0]} name="健康异常" />
                    <Bar dataKey="过敏事件" fill="#FF6B6B" radius={[4, 4, 0, 0]} name="过敏事件" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-800 text-lg">各班级运营指标对比</h3>
              <Badge variant="success" size="sm">综合对比</Badge>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={classChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="班级" stroke="#9CA3AF" fontSize={12} />
                  <YAxis yAxisId="left" stroke="#9CA3AF" fontSize={12} domain={[80, 100]} />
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
                  <Bar
                    yAxisId="right"
                    dataKey="健康异常"
                    fill="#FFE66D"
                    radius={[4, 4, 0, 0]}
                    name="健康异常"
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="过敏处理"
                    fill="#FF6B6B"
                    radius={[4, 4, 0, 0]}
                    name="过敏处理"
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="出勤率"
                    stroke="#4ECDC4"
                    strokeWidth={2}
                    dot={{ fill: '#4ECDC4', r: 4 }}
                    name="出勤率(%)"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-800 text-lg">每日明细数据</h3>
              <Badge variant="info" size="sm">{currentReport.dailyBreakdown.length} 天</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">日期</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">出勤人数</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">总人数</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">出勤率</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">健康异常</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">过敏事件</th>
                  </tr>
                </thead>
                <tbody>
                  {currentReport.dailyBreakdown.map((day, idx) => (
                    <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 text-sm text-gray-800">{day.date}</td>
                      <td className="py-3 px-4 text-sm text-gray-800">{day.attendance}</td>
                      <td className="py-3 px-4 text-sm text-gray-800">{day.totalChildren}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary-500 rounded-full"
                              style={{ width: `${day.attendanceRate}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-800">{day.attendanceRate}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={day.healthWarnings > 0 ? 'warning' : 'success'}
                          size="sm"
                        >
                          {day.healthWarnings} 次
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={day.allergyIncidents > 0 ? 'danger' : 'success'}
                          size="sm"
                        >
                          {day.allergyIncidents} 次
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-800 text-lg">各班级明细数据</h3>
              <Badge variant="info" size="sm">{currentReport.classBreakdown.length} 个班级</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">班级</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">当前人数</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">出勤率</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">健康异常</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">过敏处理</th>
                  </tr>
                </thead>
                <tbody>
                  {currentReport.classBreakdown.map((cls, idx) => (
                    <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 text-sm text-gray-800 font-medium">{cls.className}</td>
                      <td className="py-3 px-4 text-sm text-gray-800">{cls.currentCount} 人</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                cls.attendanceRate >= 95 ? 'bg-health-500' :
                                cls.attendanceRate >= 90 ? 'bg-primary-500' : 'bg-warning-500'
                              }`}
                              style={{ width: `${cls.attendanceRate}%` }}
                            />
                          </div>
                          <span className={`text-sm ${
                            cls.attendanceRate >= 95 ? 'text-health-600' :
                            cls.attendanceRate >= 90 ? 'text-primary-600' : 'text-warning-600'
                          }`}>
                            {cls.attendanceRate.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={cls.healthAbnormalCount > 0 ? 'warning' : 'success'}
                          size="sm"
                        >
                          {cls.healthAbnormalCount} 次
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={cls.allergyHandleCount > 0 ? 'danger' : 'success'}
                          size="sm"
                        >
                          {cls.allergyHandleCount} 次
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card p-6 bg-gradient-to-r from-primary-50 to-health-50 border-primary-100"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-500 flex items-center justify-center flex-shrink-0">
                <FileDown size={24} className="text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800 text-lg mb-2">数据导出说明</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-700 font-medium mb-1">Excel导出包含：</p>
                    <ul className="text-gray-600 space-y-1">
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                        概览表：关键指标汇总
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                        每日明细表：按天统计数据
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
                        班级明细表：各班级运营数据
                      </li>
                    </ul>
                  </div>
                  <div>
                    <p className="text-gray-700 font-medium mb-1">支持的时间范围：</p>
                    <ul className="text-gray-600 space-y-1">
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-health-500" />
                        日报：单日数据统计
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-health-500" />
                        周报：近7天数据汇总
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-health-500" />
                        月报：自然月数据统计
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}

      {!currentReport && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="card p-12 text-center"
        >
          <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <FileText size={40} className="text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">暂无报表数据</h3>
          <p className="text-gray-500 mb-6">请选择统计周期并点击"生成报表"按钮</p>
          <button onClick={handleGenerateReport} className="btn-primary">
            生成报表
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default ReportsPage;
