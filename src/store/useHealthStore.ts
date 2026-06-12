import { create } from 'zustand';
import type { MorningCheck, WarningOrder, SensorData, EmergencyOrder, DailyRecord, GrowthRecord } from '@/types';
import { mockMorningChecks, mockWarningOrders, mockSensorData, mockEmergencyOrders, mockDailyRecords, mockGrowthRecords } from '@/mock/data';
import { checkContinuousAbnormal, checkGrowthDeviation, checkSensorThreshold } from '@/utils/algorithms';
import { format } from 'date-fns';
import { useApplicationStore } from './useApplicationStore';

interface HealthState {
  morningChecks: MorningCheck[];
  warningOrders: WarningOrder[];
  sensorData: SensorData[];
  emergencyOrders: EmergencyOrder[];
  dailyRecords: DailyRecord[];
  growthRecords: GrowthRecord[];
  
  addMorningCheck: (check: Omit<MorningCheck, 'id'>) => MorningCheck;
  getMorningChecksByChild: (childId: string) => MorningCheck[];
  getMorningChecksByDate: (date: string) => MorningCheck[];
  getWarningOrders: (status?: WarningOrder['status']) => WarningOrder[];
  updateWarningOrderStatus: (id: string, status: WarningOrder['status'], treatment?: string) => void;
  assignWarningOrder: (id: string, assigneeId: string, assigneeName: string) => void;
  suggestHomeObservation: (id: string) => void;
  
  getSensorData: () => SensorData[];
  getSensorDataByLocation: (location: string) => SensorData[];
  getSensorDataByType: (type: SensorData['type']) => SensorData[];
  updateSensorData: (data: SensorData) => void;
  checkSensorThreshold: (data: SensorData) => ReturnType<typeof checkSensorThreshold>;
  
  getEmergencyOrders: () => EmergencyOrder[];
  updateEmergencyOrderStatus: (id: string, status: EmergencyOrder['status'], resolution?: string, handlerId?: string, handlerName?: string) => void;
  activateFireEquipment: (id: string) => void;
  notifyDirector: (id: string) => void;
  notifyParents: (id: string) => void;
  
  getDailyRecords: (childId?: string, date?: string) => DailyRecord[];
  addDailyRecord: (record: Omit<DailyRecord, 'id'>) => DailyRecord;
  
  getGrowthRecords: (childId: string) => GrowthRecord[];
  addGrowthRecord: (record: Omit<GrowthRecord, 'id' | 'bmi' | 'percentile' | 'deviation' | 'suggestion'>) => GrowthRecord;
  checkGrowthDeviation: (childId: string, ageMonths: number, gender: 'male' | 'female') => ReturnType<typeof checkGrowthDeviation>;
  checkContinuousAbnormal: (childId: string, days?: number) => ReturnType<typeof checkContinuousAbnormal>;
}

export const useHealthStore = create<HealthState>((set, get) => ({
  morningChecks: mockMorningChecks,
  warningOrders: mockWarningOrders,
  sensorData: mockSensorData,
  emergencyOrders: mockEmergencyOrders,
  dailyRecords: mockDailyRecords,
  growthRecords: mockGrowthRecords,

  addMorningCheck: (check) => {
    const newCheck: MorningCheck = {
      ...check,
      id: `mc_${Date.now()}`,
    };
    
    if (check.status === 'warning') {
      const continuousResult = checkContinuousAbnormal(
        [...get().morningChecks, newCheck],
        check.childId,
        3
      );
      
      const warningOrder: WarningOrder = {
        id: `wo_${Date.now()}`,
        type: 'morning_check',
        childId: check.childId,
        childName: check.childName,
        level: continuousResult.isContinuous ? 'high' : 'medium',
        status: 'pending',
        createdAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
        description: `晨检${check.temperature}℃，${check.oralCheck === 'abnormal' ? '口腔异常' : ''}${check.oralRemark || ''}`,
        suggestHomeObservation: continuousResult.isContinuous,
        continuousAbnormalDays: continuousResult.abnormalDays,
      };
      
      set(state => ({
        morningChecks: [newCheck, ...state.morningChecks],
        warningOrders: [warningOrder, ...state.warningOrders],
      }));
    } else {
      set(state => ({
        morningChecks: [newCheck, ...state.morningChecks],
      }));
    }
    
    return newCheck;
  },

  getMorningChecksByChild: (childId) =>
    get().morningChecks.filter(m => m.childId === childId),

  getMorningChecksByDate: (date) =>
    get().morningChecks.filter(m => m.date === date),

  getWarningOrders: (status) =>
    status ? get().warningOrders.filter(w => w.status === status) : get().warningOrders,

  updateWarningOrderStatus: (id, status, treatment) => {
    set(state => ({
      warningOrders: state.warningOrders.map(w =>
        w.id === id
          ? {
              ...w,
              status,
              treatment,
              resolvedAt: status === 'resolved' || status === 'closed'
                ? format(new Date(), 'yyyy-MM-dd HH:mm:ss')
                : undefined,
            }
          : w
      ),
    }));
  },

  assignWarningOrder: (id, assigneeId, assigneeName) => {
    set(state => ({
      warningOrders: state.warningOrders.map(w =>
        w.id === id
          ? { ...w, assigneeId, assigneeName, status: 'processing' }
          : w
      ),
    }));
  },

  suggestHomeObservation: (id) => {
    set(state => ({
      warningOrders: state.warningOrders.map(w =>
        w.id === id ? { ...w, suggestHomeObservation: true } : w
      ),
    }));
  },

  getSensorData: () => get().sensorData,

  getSensorDataByLocation: (location) =>
    get().sensorData.filter(s => s.location === location),

  getSensorDataByType: (type) =>
    get().sensorData.filter(s => s.type === type),

  updateSensorData: (data) => {
    const thresholdResult = checkSensorThreshold(data);
    
    if (thresholdResult.shouldTriggerAlarm) {
      const emergencyOrder: EmergencyOrder = {
        id: `eo_${Date.now()}`,
        sensorId: data.sensorId,
        type: data.type === 'smoke' ? 'fire' : data.type === 'temperature' ? 'temperature' : 'humidity',
        typeName: data.type === 'smoke' ? '烟雾报警' : data.type === 'temperature' ? '温度异常' : '湿度异常',
        level: thresholdResult.alarmLevel === 'emergency' ? 'emergency' : thresholdResult.alarmLevel === 'high' ? 'danger' : 'warning',
        status: 'pending',
        dataValue: data.value,
        location: data.location,
        timestamp: data.timestamp,
        fireEquipmentActivated: thresholdResult.alarmLevel === 'emergency',
        notifiedDirector: thresholdResult.alarmLevel === 'high' || thresholdResult.alarmLevel === 'emergency',
        notifiedParents: thresholdResult.alarmLevel === 'emergency',
      };
      
      set(state => ({
        sensorData: state.sensorData.map(s => s.id === data.id ? data : s),
        emergencyOrders: [emergencyOrder, ...state.emergencyOrders],
      }));
    } else {
      set(state => ({
        sensorData: state.sensorData.map(s => s.id === data.id ? data : s),
      }));
    }
  },

  checkSensorThreshold: (data) => checkSensorThreshold(data),

  getEmergencyOrders: () => get().emergencyOrders,

  updateEmergencyOrderStatus: (id, status, resolution, handlerId, handlerName) => {
    set(state => ({
      emergencyOrders: state.emergencyOrders.map(e =>
        e.id === id
          ? {
              ...e,
              status,
              resolution,
              handlerId,
              handlerName,
              resolvedAt: status === 'resolved'
                ? format(new Date(), 'yyyy-MM-dd HH:mm:ss')
                : undefined,
            }
          : e
      ),
    }));
  },

  activateFireEquipment: (id) => {
    set(state => ({
      emergencyOrders: state.emergencyOrders.map(e =>
        e.id === id ? { ...e, fireEquipmentActivated: true } : e
      ),
    }));
  },

  notifyDirector: (id) => {
    set(state => ({
      emergencyOrders: state.emergencyOrders.map(e =>
        e.id === id ? { ...e, notifiedDirector: true } : e
      ),
    }));
  },

  notifyParents: (id) => {
    set(state => ({
      emergencyOrders: state.emergencyOrders.map(e =>
        e.id === id ? { ...e, notifiedParents: true } : e
      ),
    }));
  },

  getDailyRecords: (childId, date) => {
    let records = get().dailyRecords;
    if (childId) records = records.filter(r => r.childId === childId);
    if (date) records = records.filter(r => r.date === date);
    return records;
  },

  addDailyRecord: (record) => {
    const newRecord: DailyRecord = {
      ...record,
      id: `dr_${Date.now()}`,
    };
    set(state => ({
      dailyRecords: [newRecord, ...state.dailyRecords],
    }));
    return newRecord;
  },

  getGrowthRecords: (childId) =>
    get().growthRecords.filter(g => g.childId === childId).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),

  addGrowthRecord: (record) => {
    const bmi = record.weight / Math.pow(record.height / 100, 2);
    
    const child = useApplicationStore.getState().getChildById(record.childId);
    const deviationResult = child
      ? checkGrowthDeviation([...get().growthRecords, { ...record, id: '', bmi, percentile: 50, deviation: 'normal' }], child.ageMonths, child.gender)
      : { deviation: 'normal' as const, percentile: 50, suggestion: '' };

    const newRecord: GrowthRecord = {
      ...record,
      id: `gr_${Date.now()}`,
      bmi: Math.round(bmi * 10) / 10,
      percentile: deviationResult.percentile,
      deviation: deviationResult.deviation,
      suggestion: deviationResult.suggestion,
    };

    set(state => ({
      growthRecords: [...state.growthRecords, newRecord],
    }));

    return newRecord;
  },

  checkGrowthDeviation: (childId, ageMonths, gender) => {
    const records = get().getGrowthRecords(childId);
    return checkGrowthDeviation(records, ageMonths, gender);
  },

  checkContinuousAbnormal: (childId, days = 3) => {
    return checkContinuousAbnormal(get().morningChecks, childId, days);
  },
}));
