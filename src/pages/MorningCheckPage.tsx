import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Thermometer,
  AlertCircle,
  CheckCircle,
  Clock,
  User,
  Stethoscope,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { Badge } from '@/components/UI/Badge';
import { StatCard } from '@/components/UI/StatCard';
import { useHealthStore } from '@/store/useHealthStore';
import { useApplicationStore } from '@/store/useApplicationStore';
import { useUserStore } from '@/store/useUserStore';
import { format } from 'date-fns';

const checkSchema = z.object({
  childId: z.string().min(1, '请选择宝宝'),
  temperature: z.coerce.number().min(35, '体温异常').max(42, '体温异常'),
  oralCheck: z.enum(['normal', 'abnormal']),
  oralRemark: z.string(),
  skinCheck: z.enum(['normal', 'abnormal']),
  skinRemark: z.string(),
  spiritStatus: z.enum(['good', 'normal', 'poor']),
  remark: z.string(),
});

type CheckFormData = z.infer<typeof checkSchema>;

const MorningCheckPage: React.FC = () => {
  const { morningChecks, warningOrders, addMorningCheck, getMorningChecksByDate, checkContinuousAbnormal } = useHealthStore();
  const { children } = useApplicationStore();
  const { currentUser } = useUserStore();
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm<CheckFormData>({
    resolver: zodResolver(checkSchema),
    defaultValues: {
      oralCheck: 'normal',
      skinCheck: 'normal',
      spiritStatus: 'good',
    },
  });

  const todayChecks = getMorningChecksByDate(selectedDate);
  const normalCount = todayChecks.filter((c) => c.status === 'normal').length;
  const warningCount = todayChecks.filter((c) => c.status === 'warning').length;
  const pendingWarnings = warningOrders.filter((w) => w.status === 'pending').length;

  const filteredChecks = todayChecks.filter((check) => {
    const child = children.find((c) => c.id === check.childId);
    return (
      child &&
      (child.name.includes(searchTerm) || check.temperature.toString().includes(searchTerm))
    );
  });

  const watchedTemperature = watch('temperature', 36.5);
  const watchedOral = watch('oralCheck', 'normal');

  const getStatusColor = (temp: number) => {
    if (temp >= 37.5) return 'text-danger-600';
    if (temp >= 37.3) return 'text-warning-600';
    return 'text-health-600';
  };

  const onSubmit = async (data: CheckFormData) => {
    try {
      const child = children.find((c) => c.id === data.childId);
      if (!child) return;

      const status =
        data.temperature >= 37.5 || data.oralCheck === 'abnormal' ? 'warning' : 'normal';

      await addMorningCheck({
        childId: data.childId,
        childName: child.name,
        date: format(new Date(), 'yyyy-MM-dd'),
        temperature: data.temperature,
        oralCheck: data.oralCheck,
        oralRemark: data.oralRemark,
        handFootCheck: 'normal',
        skinCheck: data.skinCheck,
        skinRemark: data.skinRemark,
        spiritStatus: data.spiritStatus,
        remark: data.remark,
        status,
        checkerId: currentUser?.id || '',
        checkerName: currentUser?.name || '',
        checkedAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
      });

      setShowModal(false);
      reset();
    } catch (error) {
      console.error('晨检提交失败:', error);
    }
  };

  const selectedChildId = watch('childId', '');
  const selectedChild = children.find((c) => c.id === selectedChildId);
  const continuousResult = selectedChild ? checkContinuousAbnormal(selectedChild.id, 3) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input-field w-48"
          />
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="搜索宝宝姓名或体温"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-12 w-64"
            />
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            新增晨检
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Stethoscope}
          title="今日晨检人数"
          value={todayChecks.length}
          subtitle={`${children.length} 人总计`}
          color="primary"
        />
        <StatCard
          icon={CheckCircle}
          title="体温正常"
          value={normalCount}
          color="health"
          trend={normalCount > 0 ? (normalCount / todayChecks.length) * 100 : 0}
        />
        <StatCard
          icon={AlertCircle}
          title="异常预警"
          value={warningCount}
          color="warning"
        />
        <StatCard
          icon={Clock}
          title="待处理工单"
          value={pendingWarnings}
          color="danger"
        />
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-800 text-lg mb-4">{selectedDate} 晨检记录</h3>

        {filteredChecks.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Stethoscope size={48} className="mx-auto mb-3 opacity-50" />
            <p>暂无晨检记录</p>
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 btn-primary"
            >
              开始晨检
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">宝宝信息</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">体温</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">口腔</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">皮肤</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">精神状态</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">晨检人</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">状态</th>
                </tr>
              </thead>
              <tbody>
                {filteredChecks.map((check, index) => {
                  const child = children.find((c) => c.id === check.childId);
                  const continuousResult = checkContinuousAbnormal(check.childId, 3);

                  return (
                    <motion.tr
                      key={check.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-health-400 flex items-center justify-center text-white font-semibold">
                            {child?.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{child?.name}</p>
                            <p className="text-xs text-gray-500">
                              {child?.gender === 'male' ? '男' : '女'} · {child?.ageMonths}个月
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`font-bold text-lg ${getStatusColor(check.temperature)}`}>
                          {check.temperature.toFixed(1)}℃
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <Badge
                          variant={check.oralCheck === 'normal' ? 'success' : 'warning'}
                          size="sm"
                        >
                          {check.oralCheck === 'normal' ? '正常' : '异常'}
                        </Badge>
                        {check.oralRemark && (
                          <p className="text-xs text-gray-500 mt-1">{check.oralRemark}</p>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <Badge
                          variant={check.skinCheck === 'normal' ? 'success' : 'warning'}
                          size="sm"
                        >
                          {check.skinCheck === 'normal' ? '正常' : '异常'}
                        </Badge>
                        {check.skinRemark && (
                          <p className="text-xs text-gray-500 mt-1">{check.skinRemark}</p>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`text-sm font-medium ${
                            check.spiritStatus === 'good'
                              ? 'text-health-600'
                              : check.spiritStatus === 'normal'
                              ? 'text-primary-600'
                              : 'text-warning-600'
                          }`}
                        >
                          {check.spiritStatus === 'good'
                            ? '良好'
                            : check.spiritStatus === 'normal'
                            ? '一般'
                            : '较差'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-sm text-gray-700">{check.checkerName}</p>
                        <p className="text-xs text-gray-400">{check.checkedAt}</p>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col gap-1">
                          <Badge
                            variant={check.status === 'normal' ? 'success' : 'danger'}
                            size="sm"
                          >
                            {check.status === 'normal' ? '正常' : '预警'}
                          </Badge>
                          {continuousResult?.isContinuous && (
                            <Badge variant="danger" size="sm">
                              连续{continuousResult.abnormalDays}天异常
                            </Badge>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Transition appear show={showModal} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setShowModal(false)}>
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
                <Dialog.Panel className="w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-health-400 to-primary-500 text-white p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                        <Stethoscope size={24} />
                      </div>
                      <div>
                        <Dialog.Title className="text-xl font-bold">每日晨检</Dialog.Title>
                        <p className="text-white/80">请准确记录宝宝健康状况</p>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">选择宝宝 *</label>
                      <select
                        {...register('childId')}
                        className="input-field"
                        onChange={(e) => setValue('childId', e.target.value)}
                      >
                        <option value="">请选择宝宝</option>
                        {children.map((child) => (
                          <option key={child.id} value={child.id}>
                            {child.name} ({child.gender === 'male' ? '男' : '女'} · {child.ageMonths}个月)
                          </option>
                        ))}
                      </select>
                      {errors.childId && (
                        <p className="mt-1 text-sm text-danger-600">{errors.childId.message}</p>
                      )}
                    </div>

                    {selectedChild && (
                      <div className="p-4 bg-primary-50 rounded-xl">
                        <p className="text-sm text-gray-600">
                          已选宝宝：<span className="font-semibold text-primary-700">{selectedChild.name}</span>
                        </p>
                        {selectedChild.allergies.length > 0 && (
                          <p className="text-sm text-danger-600 mt-1">
                            过敏原：{selectedChild.allergies.join('、')}
                          </p>
                        )}
                        {continuousResult?.isContinuous && (
                          <p className="text-sm text-warning-600 mt-1">
                            ⚠️ 已连续{continuousResult.abnormalDays}天晨检异常，请注意观察
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">体温 (℃) *</label>
                        <input
                          {...register('temperature', { valueAsNumber: true })}
                          type="number"
                          step="0.1"
                          min="35"
                          max="42"
                          className={`input-field text-2xl font-bold text-center ${getStatusColor(watchedTemperature)}`}
                        />
                        {watchedTemperature >= 37.3 && (
                          <p className="mt-1 text-sm text-warning-600">
                            体温偏高，请关注
                          </p>
                        )}
                        {errors.temperature && (
                          <p className="mt-1 text-sm text-danger-600">{errors.temperature.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">精神状态 *</label>
                        <select {...register('spiritStatus')} className="input-field h-[58px]">
                          <option value="good">😊 良好</option>
                          <option value="normal">😐 一般</option>
                          <option value="poor">😟 较差</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">口腔检查 *</label>
                        <select {...register('oralCheck')} className="input-field">
                          <option value="normal">正常</option>
                          <option value="abnormal">异常</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">皮肤检查 *</label>
                        <select {...register('skinCheck')} className="input-field">
                          <option value="normal">正常</option>
                          <option value="abnormal">异常</option>
                        </select>
                      </div>
                    </div>

                    {watchedOral === 'abnormal' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">口腔异常说明</label>
                        <input
                          {...register('oralRemark')}
                          type="text"
                          className="input-field"
                          placeholder="如：有口疮、口臭、咽部红肿等"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">皮肤异常说明</label>
                      <input
                        {...register('skinRemark')}
                        type="text"
                        className="input-field"
                        placeholder="如有异常请填写"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">备注</label>
                      <textarea
                        {...register('remark')}
                        className="input-field min-h-[80px]"
                        placeholder="其他需要记录的信息"
                      />
                    </div>

                    {(watchedTemperature >= 37.5 || watchedOral === 'abnormal') && (
                      <div className="p-4 bg-warning-50 border border-warning-200 rounded-xl">
                        <div className="flex items-start gap-3">
                          <AlertCircle size={20} className="text-warning-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-warning-700">体温或口腔异常</p>
                            <p className="text-sm text-warning-600">
                              系统将自动生成预警工单并分配给保健医处理
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => setShowModal(false)}
                        className="flex-1 px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-colors"
                      >
                        取消
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 btn-primary py-3 font-medium disabled:opacity-50"
                      >
                        {isSubmitting ? '提交中...' : '提交晨检'}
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

export default MorningCheckPage;
