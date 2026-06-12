import { create } from 'zustand';
import type { Staff, LeaveRecord, Schedule } from '@/types';
import { mockStaff, mockLeaveRecords, mockSchedules } from '@/mock/data';
import { generateSchedule } from '@/utils/algorithms';
import { format } from 'date-fns';
import { useApplicationStore } from './useApplicationStore';

interface StaffState {
  staff: Staff[];
  leaveRecords: LeaveRecord[];
  schedules: Schedule[];
  
  getStaff: () => Staff[];
  getStaffById: (id: string) => Staff | undefined;
  getStaffByPosition: (position: Staff['position']) => Staff[];
  getStaffByClass: (classId: string) => Staff[];
  
  getLeaveRecords: (status?: LeaveRecord['status']) => LeaveRecord[];
  getLeaveRecordsByStaff: (staffId: string) => LeaveRecord[];
  submitLeaveRequest: (request: Omit<LeaveRecord, 'id' | 'status' | 'createdAt'>) => LeaveRecord;
  approveLeave: (id: string) => void;
  rejectLeave: (id: string) => void;
  
  getSchedules: (date?: string) => Schedule[];
  getSchedulesByClass: (classId: string, date?: string) => Schedule[];
  generateScheduleForDate: (date: string) => Schedule[];
  recalculateSchedules: () => void;
}

export const useStaffStore = create<StaffState>((set, get) => ({
  staff: mockStaff,
  leaveRecords: mockLeaveRecords,
  schedules: mockSchedules,

  getStaff: () => get().staff,

  getStaffById: (id) => get().staff.find(s => s.id === id),

  getStaffByPosition: (position) => 
    get().staff.filter(s => s.position === position),

  getStaffByClass: (classId) =>
    get().staff.filter(s => s.classIds.includes(classId)),

  getLeaveRecords: (status) =>
    status 
      ? get().leaveRecords.filter(l => l.status === status)
      : get().leaveRecords,

  getLeaveRecordsByStaff: (staffId) =>
    get().leaveRecords.filter(l => l.staffId === staffId),

  submitLeaveRequest: (request) => {
    const newLeave: LeaveRecord = {
      ...request,
      id: `leave_${Date.now()}`,
      status: 'pending',
      createdAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss'),
    };
    
    set(state => ({
      leaveRecords: [newLeave, ...state.leaveRecords],
    }));
    
    return newLeave;
  },

  approveLeave: (id) => {
    set(state => ({
      leaveRecords: state.leaveRecords.map(l =>
        l.id === id ? { ...l, status: 'approved' } : l
      ),
    }));
  },

  rejectLeave: (id) => {
    set(state => ({
      leaveRecords: state.leaveRecords.map(l =>
        l.id === id ? { ...l, status: 'rejected' } : l
      ),
    }));
  },

  getSchedules: (date) =>
    date 
      ? get().schedules.filter(s => s.date === date)
      : get().schedules,

  getSchedulesByClass: (classId, date) => {
    let schedules = get().schedules.filter(s => s.classId === classId);
    if (date) schedules = schedules.filter(s => s.date === date);
    return schedules;
  },

  generateScheduleForDate: (date) => {
    const { classes } = useApplicationStore.getState();
    const { staff, leaveRecords } = get();
    const newSchedules = generateSchedule(date, classes, staff, leaveRecords);
    
    set(state => ({
      schedules: [...state.schedules.filter(s => s.date !== date), ...newSchedules],
    }));
    
    return newSchedules;
  },

  recalculateSchedules: () => {
    const { classes } = useApplicationStore.getState();
    const { staff, leaveRecords } = get();
    
    const dates = [...new Set(get().schedules.map(s => s.date))];
    const newSchedules = dates.flatMap(date => 
      generateSchedule(date, classes, staff, leaveRecords)
    );
    
    set({ schedules: newSchedules });
  },
}));
