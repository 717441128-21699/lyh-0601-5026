import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  AlertCircle,
  Clock,
  CheckCircle,
  User,
  Calendar,
  Phone,
  Home,
  MessageSquare,
  X,
} from 'lucide-react';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { Badge } from '@/components/UI/Badge';
import { StatCard } from '@/components/UI/StatCard';
import { useHealthStore } from '@/store/useHealthStore';
import { useStaffStore } from '@/store/useStaffStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { useUserStore } from '@/store/useUserStore';
import { useApplicationStore } from '@/store/useApplicationStore';

const WarningsPage: React.FC = () => {
  const {
    warningOrders,
    updateWarningOrderStatus,
    assignWarningOrder,
    suggestHomeObservation,
    getWarningOrders,
  } = useHealthStore();
  const { staff } = useStaffStore();
  const { addNotification } = useNotificationStore();
  const { currentUser } = useUserStore();
  const { getChildById } = useApplicationStore();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showDetail, setShowDetail] = useState<any>(null);
  const [treatment, setTreatment] = useState('');

  const levelNames: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
  };

  const levelColors: Record<string, 'default' | 'warning' | 'danger' | 'info'> = {
    low: 'default',
    medium: 'warning',
    high: 'danger',
  };

  const statusNames: Record<string, string> = {
    pending: '待分配',
    processing: '处理中',
    resolved: '已解决',
    closed: '已关闭',
  };

  const statusColors: Record<string, 'default' | 'warning' | 'success' | 'info'> = {
    pending: 'warning',
    processing: 'info',
    resolved: 'success',
    closed: 'default',
  };

  const filteredWarnings = statusFilter === 'all' 
    ? warningOrders 
    : getWarningOrders(statusFilter as any);

  const pendingCount = warningOrders.filter(w => w.status === 'pending').length;
  const processingCount = warningOrders.filter(w => w.status === 'processing').length;
  const resolvedCount = warningOrders.filter(w => w.status === 'resolved').length;

  const handleAssign = (orderId: string) => {
    if (currentUser) {
      assignWarningOrder(orderId, currentUser.id, currentUser.name);
      
      const order = warningOrders.find(w => w.id === orderId);
      if (order) {
        addNotification({
          type: 'warning',
          typeName: '预警通知',
          title: '新的晨检预警',
          content: `${order.childName} 晨检异常，请及时处理`,
          targetUserId: currentUser.id,
          targetRole: currentUser.role,
          relatedId: order.id,
        });
      }
    }
  };

  const handleResolve = (orderId: string) => {
    updateWarningOrderStatus(orderId, 'resolved', treatment);
    
    const order = warningOrders.find(w => w.id === orderId);
    if (order) {
      const child = getChildById(order.childId);
      if (child?.parentId) {
        addNotification({
          type: 'system',
          typeName: '健康通知',
          title: '宝宝健康情况已处理',
          content: `您的宝宝 ${order.childName} 的晨检异常已处理，处理意见：${treatment}`,
          targetUserId: child.parentId,
          targetRole: 'parent',
          relatedId: order.id,
        });
      }
    }
    
    setShowDetail(null);
    setTreatment('');
  };

  const handleSuggestHome = (orderId: string) => {
    suggestHomeObservation(orderId);
    
    const order = warningOrders.find(w => w.id === orderId);
    if (order) {
      const child = getChildById(order.childId);
      if (child?.parentId) {
        addNotification({
          type: 'warning',
          typeName: '健康预警',
          title: '建议居家观察',
          content: `您的宝宝 ${order.childName} 已连续${order.continuousAbnormalDays || 3}天晨检异常，建议居家观察休息`,
          targetUserId: child.parentId,
          targetRole: 'parent',
          relatedId: order.id,
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              statusFilter === 'all'
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            全部
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              statusFilter === 'pending'
                ? 'bg-warning-500 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            待分配 {pendingCount > 0 && `(${pendingCount})`}
          </button>
          <button
            onClick={() => setStatusFilter('processing')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              statusFilter === 'processing'
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            处理中 {processingCount > 0 && `(${processingCount})`}
          </button>
          <button
            onClick={() => setStatusFilter('resolved')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              statusFilter === 'resolved'
                ? 'bg-health-500 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            已解决
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={AlertTriangle}
          title="预警工单总数"
          value={warningOrders.length}
          color="primary"
        />
        <StatCard
          icon={Clock}
          title="待分配"
          value={pendingCount}
          color="warning"
        />
        <StatCard
          icon={AlertCircle}
          title="处理中"
          value={processingCount}
          color="danger"
        />
        <StatCard
          icon={CheckCircle}
          title="已解决"
          value={resolvedCount}
          color="health"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredWarnings.length === 0 ? (
          <div className="lg:col-span-2 card p-12 text-center text-gray-400">
            <CheckCircle size={64} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg">暂无预警工单</p>
            <p className="text-sm mt-2">所有宝宝健康状况良好</p>
          </div>
        ) : (
          filteredWarnings.map((order, index) => {
            const child = getChildById(order.childId);
            
            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setShowDetail(order)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                        order.level === 'high'
                          ? 'bg-danger-100 text-danger-600'
                          : order.level === 'medium'
                          ? 'bg-warning-100 text-warning-600'
                          : 'bg-primary-100 text-primary-600'
                      }`}
                    >
                      {order.level === 'high' ? (
                        <AlertCircle size={28} />
                      ) : (
                        <AlertTriangle size={28} />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-lg text-gray-800">
                          {order.childName}
                        </h3>
                        <Badge variant={levelColors[order.level]} size="sm">
                          {levelNames[order.level]}级预警
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500">{order.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant={statusColors[order.status]} size="sm">
                          {statusNames[order.status]}
                        </Badge>
                        {order.continuousAbnormalDays && order.continuousAbnormalDays >= 3 && (
                          <Badge variant="danger" size="sm">
                            连续{order.continuousAbnormalDays}天异常
                          </Badge>
                        )}
                        {order.suggestHomeObservation && (
                          <Badge variant="warning" size="sm">
                            建议居家
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">创建时间</p>
                    <p className="text-sm text-gray-700 font-medium">{order.createdAt}</p>
                  </div>
                  {order.assigneeName && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">处理人</p>
                      <p className="text-sm text-gray-700 font-medium">{order.assigneeName}</p>
                    </div>
                  )}
                  {order.resolvedAt && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">解决时间</p>
                      <p className="text-sm text-gray-700 font-medium">{order.resolvedAt}</p>
                    </div>
                  )}
                </div>

                {order.status === 'pending' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAssign(order.id);
                    }}
                    className="mt-4 w-full btn-primary py-2"
                  >
                    分配给我处理
                  </button>
                )}
              </motion.div>
            );
          })
        )}
      </div>

      <Transition appear show={showDetail !== null} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setShowDetail(null)}>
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
                  <div
                    className={`text-white p-6 ${
                      showDetail?.level === 'high'
                        ? 'bg-gradient-to-r from-danger-500 to-danger-600'
                        : showDetail?.level === 'medium'
                        ? 'bg-gradient-to-r from-warning-500 to-warning-600'
                        : 'bg-gradient-to-r from-primary-500 to-primary-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                          {showDetail?.level === 'high' ? (
                            <AlertCircle size={24} />
                          ) : (
                            <AlertTriangle size={24} />
                          )}
                        </div>
                        <div>
                          <Dialog.Title className="text-xl font-bold">
                            预警详情
                          </Dialog.Title>
                          <p className="text-white/80">{showDetail?.childName}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setShowDetail(null)}
                        className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>

                  <div className="p-6 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">预警级别</p>
                        <Badge variant={levelColors[showDetail?.level || 'low']}>
                          {levelNames[showDetail?.level || 'low']}级
                        </Badge>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">当前状态</p>
                        <Badge variant={statusColors[showDetail?.status || 'pending']}>
                          {statusNames[showDetail?.status || 'pending']}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">创建时间</p>
                        <p className="text-sm text-gray-700">{showDetail?.createdAt}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">处理人</p>
                        <p className="text-sm text-gray-700">
                          {showDetail?.assigneeName || '未分配'}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-700 font-medium">异常描述</p>
                      <p className="text-gray-600 mt-1">{showDetail?.description}</p>
                    </div>

                    {showDetail?.continuousAbnormalDays && showDetail?.continuousAbnormalDays >= 3 && (
                      <div className="p-4 bg-danger-50 border border-danger-200 rounded-xl">
                        <div className="flex items-start gap-3">
                          <Home size={20} className="text-danger-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-danger-700">连续异常预警</p>
                            <p className="text-sm text-danger-600">
                              已连续{showDetail.continuousAbnormalDays}天晨检异常，建议居家观察休息
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {showDetail?.treatment && (
                      <div className="p-4 bg-health-50 rounded-xl">
                        <p className="text-sm text-gray-700 font-medium">处理意见</p>
                        <p className="text-gray-600 mt-1">{showDetail.treatment}</p>
                      </div>
                    )}

                    {showDetail?.status === 'processing' && !showDetail?.treatment && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          处理意见
                        </label>
                        <textarea
                          value={treatment}
                          onChange={(e) => setTreatment(e.target.value)}
                          className="input-field min-h-[100px]"
                          placeholder="请填写处理意见..."
                        />
                      </div>
                    )}

                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={() => setShowDetail(null)}
                        className="flex-1 px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-colors"
                      >
                        关闭
                      </button>
                      {showDetail?.status === 'pending' && (
                        <button
                          onClick={() => handleAssign(showDetail.id)}
                          className="flex-1 btn-primary py-3 font-medium"
                        >
                          分配给我
                        </button>
                      )}
                      {showDetail?.status === 'processing' && treatment && (
                        <button
                          onClick={() => handleResolve(showDetail.id)}
                          className="flex-1 bg-health-500 hover:bg-health-600 text-white py-3 rounded-xl font-medium transition-colors"
                        >
                          标记解决
                        </button>
                      )}
                      {showDetail?.status === 'processing' && !showDetail?.suggestHomeObservation && (
                        <button
                          onClick={() => handleSuggestHome(showDetail.id)}
                          className="px-6 py-3 bg-warning-500 hover:bg-warning-600 text-white rounded-xl font-medium transition-colors flex items-center gap-2"
                        >
                          <Home size={18} />
                          建议居家
                        </button>
                      )}
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default WarningsPage;
