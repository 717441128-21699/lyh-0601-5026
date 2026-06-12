import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Filter,
  Clock,
  CheckCircle,
  AlertCircle,
  Upload,
  FileText,
  Shield,
  Users,
  Lock,
  X,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Badge } from '@/components/UI/Badge';
import { StatCard } from '@/components/UI/StatCard';
import { useApplicationStore } from '@/store/useApplicationStore';
import { useUserStore } from '@/store/useUserStore';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';

const applicationSchema = z.object({
  childName: z.string().min(2, '请输入宝宝姓名'),
  childGender: z.enum(['male', 'female']),
  childBirthday: z.string().min(1, '请选择出生日期'),
  childHealthStatus: z.enum(['healthy', 'weak', 'special']),
  childAllergies: z.string(),
  parentName: z.string().min(2, '请输入家长姓名'),
  parentPhone: z.string().min(11, '请输入正确的手机号'),
  parentRelation: z.string().min(1, '请选择与宝宝关系'),
  address: z.string().min(1, '请输入家庭地址'),
  emergencyContact: z.string().min(1, '请输入紧急联系人'),
  emergencyPhone: z.string().min(11, '请输入正确的紧急联系电话'),
});

type ApplicationFormData = z.infer<typeof applicationSchema>;

const ApplicationsPage: React.FC = () => {
  const { applications, classes, submitApplication, uploadMaterial, verifyMaterials, lockQuota, matchClassForChild } = useApplicationStore();
  const { currentUser } = useUserStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [matchResult, setMatchResult] = useState<any>(null);
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'list' | 'classes'>('list');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
  });

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.childName.includes(searchTerm) || app.parentName.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusNames: Record<string, string> = {
    pending: '待审核',
    reviewing: '审核中',
    materials_incomplete: '材料不完整',
    approved: '已通过',
    rejected: '已拒绝',
  };

  const statusVariants: Record<string, 'default' | 'warning' | 'danger' | 'success' | 'info'> = {
    pending: 'warning',
    reviewing: 'info',
    materials_incomplete: 'danger',
    approved: 'success',
    rejected: 'default',
  };

  const onSubmit = async (data: ApplicationFormData) => {
    try {
      const ageMonths = Math.floor(
        (new Date().getTime() - new Date(data.childBirthday).getTime()) / (1000 * 60 * 60 * 24 * 30)
      );

      const allergies = data.childAllergies
        .split(/[,，、]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const childForMatch = {
        id: 'temp',
        name: data.childName,
        gender: data.childGender,
        birthday: data.childBirthday,
        ageMonths,
        healthStatus: data.childHealthStatus,
        allergies,
        parentId: currentUser?.id || '',
        parentName: data.parentName,
        parentPhone: data.parentPhone,
        parentRelation: data.parentRelation,
        address: data.address,
        emergencyContact: data.emergencyContact,
        emergencyPhone: data.emergencyPhone,
        classId: '',
        status: 'active',
      };

      const match = matchClassForChild(childForMatch);
      setMatchResult(match);

      if (match.canAccept && currentUser) {
        const childForSubmit = {
          name: data.childName,
          gender: data.childGender,
          birthday: data.childBirthday,
          healthStatus: data.childHealthStatus,
          allergies,
          parentName: data.parentName,
          parentPhone: data.parentPhone,
          parentRelation: data.parentRelation,
          address: data.address,
          emergencyContact: data.emergencyContact,
          emergencyPhone: data.emergencyPhone,
          classId: '',
        };
        const newApp = submitApplication({
          child: childForSubmit,
          parentId: currentUser.id,
        });

        if (match.matchedClass) {
          setTimeout(() => {
            verifyMaterials(newApp.id);
          }, 500);
        }
      }

      setShowModal(false);
      reset();
    } catch (error) {
      console.error('提交失败:', error);
    }
  };

  const handleUploadMaterial = (applicationId: string, type: 'healthCheck' | 'vaccine') => {
    const mockFile = new File(['mock content'], type === 'healthCheck' ? '体检报告.pdf' : '疫苗本.pdf', {
      type: 'application/pdf',
    });
    uploadMaterial(applicationId, type, mockFile);
  };

  const handleVerify = (applicationId: string) => {
    verifyMaterials(applicationId);
  };

  const handleLockQuota = (applicationId: string) => {
    lockQuota(applicationId);
  };

  const watchedAllergies = watch('childAllergies', '');
  const watchedBirthday = watch('childBirthday', '');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === 'list'
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            申请列表
          </button>
          <button
            onClick={() => setActiveTab('classes')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              activeTab === 'classes'
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            班级容量
          </button>
        </div>
        {currentUser?.role === 'parent' && (
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            提交入托申请
          </button>
        )}
      </div>

      {activeTab === 'list' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Clock}
              title="待审核"
              value={applications.filter((a) => a.status === 'pending').length}
              color="warning"
            />
            <StatCard
              icon={FileText}
              title="审核中"
              value={applications.filter((a) => a.status === 'reviewing').length}
              color="info"
            />
            <StatCard
              icon={CheckCircle}
              title="已通过"
              value={applications.filter((a) => a.status === 'approved').length}
              color="health"
            />
            <StatCard
              icon={AlertCircle}
              title="材料不完整"
              value={applications.filter((a) => a.status === 'materials_incomplete').length}
              color="danger"
            />
          </div>

          <div className="card p-4">
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              <div className="relative flex-1">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索宝宝姓名或家长姓名"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-12"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="input-field w-40"
                >
                  <option value="all">全部状态</option>
                  <option value="pending">待审核</option>
                  <option value="reviewing">审核中</option>
                  <option value="materials_incomplete">材料不完整</option>
                  <option value="approved">已通过</option>
                  <option value="rejected">已拒绝</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              {filteredApplications.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <FileText size={48} className="mx-auto mb-3 opacity-50" />
                  <p>暂无入托申请记录</p>
                </div>
              ) : (
                filteredApplications.map((app) => (
                  <motion.div
                    key={app.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors border border-gray-100"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-health-400 flex items-center justify-center text-white font-semibold text-lg">
                            {app.childName.charAt(0)}
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-800 text-lg">
                              {app.childName}
                            </h4>
                            <p className="text-sm text-gray-500">
                              {app.childGender === 'male' ? '男' : '女'} · {app.childAgeMonths}个月 · 家长：{app.parentName}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-3 mt-3">
                          <Badge variant={statusVariants[app.status]} size="sm">
                            {statusNames[app.status]}
                          </Badge>
                          {app.matchedClassId && (
                            <Badge variant="info" size="sm">
                              匹配班级：{classes.find((c) => c.id === app.matchedClassId)?.name}
                            </Badge>
                          )}
                          {app.materialStatus.healthCheck && (
                            <Badge variant="success" size="sm">
                              <CheckCircle size={12} className="mr-1" />
                              体检报告已上传
                            </Badge>
                          )}
                          {app.materialStatus.vaccine && (
                            <Badge variant="success" size="sm">
                              <CheckCircle size={12} className="mr-1" />
                              疫苗本已上传
                            </Badge>
                          )}
                          {app.quotaLocked && (
                            <Badge variant="warning" size="sm">
                              <Lock size={12} className="mr-1" />
                              名额已锁定
                            </Badge>
                          )}
                        </div>
                        {app.allergies.length > 0 && (
                          <p className="text-sm text-danger-600 mt-2">
                            过敏原：{app.allergies.join('、')}
                          </p>
                        )}
                        {app.rejectReason && (
                          <p className="text-sm text-danger-600 mt-2">
                            拒绝原因：{app.rejectReason}
                          </p>
                        )}
                        {app.suggestions && (
                          <p className="text-sm text-primary-600 mt-2">
                            系统建议：{app.suggestions}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 ml-4">
                        {app.status === 'materials_incomplete' && (
                          <>
                            {!app.materialStatus.healthCheck && (
                              <button
                                onClick={() => handleUploadMaterial(app.id, 'healthCheck')}
                                className="btn-primary text-sm px-3 py-2 flex items-center gap-1"
                              >
                                <Upload size={16} />
                                上传体检报告
                              </button>
                            )}
                            {!app.materialStatus.vaccine && (
                              <button
                                onClick={() => handleUploadMaterial(app.id, 'vaccine')}
                                className="btn-primary text-sm px-3 py-2 flex items-center gap-1"
                              >
                                <Upload size={16} />
                                上传疫苗本
                              </button>
                            )}
                            {app.materialStatus.healthCheck && app.materialStatus.vaccine && (
                              <button
                                onClick={() => handleVerify(app.id)}
                                className="bg-health-500 hover:bg-health-600 text-white text-sm px-3 py-2 rounded-lg flex items-center gap-1"
                              >
                                <Shield size={16} />
                                校验材料
                              </button>
                            )}
                          </>
                        )}
                        {app.status === 'approved' && !app.quotaLocked && (
                          <button
                            onClick={() => handleLockQuota(app.id)}
                            className="bg-warning-500 hover:bg-warning-600 text-white text-sm px-3 py-2 rounded-lg flex items-center gap-1"
                          >
                            <Lock size={16} />
                            锁定名额
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === 'classes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((cls) => {
            const ratio = cls.currentCount / cls.maxCapacity;
            const ratioColor = ratio >= 0.9 ? 'danger' : ratio >= 0.7 ? 'warning' : 'health';

            return (
              <motion.div
                key={cls.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg text-gray-800">{cls.name}</h3>
                  <Badge variant={ratioColor as any} size="sm">
                    {cls.ageRange}
                  </Badge>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500">容量使用</span>
                    <span className="font-medium text-gray-800">
                      {cls.currentCount} / {cls.maxCapacity} 人
                    </span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(cls.currentCount / cls.maxCapacity) * 100}%` }}
                      transition={{ duration: 1, delay: 0.2 }}
                      className={`h-full rounded-full ${
                        ratioColor === 'danger'
                          ? 'bg-gradient-to-r from-danger-400 to-danger-500'
                          : ratioColor === 'warning'
                          ? 'bg-gradient-to-r from-warning-400 to-warning-500'
                          : 'bg-gradient-to-r from-health-400 to-health-500'
                      }`}
                    />
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">师生比</span>
                    <span className="font-medium">{cls.teacherStudentRatio}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">主班老师</span>
                    <span className="font-medium">{cls.teacherName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">剩余名额</span>
                    <span className={`font-medium ${cls.remainingCapacity > 0 ? 'text-health-600' : 'text-danger-600'}`}>
                      {cls.remainingCapacity} 个
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">符合年龄</span>
                    <span className="font-medium">{cls.ageRange}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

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
                <Dialog.Panel className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-primary-500 to-health-400 text-white p-6">
                    <div className="flex items-center justify-between">
                      <Dialog.Title className="text-xl font-bold">提交入托申请</Dialog.Title>
                      <button
                        onClick={() => setShowModal(false)}
                        className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                    <p className="text-white/80 mt-1">请填写宝宝和家长信息</p>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                    <div className="p-4 bg-primary-50 rounded-xl">
                      <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                        <Users size={18} className="text-primary-500" />
                        宝宝信息
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">宝宝姓名 *</label>
                          <input {...register('childName')} type="text" className="input-field" placeholder="请输入宝宝姓名" />
                          {errors.childName && <p className="mt-1 text-sm text-danger-600">{errors.childName.message}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">性别 *</label>
                          <select {...register('childGender')} className="input-field">
                            <option value="">请选择性别</option>
                            <option value="male">男</option>
                            <option value="female">女</option>
                          </select>
                          {errors.childGender && <p className="mt-1 text-sm text-danger-600">{errors.childGender.message}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">出生日期 *</label>
                          <input {...register('childBirthday')} type="date" className="input-field" />
                          {errors.childBirthday && <p className="mt-1 text-sm text-danger-600">{errors.childBirthday.message}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">健康状况 *</label>
                          <input {...register('childHealthStatus')} type="text" className="input-field" placeholder="如：健康/体弱" />
                          {errors.childHealthStatus && <p className="mt-1 text-sm text-danger-600">{errors.childHealthStatus.message}</p>}
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">过敏原（用逗号分隔）</label>
                          <input {...register('childAllergies')} type="text" className="input-field" placeholder="如：牛奶、鸡蛋、花生" />
                          {watchedAllergies && (
                            <p className="mt-1 text-sm text-warning-600">
                              已检测到过敏原：{watchedAllergies.split(/[,，、]/).filter(Boolean).join('、')}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-health-50 rounded-xl">
                      <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                        <Shield size={18} className="text-health-500" />
                        家长信息
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">家长姓名 *</label>
                          <input {...register('parentName')} type="text" className="input-field" placeholder="请输入家长姓名" />
                          {errors.parentName && <p className="mt-1 text-sm text-danger-600">{errors.parentName.message}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">与宝宝关系 *</label>
                          <select {...register('parentRelation')} className="input-field">
                            <option value="">请选择关系</option>
                            <option value="母亲">母亲</option>
                            <option value="父亲">父亲</option>
                            <option value="祖父">祖父</option>
                            <option value="祖母">祖母</option>
                            <option value="外祖父">外祖父</option>
                            <option value="外祖母">外祖母</option>
                            <option value="其他">其他</option>
                          </select>
                          {errors.parentRelation && <p className="mt-1 text-sm text-danger-600">{errors.parentRelation.message}</p>}
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">联系电话 *</label>
                          <input {...register('parentPhone')} type="tel" className="input-field" placeholder="请输入手机号" />
                          {errors.parentPhone && <p className="mt-1 text-sm text-danger-600">{errors.parentPhone.message}</p>}
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">家庭地址 *</label>
                          <input {...register('address')} type="text" className="input-field" placeholder="请输入详细地址" />
                          {errors.address && <p className="mt-1 text-sm text-danger-600">{errors.address.message}</p>}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-warning-50 rounded-xl">
                      <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                        <AlertCircle size={18} className="text-warning-500" />
                        紧急联系人
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">紧急联系人 *</label>
                          <input {...register('emergencyContact')} type="text" className="input-field" placeholder="请输入紧急联系人" />
                          {errors.emergencyContact && <p className="mt-1 text-sm text-danger-600">{errors.emergencyContact.message}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">紧急电话 *</label>
                          <input {...register('emergencyPhone')} type="tel" className="input-field" placeholder="请输入紧急联系电话" />
                          {errors.emergencyPhone && <p className="mt-1 text-sm text-danger-600">{errors.emergencyPhone.message}</p>}
                        </div>
                      </div>
                    </div>

                    {matchResult && (
                      <div className={`p-4 rounded-xl ${matchResult.canAccept ? 'bg-health-50' : 'bg-danger-50'}`}>
                        <h4 className={`font-semibold mb-2 ${matchResult.canAccept ? 'text-health-700' : 'text-danger-700'}`}>
                          {matchResult.canAccept ? '✓ 可以入托' : '✗ 暂时无法入托'}
                        </h4>
                        {matchResult.matchedClass && (
                          <p className="text-sm text-gray-600">
                            匹配班级：{matchResult.matchedClass.name}
                          </p>
                        )}
                        {matchResult.reason && (
                          <p className="text-sm text-gray-600">{matchResult.reason}</p>
                        )}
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

export default ApplicationsPage;
