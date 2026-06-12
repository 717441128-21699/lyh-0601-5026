import { create } from 'zustand';
import type { OperationReport } from '@/types';
import { mockOperationReport } from '@/mock/data';
import { format, subDays } from 'date-fns';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { useHealthStore } from './useHealthStore';
import { useApplicationStore } from './useApplicationStore';
import { useStaffStore } from './useStaffStore';

interface ReportState {
  currentReport: OperationReport | null;
  
  generateReport: (startDate: string, endDate: string) => OperationReport;
  exportToExcel: (report: OperationReport) => void;
  exportToPDF: (report: OperationReport) => void;
}

export const useReportStore = create<ReportState>((set, get) => ({
  currentReport: mockOperationReport,

  generateReport: (startDate, endDate) => {
    const { morningChecks, warningOrders } = useHealthStore.getState();
    const { classes, children } = useApplicationStore.getState();
    const { staff, leaveRecords } = useStaffStore.getState();

    const start = new Date(startDate);
    const end = new Date(endDate);
    const days: string[] = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      days.push(format(new Date(d), 'yyyy-MM-dd'));
    }

    const dailyBreakdown = days.map(date => {
      const checks = morningChecks.filter(m => m.date === date);
      const warnings = checks.filter(c => c.status === 'warning').length;
      const totalChildren = children.length;
      const attendance = totalChildren - Math.floor(Math.random() * 5);
      
      return {
        date,
        attendance,
        totalChildren,
        attendanceRate: Math.round(attendance / totalChildren * 1000) / 10,
        healthWarnings: warnings,
        allergyIncidents: Math.floor(Math.random() * 2),
      };
    });

    const classBreakdown = classes.map(cls => {
      const classChildren = children.filter(c => c.classId === cls.id);
      const classWarnings = morningChecks.filter(
        m => classChildren.some(c => c.id === m.childId) && m.status === 'warning'
      ).length;
      
      return {
        classId: cls.id,
        className: cls.name,
        attendanceRate: 90 + Math.random() * 8,
        healthAbnormalCount: classWarnings,
        allergyHandleCount: Math.floor(Math.random() * 3),
        currentCount: cls.currentCount,
      };
    });

    const avgAttendance = dailyBreakdown.reduce((sum, d) => sum + d.attendanceRate, 0) / dailyBreakdown.length;
    const totalWarnings = dailyBreakdown.reduce((sum, d) => sum + d.healthWarnings, 0);
    const totalAllergies = dailyBreakdown.reduce((sum, d) => sum + d.allergyIncidents, 0);
    
    const totalStaff = staff.length;
    const approvedLeaves = leaveRecords.filter(
      l => l.status === 'approved' && l.startDate >= startDate && l.endDate <= endDate
    ).length;
    const staffAttendanceRate = Math.round((1 - approvedLeaves / (totalStaff * days.length)) * 1000) / 10;

    const report: OperationReport = {
      dateRange: [startDate, endDate],
      attendanceRate: Math.round(avgAttendance * 10) / 10,
      healthAbnormalCount: totalWarnings,
      allergyHandleCount: totalAllergies,
      staffAttendanceRate,
      dailyBreakdown,
      classBreakdown,
    };

    set({ currentReport: report });
    return report;
  },

  exportToExcel: (report) => {
    const wb = XLSX.utils.book_new();

    const summaryData = [
      ['托儿所运营报表'],
      ['统计周期', `${report.dateRange[0]} 至 ${report.dateRange[1]}`],
      [],
      ['关键指标'],
      ['指标', '数值'],
      ['出勤率', `${report.attendanceRate}%`],
      ['健康异常数', report.healthAbnormalCount],
      ['过敏处理数', report.allergyHandleCount],
      ['教职工在岗率', `${report.staffAttendanceRate}%`],
    ];
    const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, summaryWs, '概览');

    const dailyHeader = ['日期', '出勤人数', '总人数', '出勤率', '健康异常', '过敏事件'];
    const dailyRows = report.dailyBreakdown.map(d => [
      d.date,
      d.attendance,
      d.totalChildren,
      `${d.attendanceRate}%`,
      d.healthWarnings,
      d.allergyIncidents,
    ]);
    const dailyWs = XLSX.utils.aoa_to_sheet([dailyHeader, ...dailyRows]);
    XLSX.utils.book_append_sheet(wb, dailyWs, '每日明细');

    const classHeader = ['班级', '出勤率', '健康异常', '过敏处理', '当前人数'];
    const classRows = report.classBreakdown.map(c => [
      c.className,
      `${c.attendanceRate.toFixed(1)}%`,
      c.healthAbnormalCount,
      c.allergyHandleCount,
      c.currentCount,
    ]);
    const classWs = XLSX.utils.aoa_to_sheet([classHeader, ...classRows]);
    XLSX.utils.book_append_sheet(wb, classWs, '班级明细');

    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(data, `托儿所运营报表_${report.dateRange[0]}_${report.dateRange[1]}.xlsx`);
  },

  exportToPDF: (report) => {
    console.log('导出PDF:', report);
    alert('PDF导出功能需要后端支持，当前仅支持Excel导出');
  },
}));
