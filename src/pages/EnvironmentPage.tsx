import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Thermometer,
  Droplets,
  Wind,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  AlertCircle,
  Flame,
  Phone,
  Users,
  Check,
  X,
} from 'lucide-react';
import { Badge } from '@/components/UI/Badge';
import { StatCard } from '@/components/UI/StatCard';
import { useHealthStore } from '@/store/useHealthStore';
import { useUserStore } from '@/store/useUserStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { format } from 'date-fns';

const EnvironmentPage: React.FC = () => {
  const { sensorData, emergencyOrders, updateSensorData, getSensorData, updateEmergencyOrderStatus, activateFireEquipment, notifyDirector, notifyParents } = useHealthStore();
  const { currentUser } = useUserStore();
  const { addNotification } = useNotificationStore();
  const [selectedLocation, setSelectedLocation] = useState<string>('all');

  useEffect(() => {
    const interval = setInterval(() => {
      const sensors = getSensorData();
      sensors.forEach(sensor => {
        const newValue = sensor.value + (Math.random() - 0.5) * 2;
        updateSensorData({
          ...sensor,
          value: Math.round(newValue * 10) / 10,
          timestamp: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
        });
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const locations = [...new Set(sensorData.map(s => s.location))];
  
  const filteredSensors = selectedLocation === 'all' 
    ? sensorData 
    : sensorData.filter(s => s.location === selectedLocation);

  const tempSensor = sensorData.find(s => s.type === 'temperature');
  const humiditySensor = sensorData.find(s => s.type === 'humidity');
  const smokeSensor = sensorData.find(s => s.type === 'smoke');

  const pendingEmergencies = emergencyOrders.filter(e => e.status === 'pending').length;
  const processingEmergencies = emergencyOrders.filter(e => e.status === 'processing').length;

  const typeIcons: Record<string, any> = {
    temperature: Thermometer,
    humidity: Droplets,
    smoke: Flame,
  };

  const typeNames: Record<string, string> = {
    temperature: '温度',
    humidity: '湿度',
    smoke: '烟雾',
  };

  const typeUnits: Record<string, string> = {
    temperature: '℃',
    humidity: '%',
    smoke: 'ppm',
  };

  const typeColors: Record<string, 'primary' | 'health' | 'danger'> = {
    temperature: 'primary',
    humidity: 'health',
    smoke: 'danger',
  };

  const statusNames: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    resolved: '已解决',
    closed: '已关闭',
  };

  const statusColors: Record<string, 'warning' | 'info' | 'success' | 'default'> = {
    pending: 'warning',
    processing: 'info',
    resolved: 'success',
    closed: 'default',
  };

  const getStatusColor = (sensor: any) => {
    if (sensor.type === 'temperature') {
      if (sensor.value >= 28 || sensor.value <= 18) return 'text-danger-600';
      if (sensor.value >= 26 || sensor.value <= 20) return 'text-warning-600';
    }
    if (sensor.type === 'humidity') {
      if (sensor.value >= 70 || sensor.value <= 30) return 'text-danger-600';
      if (sensor.value >= 65 || sensor.value <= 35) return 'text-warning-600';
    }
    if (sensor.type === 'smoke') {
      if (sensor.value >= 50) return 'text-danger-600';
      if (sensor.value >= 20) return 'text-warning-600';
    }
    return 'text-health-600';
  };

  const getNormalRange = (type: string) => {
    switch (type) {
      case 'temperature': return '20-26℃';
      case 'humidity': return '40-60%';
      case 'smoke': return '<20ppm';
      default: return '';
    }
  };

  const handleResolveEmergency = (id: string) => {
    if (currentUser) {
      updateEmergencyOrderStatus(id, 'resolved', '已妥善处理', currentUser.id, currentUser.name);
    }
  };

  const handleActivateFire = (id: string) => {
    activateFireEquipment(id);
    
    addNotification({
      type: 'warning',
      typeName: '应急通知',
      title: '消防设备已启动',
      content: '室内烟雾超标，消防设备已自动启动，请立即疏散',
      targetUserId: '',
      targetRole: 'director',
      relatedId: id,
    });
    
    addNotification({
      type: 'warning',
      typeName: '安全通知',
      title: '紧急疏散通知',
      content: '园内检测到烟雾异常，请配合老师有序疏散',
      targetUserId: '',
      targetRole: 'parent',
      relatedId: id,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedLocation('all')}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              selectedLocation === 'all'
                ? 'bg-primary-500 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            全部区域
          </button>
          {locations.map(loc => (
            <button
              key={loc}
              onClick={() => setSelectedLocation(loc)}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                selectedLocation === loc
                  ? 'bg-primary-500 text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {loc}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Thermometer}
          title="室内温度"
          value={tempSensor ? `${tempSensor.value}℃` : '--'}
          subtitle={`正常: ${getNormalRange('temperature')}`}
          color="primary"
        />
        <StatCard
          icon={Droplets}
          title="室内湿度"
          value={humiditySensor ? `${humiditySensor.value}%` : '--'}
          subtitle={`正常: ${getNormalRange('humidity')}`}
          color="health"
        />
        <StatCard
          icon={Flame}
          title="烟雾浓度"
          value={smokeSensor ? `${smokeSensor.value}ppm` : '--'}
          subtitle={`正常: ${getNormalRange('smoke')}`}
          color="danger"
        />
        <StatCard
          icon={AlertTriangle}
          title="待处理应急"
          value={pendingEmergencies + processingEmergencies}
          color="warning"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredSensors.map((sensor, index) => {
          const TypeIcon = typeIcons[sensor.type];
          
          return (
            <motion.div
              key={sensor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`card p-6 ${
                (sensor.type === 'temperature' && (sensor.value >= 28 || sensor.value <= 18)) ||
                (sensor.type === 'humidity' && (sensor.value >= 70 || sensor.value <= 30)) ||
                (sensor.type === 'smoke' && sensor.value >= 50)
                  ? 'border-2 border-danger-300 bg-danger-50'
                  : ''
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                    sensor.type === 'temperature'
                      ? 'bg-primary-100 text-primary-600'
                      : sensor.type === 'humidity'
                      ? 'bg-health-100 text-health-600'
                      : 'bg-danger-100 text-danger-600'
                  }`}
                >
                  <TypeIcon size={28} />
                </div>
                <RefreshCw size={18} className="text-gray-400 animate-spin" />
              </div>

              <p className="text-sm text-gray-500 mb-1">{typeNames[sensor.type]}</p>
              <p className={`text-4xl font-bold mb-1 ${getStatusColor(sensor)}`}>
                {sensor.value}
                <span className="text-lg font-normal text-gray-400">{typeUnits[sensor.type]}</span>
              </p>
              <p className="text-xs text-gray-500">{sensor.location}</p>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>正常范围</span>
                  <span className="font-medium text-health-600">{getNormalRange(sensor.type)}</span>
                </div>
                <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ 
                      width: sensor.type === 'temperature' 
                        ? `${((sensor.value - 15) / 20) * 100}%`
                        : sensor.type === 'humidity'
                        ? `${sensor.value}%`
                        : `${Math.min(sensor.value, 100)}%`
                    }}
                    transition={{ duration: 0.5 }}
                    className={`h-full rounded-full ${
                      getStatusColor(sensor).includes('health')
                        ? 'bg-gradient-to-r from-health-400 to-health-500'
                        : getStatusColor(sensor).includes('warning')
                        ? 'bg-gradient-to-r from-warning-400 to-warning-500'
                        : 'bg-gradient-to-r from-danger-400 to-danger-500'
                    }`}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-2 text-right">{sensor.timestamp}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800 text-lg">应急处置工单</h3>
          {pendingEmergencies > 0 && (
            <Badge variant="danger" size="sm">{pendingEmergencies} 待处理</Badge>
          )}
        </div>

        {emergencyOrders.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <CheckCircle size={48} className="mx-auto mb-3 opacity-50" />
            <p>一切正常，暂无应急工单</p>
          </div>
        ) : (
          <div className="space-y-4">
            {emergencyOrders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-5 rounded-xl ${
                  order.level === 'emergency' || order.level === 'danger'
                    ? 'bg-danger-50 border-2 border-danger-200'
                    : 'bg-warning-50 border-2 border-warning-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        order.level === 'emergency' || order.level === 'danger'
                          ? 'bg-danger-100 text-danger-600'
                          : 'bg-warning-100 text-warning-600'
                      }`}
                    >
                      {order.type === 'fire' ? (
                        <Flame size={24} />
                      ) : order.type === 'temperature' ? (
                        <Thermometer size={24} />
                      ) : (
                        <Droplets size={24} />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-gray-800">{order.typeName}</h4>
                        <Badge
                          variant={order.level === 'emergency' || order.level === 'danger' ? 'danger' : 'warning'}
                          size="sm"
                        >
                          {order.level === 'emergency' ? '紧急' : order.level === 'danger' ? '危险' : '警告'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">
                        {order.location} · 检测值: {order.dataValue}
                      </p>
                      <div className="flex items-center gap-3 mt-2">
                        <Badge variant={statusColors[order.status]} size="sm">
                          {statusNames[order.status]}
                        </Badge>
                        {order.fireEquipmentActivated && (
                          <Badge variant="danger" size="sm">
                            <Flame size={12} className="mr-1" /> 消防已启动
                          </Badge>
                        )}
                        {order.notifiedDirector && (
                          <Badge variant="info" size="sm">
                            <Phone size={12} className="mr-1" /> 已通知园长
                          </Badge>
                        )}
                        {order.notifiedParents && (
                          <Badge variant="warning" size="sm">
                            <Users size={12} className="mr-1" /> 已通知家长
                          </Badge>
                        )}
                      </div>
                      {order.resolution && (
                        <p className="text-sm text-health-600 mt-2">
                          处理结果：{order.resolution}
                        </p>
                      )}
                      {order.handlerName && (
                        <p className="text-xs text-gray-500 mt-1">
                          处理人：{order.handlerName} · {order.resolvedAt}
                        </p>
                      )}
                    </div>
                  </div>

                  {order.status === 'pending' && currentUser?.role === 'director' && (
                    <div className="flex flex-col gap-2">
                      {order.type === 'fire' && !order.fireEquipmentActivated && (
                        <button
                          onClick={() => handleActivateFire(order.id)}
                          className="px-3 py-2 bg-danger-500 text-white text-sm rounded-lg hover:bg-danger-600 transition-colors flex items-center gap-1"
                        >
                          <Flame size={16} />
                          启动消防
                        </button>
                      )}
                      {!order.notifiedDirector && (
                        <button
                          onClick={() => notifyDirector(order.id)}
                          className="px-3 py-2 bg-primary-500 text-white text-sm rounded-lg hover:bg-primary-600 transition-colors flex items-center gap-1"
                        >
                          <Phone size={16} />
                          通知园长
                        </button>
                      )}
                      {!order.notifiedParents && (
                        <button
                          onClick={() => notifyParents(order.id)}
                          className="px-3 py-2 bg-warning-500 text-white text-sm rounded-lg hover:bg-warning-600 transition-colors flex items-center gap-1"
                        >
                          <Users size={16} />
                          通知家长
                        </button>
                      )}
                      <button
                        onClick={() => handleResolveEmergency(order.id)}
                        className="px-3 py-2 bg-health-500 text-white text-sm rounded-lg hover:bg-health-600 transition-colors flex items-center gap-1"
                      >
                        <Check size={16} />
                        标记解决
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-3 text-right">{order.timestamp}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-800 text-lg mb-4">环境安全须知</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-primary-50">
            <div className="w-10 h-10 rounded-lg bg-primary-500 flex items-center justify-center text-white mb-3">
              <Thermometer size={20} />
            </div>
            <h4 className="font-semibold text-gray-800 mb-1">温度适宜</h4>
            <p className="text-sm text-gray-600">室内温度保持在20-26℃，避免宝宝过热或过冷</p>
          </div>
          <div className="p-4 rounded-xl bg-health-50">
            <div className="w-10 h-10 rounded-lg bg-health-400 flex items-center justify-center text-white mb-3">
              <Droplets size={20} />
            </div>
            <h4 className="font-semibold text-gray-800 mb-1">湿度适中</h4>
            <p className="text-sm text-gray-600">相对湿度保持在40-60%，防止呼吸道不适</p>
          </div>
          <div className="p-4 rounded-xl bg-danger-50">
            <div className="w-10 h-10 rounded-lg bg-danger-500 flex items-center justify-center text-white mb-3">
              <Flame size={20} />
            </div>
            <h4 className="font-semibold text-gray-800 mb-1">消防安全</h4>
            <p className="text-sm text-gray-600">烟雾浓度低于20ppm，定期检查消防设备</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnvironmentPage;
