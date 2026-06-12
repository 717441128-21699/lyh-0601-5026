import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  UserCheck,
  UserX,
  RefreshCw,
  Plus,
  CheckCircle,
  AlertCircle,
  X,
} from 'lucide-react';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Badge } from '@/components/UI/Badge';
import { StatCard } from '@/components/UI/StatCard';
import { useStaffStore } from '@/store/useStaffStore';
import { useApplicationStore } from '@/store/useApplicationStore';
import { useUserStore } from '@/store/useUserStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { format, addDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { LeaveRecord } from '@/types';

const leaveSchema = z.object({
  staffId: z.string().min(1, '请选择教职工'),
  startDate: z.string().min(1, '请选择开始日期'),
  endDate: z.string().min(1, '请选择结束日期'),
  type: z.enum(['sick', 'personal', 'annual', 'other']),
  reason: z.string().min(1, '请填写请假原因'),
});

type LeaveFormData = z.infer<typeof leaveSchema>;

const SchedulePage: React.FC = () => {
  const { staff, leaveRecords, schedules, getSchedules, getSchedulesByClass, submitLeaveRequest, approveLeave, rejectLeave, generateScheduleForDate, recalculateSchedules } = useStaffStore();
  const { classes } = useApplicationStore();
  const { currentUser } = useUserStore();
  const { addNotification } = useNotificationStore();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'schedule' | 'leave'>('schedule');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<LeaveFormData>({
    resolver: zodResolver(leaveSchema),
  });

  const todaySchedules = getSchedules(selectedDate);
  const pendingLeaves = leaveRecords.filter(l => l.status === 'pending');
  const onDutyStaff = [...new Set(todaySchedules.map(s => s.staffId))].length;
  const onLeaveStaff = leaveRecords.filter(l => l.status === 'approved' && l.startDate <= selectedDate && l.endDate >= selectedDate).length;

  const shiftNames: Record<string, string> = {
    full: '全天',
    morning: '早班',
    afternoon: '晚班',
    backup: '备班',
  };

  const leaveTypeNames: Record<string, string> = {
    sick: '病假',
    personal: '事假',
    annual: '年假',
    other: '其他',
  };

  const statusNames: Record<string, string> = {
    pending: '待审批',
    approved: '已批准',
    rejected: '已拒绝',
  };

  const statusColors: Record<string, 'warning' | 'success' | 'danger'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
  };

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(new Date(), i);
    return format(date, 'yyyy-MM-dd');
  });

  const onSubmitLeave = async (data: LeaveFormData) => {
    try {
      const leaveData = {
        staffId: data.staffId,
        startDate: data.startDate,
        endDate: data.endDate,
        type: data.type,
        reason: data.reason,
        staffName: staff.find(s => s.id === data.staffId)?.name || '',
      };
      await submitLeaveRequest(leaveData);
      
      recalculateSchedules();
      
      addNotification({
        type: 'system',
        typeName: '排班通知',
        title: '新的请假申请',
        content: `${staff.find(s => s.id === data.staffId)?.name} 提交了${leaveTypeNames[data.type]}申请`,
        targetUserId: '',
        targetRole: 'director',
        relatedId: '',
      });

      setShowLeaveModal(false);
      reset();
    } catch (error) {
      console.error('请假申请提交失败:', error);
    }
  };

  const handleApprove = (leaveId: string) => {
    approveLeave(leaveId);
    recalculateSchedules();
    
    const leave = leaveRecords.find(l => l.id === leaveId);
    if (leave) {
      addNotification({
        type: 'system',
        typeName: '审批通知',
        title: '请假已批准',
        content: `您的${leaveTypeNames[leave.type]}申请已批准`,
        targetUserId: leave.staffId,
        targetRole: 'teacher',
        relatedId: leaveId,
      });
    }
  };

  const handleReject = (leaveId: string) => {
    rejectLeave(leaveId);
    
    const leave = leaveRecords.find(l => l.id === leaveId);
    if (leave) {
      addNotification({
        type: 'system',
        typeName: '审批通知',
        title: '请假已拒绝',
        content: `您的${leaveTypeNames[leave.type]}申请已拒绝`,
        targetUserId: leave.staffId,
        targetRole: 'teacher',
        relatedId: leaveId,
      });
    }
  };

  const positionNames: Record<string, string> = {
    director: '园长',
    doctor: '保健医',
    teacher: '主班老师',
    assistant: '配班老师',
    nurse: '保育员',
    cook: '厨师',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('schedule')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === 'schedule'
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            排班表
          </button>
          <button
            onClick={() => setActiveTab('leave')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === 'leave'
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            请假管理 {pendingLeaves.length > 0 && `(${pendingLeaves.length})`}
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => generateScheduleForDate(selectedDate)}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw size={18} />
            重新排班
          </button>
          {currentUser?.role !== 'parent' && (
            <button
              onClick={() => setShowLeaveModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={18} />
              请假申请
            </button>
          )}
        </div>
      </div>

      {activeTab === 'schedule' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={UserCheck}
              title="今日在岗"
              value={`${onDutyStaff} 人`}
              subtitle={`${staff.length} 人总计`}
              color="health"
            />
            <StatCard
              icon={UserX}
              title="今日请假"
              value={`${onLeaveStaff} 人`}
              color="warning"
            />
            <StatCard
              icon={Calendar}
              title="今日排班"
              value={`${todaySchedules.length} 条`}
              color="primary"
            />
            <StatCard
              icon={AlertCircle}
              title="待审批请假"
              value={pendingLeaves.length}
              color="danger"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {weekDates.map((date) => {
              const isSelected = date === selectedDate;
              const dayDate = new Date(date);
              return (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`px-4 py-3 rounded-xl font-medium transition-all flex-shrink-0 text-center min-w-[80px] ${
                    isSelected
                      ? 'bg-primary-500 text-white shadow-lg'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <p className="text-xs opacity-80">
                    {format(dayDate, 'EEE', { locale: zhCN })}
                  </p>
                  <p className="text-lg font-bold">{format(dayDate, 'd')}</p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {classes.map((cls, classIndex) => {
              const classSchedules = getSchedulesByClass(cls.id, selectedDate);
              
              return (
                <motion.div
                  key={cls.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: classIndex * 0.1 }}
                  className="card p-6"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{cls.name}</h3>
                      <p className="text-sm text-gray-500">师生比 {cls.teacherStudentRatio}</p>
                    </div>
                    <Badge variant="info" size="sm">
                      {cls.currentCount}人
                    </Badge>
                  </div>

                  {classSchedules.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <Calendar size={32} className="mx-auto mb-2 opacity-50" />
                      <p className="text-sm">暂无排班</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {classSchedules.map((schedule, index) => {
                        const staffMember = staff.find(s => s.id === schedule.staffId);
                        const isOnLeave = leaveRecords.some(
                          l => l.status === 'approved' && 
                               l.staffId === schedule.staffId && 
                               l.startDate <= selectedDate && 
                               l.endDate >= selectedDate
                        );
                        
                        return (
                          <motion.div
                            key={schedule.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: classIndex * 0.1 + index * 0.05 }}
                            className={`p-4 rounded-xl ${isOnLeave ? 'bg-warning-50 border-2 border-warning-200' : 'bg-gray-50'}`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-health-400 flex items-center justify-center text-white font-semibold">
                                  {staffMember?.name.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-medium text-gray-800">{staffMember?.name}</p>
                                  <p className="text-xs text-gray-500">
                                    {staffMember ? positionNames[staffMember.position] : ''}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <Badge
                                  variant={isOnLeave ? 'danger' : 'success'}
                                  size="sm"
                                >
                                  {isOnLeave ? '请假' : shiftNames[schedule.type]}
                                </Badge>
                                {schedule.startTime && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    {schedule.startTime} - {schedule.endTime}
                                  </p>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">应配人数</span>
                      <span className="font-semibold">{Math.ceil(cls.currentCount / 5)} 人</span>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span className="text-gray-500">实配人数</span>
                      <span className={`font-semibold ${classSchedules.filter(s => !leaveRecords.some(l => l.status === 'approved' && l.staffId === s.staffId && l.startDate <= selectedDate && l.endDate >= selectedDate)).length >= Math.ceil(cls.currentCount / 5) ? 'text-health-600' : 'text-danger-600'}`}>
                        {classSchedules.filter(s => !leaveRecords.some(l => l.status === 'approved' && l.staffId === s.staffId && l.startDate <= selectedDate && l.endDate >= selectedDate)).length} 人
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-gray-800 text-lg mb-4">教职工列表</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {staff.map((s) => {
                const isOnLeave = leaveRecords.some(
                  l => l.status === 'approved' && 
                       l.staffId === s.id && 
                       l.startDate <= selectedDate && 
                       l.endDate >= selectedDate
                );
                const todaySchedule = todaySchedules.find(sc => sc.staffId === s.id);
                
                return (
                  <div
                    key={s.id}
                    className={`p-4 rounded-xl ${isOnLeave ? 'bg-warning-50 border-2 border-warning-200' : 'bg-gray-50'}`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-health-400 flex items-center justify-center text-white font-semibold text-lg">
                        {s.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{s.name}</p>
                        <p className="text-xs text-gray-500">{positionNames[s.position]}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isOnLeave ? (
                        <Badge variant="danger" size="sm">请假中</Badge>
                      ) : todaySchedule ? (
                        <Badge variant="success" size="sm">{shiftNames[todaySchedule.type]}</Badge>
                      ) : (
                        <Badge variant="default" size="sm">休息</Badge>
                      )}
                      {s.status === 'active' ? (
                        <Badge variant="info" size="sm">在职</Badge>
                      ) : (
                        <Badge variant="default" size="sm">离职</Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {activeTab === 'leave' && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 text-lg mb-4">请假申请</h3>
          
          {leaveRecords.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Calendar size={48} className="mx-auto mb-3 opacity-50" />
              <p>暂无请假记录</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">申请人</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">类型</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">日期</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">原因</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">状态</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {leaveRecords.map((leave) => (
                    <tr key={leave.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-health-400 flex items-center justify-center text-white text-sm font-semibold">
                            {leave.staffName.charAt(0)}
                          </div>
                          <span className="font-medium text-gray-800">{leave.staffName}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant="info" size="sm">
                          {leaveTypeNames[leave.type]}
                        </Badge>
                      </td>
                      <td className="py-4 px-4 text-gray-700">
                        {leave.startDate} ~ {leave.endDate}
                      </td>
                      <td className="py-4 px-4 text-gray-700 max-w-xs truncate">
                        {leave.reason}
                      </td>
                      <td className="py-4 px-4">
                        <Badge variant={statusColors[leave.status]} size="sm">
                          {statusNames[leave.status]}
                        </Badge>
                      </td>
                      <td className="py-4 px-4">
                        {leave.status === 'pending' && currentUser?.role === 'director' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApprove(leave.id)}
                              className="px-3 py-1 bg-health-500 text-white text-sm rounded-lg hover:bg-health-600 transition-colors"
                            >
                              批准
                            </button>
                            <button
                              onClick={() => handleReject(leave.id)}
                              className="px-3 py-1 bg-danger-500 text-white text-sm rounded-lg hover:bg-danger-600 transition-colors"
                            >
                              拒绝
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <Transition appear show={showLeaveModal} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setShowLeaveModal(false)}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-primary-500 to-health-400 text-white p-6">
                    <div className="flex items-center justify-between">
                      <Dialog.Title className="text-xl font-bold">请假申请</Dialog.Title>
                      <button
                        onClick={() => setShowLeaveModal(false)}
                        className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmitLeave)} className="p-6 space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">申请人 *</label>
                      <select {...register('staffId')} className="input-field">
                        <option value="">请选择教职工</option>
                        {staff.filter(s => s.status === 'active').map(s => (
                          <option key={s.id} value={s.id}>{s.name} - {positionNames[s.position]}</option>
                        ))}
                      </select>
                      {errors.staffId && (
                        <p className="mt-1 text-sm text-danger-600">{errors.staffId.message}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">开始日期 *</label>
                        <input {...register('startDate')} type="date" className="input-field" />
                        {errors.startDate && (
                          <p className="mt-1 text-sm text-danger-600">{errors.startDate.message}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">结束日期 *</label>
                        <input {...register('endDate')} type="date" className="input-field" />
                        {errors.endDate && (
                          <p className="mt-1 text-sm text-danger-600">{errors.endDate.message}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">请假类型 *</label>
                      <select {...register('type')} className="input-field">
                        <option value="">请选择类型</option>
                        <option value="sick">病假</option>
                        <option value="personal">事假</option>
                        <option value="annual">年假</option>
                        <option value="other">其他</option>
                      </select>
                      {errors.type && (
                        <p className="mt-1 text-sm text-danger-600">{errors.type.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">请假原因 *</label>
                      <textarea
                        {...register('reason')}
                        className="input-field min-h-[100px]"
                        placeholder="请详细说明请假原因..."
                      />
                      {errors.reason && (
                        <p className="mt-1 text-sm text-danger-600">{errors.reason.message}</p>
                      )}
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setShowLeaveModal(false)}
                        className="flex-1 px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-colors"
                      >
                        取消
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 btn-primary py-3 font-medium disabled:opacity-50"
                      >
                        {isSubmitting ? '提交中...' : '提交申请'}
                      </button>
                    </div>
                  </form>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default SchedulePage;
