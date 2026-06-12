import type {
  User,
  Child,
  ClassRoom,
  Application,
  MorningCheck,
  WarningOrder,
  Menu,
  Allergen,
  Staff,
  LeaveRecord,
  Schedule,
  SensorData,
  EmergencyOrder,
  DailyRecord,
  GrowthRecord,
  Notification,
  OperationReport,
} from '@/types';
import { addDays, format, subDays } from 'date-fns';

const today = new Date();
const formatDate = (date: Date) => format(date, 'yyyy-MM-dd');
const formatDateTime = (date: Date) => format(date, 'yyyy-MM-dd HH:mm:ss');

export const mockUsers: User[] = [
  { id: 'admin', name: '系统管理员', role: 'admin', phone: '13800000000', email: 'admin@daycare.com', avatar: '👨‍💼' },
  { id: 'director', name: '王园长', role: 'director', phone: '13800000001', email: 'director@daycare.com', avatar: '👩‍🦰' },
  { id: 'doctor', name: '李医生', role: 'doctor', phone: '13800000002', email: 'doctor@daycare.com', avatar: '👨‍⚕️' },
  { id: 'teacher_01', name: '张老师', role: 'teacher', phone: '13800000003', email: 'teacher01@daycare.com', avatar: '👩‍🏫', department: '小芽班' },
  { id: 'teacher_02', name: '刘老师', role: 'teacher', phone: '13800000004', email: 'teacher02@daycare.com', avatar: '👨‍🏫', department: '嫩苗班' },
  { id: 'teacher_03', name: '王老师', role: 'teacher', phone: '13800000005', email: 'teacher03@daycare.com', avatar: '👩‍🏫', department: '青草地班' },
  { id: 'parent_01', name: '陈妈妈', role: 'parent', phone: '13900000001', email: 'parent01@daycare.com', avatar: '👩' },
  { id: 'parent_02', name: '李爸爸', role: 'parent', phone: '13900000002', email: 'parent02@daycare.com', avatar: '👨' },
  { id: 'parent_03', name: '王妈妈', role: 'parent', phone: '13900000003', email: 'parent03@daycare.com', avatar: '👩' },
];

export const mockClasses: ClassRoom[] = [
  {
    id: 'class_001',
    name: '小芽班（1-2岁）',
    ageRange: [12, 24],
    capacity: 15,
    maxCapacity: 15,
    currentCount: 12,
    teacherRatio: 5,
    teacherStudentRatio: '1:5',
    teachers: ['teacher_01'],
    teacherNames: ['张老师'],
    teacherName: '张老师',
    remainingCapacity: 3,
  },
  {
    id: 'class_002',
    name: '嫩苗班（2-3岁）',
    ageRange: [24, 36],
    capacity: 20,
    maxCapacity: 20,
    currentCount: 18,
    teacherRatio: 7,
    teacherStudentRatio: '1:7',
    teachers: ['teacher_02'],
    teacherNames: ['刘老师'],
    teacherName: '刘老师',
    remainingCapacity: 2,
  },
  {
    id: 'class_003',
    name: '青草地班（3-4岁）',
    ageRange: [36, 48],
    capacity: 25,
    maxCapacity: 25,
    currentCount: 22,
    teacherRatio: 10,
    teacherStudentRatio: '1:10',
    teachers: ['teacher_03'],
    teacherNames: ['王老师'],
    teacherName: '王老师',
    remainingCapacity: 3,
  },
];

export const mockChildren: Child[] = [
  {
    id: 'child_001',
    name: '小明',
    gender: 'male',
    birthday: '2024-01-15',
    ageMonths: 29,
    healthStatus: 'healthy',
    allergies: ['牛奶'],
    medicalHistory: '无特殊病史',
    parentId: 'parent_01',
    classId: 'class_002',
    className: '嫩苗班',
    avatar: '👦',
  },
  {
    id: 'child_002',
    name: '小红',
    gender: 'female',
    birthday: '2024-06-20',
    ageMonths: 24,
    healthStatus: 'weak',
    allergies: ['花生', '鸡蛋'],
    medicalHistory: '过敏性体质',
    parentId: 'parent_02',
    classId: 'class_002',
    className: '嫩苗班',
    avatar: '👧',
  },
  {
    id: 'child_003',
    name: '小刚',
    gender: 'male',
    birthday: '2023-03-10',
    ageMonths: 39,
    healthStatus: 'healthy',
    allergies: [],
    medicalHistory: '无',
    parentId: 'parent_03',
    classId: 'class_003',
    className: '青草地班',
    avatar: '👦',
  },
  {
    id: 'child_004',
    name: '小美',
    gender: 'female',
    birthday: '2025-02-28',
    ageMonths: 16,
    healthStatus: 'healthy',
    allergies: ['海鲜'],
    medicalHistory: '无',
    parentId: 'parent_01',
    classId: 'class_001',
    className: '小芽班',
    avatar: '👧',
  },
  {
    id: 'child_005',
    name: '壮壮',
    gender: 'male',
    birthday: '2024-11-05',
    ageMonths: 19,
    healthStatus: 'special',
    allergies: ['小麦', '牛奶'],
    medicalHistory: '早产儿，需要特别关照',
    parentId: 'parent_02',
    classId: 'class_001',
    className: '小芽班',
    avatar: '👦',
  },
];

export const mockApplications: Application[] = [
  {
    id: 'app_001',
    childId: 'child_001',
    childName: '小明',
    parentId: 'parent_01',
    parentName: '陈妈妈',
    submitDate: formatDate(subDays(today, 5)),
    status: 'approved',
    matchedClassId: 'class_002',
    matchedClassName: '嫩苗班',
    materialCheckResult: [
      { name: '身份证复印件', required: true, provided: true, verified: true },
      { name: '户口本复印件', required: true, provided: true, verified: true },
      { name: '体检报告', required: true, provided: true, verified: true },
      { name: '疫苗本', required: true, provided: true, verified: true },
      { name: '一寸照片', required: true, provided: true, verified: true },
    ],
    healthCheckReport: {
      id: 'file_001',
      name: '小明体检报告.pdf',
      url: '#',
      uploadDate: formatDate(subDays(today, 5)),
      verified: true,
    },
    vaccineRecord: {
      id: 'file_002',
      name: '小明疫苗本.pdf',
      url: '#',
      uploadDate: formatDate(subDays(today, 5)),
      verified: true,
    },
    quotaLocked: true,
    lockExpireDate: formatDate(addDays(today, 30)),
    teacherRatio: 7,
    matchReasons: ['年龄符合2-3岁区间', '班级还有2个名额', '老师了解牛奶过敏护理'],
  },
  {
    id: 'app_002',
    childId: 'child_002',
    childName: '小红',
    parentId: 'parent_02',
    parentName: '李爸爸',
    submitDate: formatDate(subDays(today, 3)),
    status: 'materials_incomplete',
    matchedClassId: 'class_002',
    matchedClassName: '嫩苗班',
    materialCheckResult: [
      { name: '身份证复印件', required: true, provided: true, verified: true },
      { name: '户口本复印件', required: true, provided: true, verified: true },
      { name: '体检报告', required: true, provided: true, verified: false, remark: '缺少肝功能检查项' },
      { name: '疫苗本', required: true, provided: false, verified: false, remark: '未上传' },
      { name: '一寸照片', required: true, provided: true, verified: true },
    ],
    healthCheckReport: {
      id: 'file_003',
      name: '小红体检报告.pdf',
      url: '#',
      uploadDate: formatDate(subDays(today, 3)),
      verified: false,
    },
    teacherRatio: 7,
    matchReasons: ['年龄符合2-3岁区间', '班级还有2个名额'],
  },
  {
    id: 'app_003',
    childId: 'child_003',
    childName: '小刚',
    parentId: 'parent_03',
    parentName: '王妈妈',
    submitDate: formatDate(subDays(today, 1)),
    status: 'pending',
    materialCheckResult: [
      { name: '身份证复印件', required: true, provided: false, verified: false },
      { name: '户口本复印件', required: true, provided: false, verified: false },
      { name: '体检报告', required: true, provided: false, verified: false },
      { name: '疫苗本', required: true, provided: false, verified: false },
      { name: '一寸照片', required: true, provided: false, verified: false },
    ],
  },
];

const generateMorningChecks = (): MorningCheck[] => {
  const checks: MorningCheck[] = [];
  for (let i = 0; i < 7; i++) {
    const date = formatDate(subDays(today, i));
    mockChildren.forEach((child, index) => {
      const isAbnormal = i === 0 && index < 2;
      const temp = isAbnormal ? (index === 0 ? 37.8 : 38.2) : 36.5 + Math.random() * 0.5;
      checks.push({
        id: `mc_${i}_${child.id}`,
        childId: child.id,
        childName: child.name,
        className: child.className,
        date,
        temperature: Math.round(temp * 10) / 10,
        oralCheck: isAbnormal ? 'abnormal' : 'normal',
        oralRemark: isAbnormal ? '口腔有轻微红肿' : undefined,
        handFootCheck: 'normal',
        skinCheck: 'normal',
        status: isAbnormal ? 'warning' : 'normal',
        checkerId: 'doctor',
        checkerName: '李医生',
        remark: isAbnormal ? '建议密切观察' : undefined,
      });
    });
  }
  return checks;
};

export const mockMorningChecks: MorningCheck[] = generateMorningChecks();

export const mockWarningOrders: WarningOrder[] = [
  {
    id: 'wo_001',
    type: 'morning_check',
    childId: 'child_001',
    childName: '小明',
    level: 'medium',
    status: 'processing',
    assigneeId: 'doctor',
    assigneeName: '李医生',
    createdAt: formatDateTime(subDays(today, 0)),
    description: '今日晨检体温37.8℃，口腔轻微红肿，需要进一步检查',
    continuousAbnormalDays: 1,
  },
  {
    id: 'wo_002',
    type: 'morning_check',
    childId: 'child_002',
    childName: '小红',
    level: 'high',
    status: 'pending',
    createdAt: formatDateTime(subDays(today, 0)),
    description: '今日晨检体温38.2℃，连续3天体温异常，建议居家观察',
    suggestHomeObservation: true,
    continuousAbnormalDays: 3,
  },
  {
    id: 'wo_003',
    type: 'morning_check',
    childId: 'child_001',
    childName: '小明',
    level: 'low',
    status: 'resolved',
    assigneeId: 'doctor',
    assigneeName: '李医生',
    createdAt: formatDateTime(subDays(today, 2)),
    resolvedAt: formatDateTime(subDays(today, 2)),
    description: '昨日晨检体温37.5℃，已通知家长观察',
    treatment: '多喝水，物理降温，下午体温恢复正常',
  },
];

export const mockAllergens: Allergen[] = [
  { id: 'allergen_001', name: '花生', category: '坚果', severity: 'severe', alternatives: ['葵花籽', '南瓜籽'] },
  { id: 'allergen_002', name: '牛奶', category: '乳制品', severity: 'moderate', alternatives: ['豆浆', '椰奶'] },
  { id: 'allergen_003', name: '鸡蛋', category: '蛋类', severity: 'moderate', alternatives: ['鸭蛋', '鹌鹑蛋'] },
  { id: 'allergen_004', name: '海鲜', category: '水产', severity: 'severe', alternatives: ['鸡肉', '猪肉'] },
  { id: 'allergen_005', name: '小麦', category: '谷物', severity: 'mild', alternatives: ['大米', '玉米'] },
  { id: 'allergen_006', name: '大豆', category: '豆类', severity: 'mild', alternatives: ['红豆', '绿豆'] },
];

const getSeason = (): 'spring' | 'summer' | 'autumn' | 'winter' => {
  const month = today.getMonth();
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
};

export const mockMenus: Menu[] = [
  {
    id: 'menu_001',
    date: formatDate(today),
    season: getSeason(),
    meals: [
      {
        type: 'breakfast',
        typeName: '早餐',
        dishes: [
          { id: 'dish_001', name: '小米粥', ingredients: ['小米', '水'], allergens: [], nutritionInfo: { calories: 120, protein: 4, fat: 2, carbs: 25, vitamins: ['B1', 'B2'] } },
          { id: 'dish_002', name: '水煮蛋', ingredients: ['鸡蛋', '水'], allergens: ['鸡蛋'], nutritionInfo: { calories: 78, protein: 6, fat: 5, carbs: 0.6, vitamins: ['A', 'D', 'B12'] } },
          { id: 'dish_003', name: '小馒头', ingredients: ['面粉', '酵母', '糖'], allergens: ['小麦'], nutritionInfo: { calories: 150, protein: 4, fat: 2, carbs: 30, vitamins: ['B1'] } },
        ],
      },
      {
        type: 'lunch',
        typeName: '午餐',
        dishes: [
          { id: 'dish_004', name: '红烧鸡腿', ingredients: ['鸡腿', '酱油', '糖', '姜'], allergens: [], nutritionInfo: { calories: 250, protein: 25, fat: 15, carbs: 5, vitamins: ['B6', 'B12'] } },
          { id: 'dish_005', name: '清炒时蔬', ingredients: ['青菜', '大蒜', '油'], allergens: [], nutritionInfo: { calories: 50, protein: 2, fat: 3, carbs: 5, vitamins: ['C', 'K', 'A'] } },
          { id: 'dish_006', name: '番茄蛋汤', ingredients: ['番茄', '鸡蛋', '葱花'], allergens: ['鸡蛋'], nutritionInfo: { calories: 60, protein: 3, fat: 4, carbs: 5, vitamins: ['C', 'A'] } },
          { id: 'dish_007', name: '白米饭', ingredients: ['大米', '水'], allergens: [], nutritionInfo: { calories: 130, protein: 3, fat: 0.3, carbs: 28, vitamins: ['B1'] } },
        ],
      },
      {
        type: 'snack',
        typeName: '点心',
        dishes: [
          { id: 'dish_008', name: '鲜牛奶', ingredients: ['牛奶'], allergens: ['牛奶'], nutritionInfo: { calories: 103, protein: 8, fat: 2.5, carbs: 12, vitamins: ['D', 'B12', '钙'] } },
          { id: 'dish_009', name: '蒸南瓜', ingredients: ['南瓜'], allergens: [], nutritionInfo: { calories: 50, protein: 1, fat: 0.1, carbs: 12, vitamins: ['A', 'C'] } },
        ],
      },
      {
        type: 'dinner',
        typeName: '晚餐',
        dishes: [
          { id: 'dish_010', name: '虾仁豆腐', ingredients: ['虾仁', '豆腐', '葱花'], allergens: ['海鲜', '大豆'], nutritionInfo: { calories: 180, protein: 20, fat: 8, carbs: 4, vitamins: ['D', 'B12'] } },
          { id: 'dish_011', name: '蒜蓉西兰花', ingredients: ['西兰花', '大蒜', '油'], allergens: [], nutritionInfo: { calories: 40, protein: 3, fat: 2, carbs: 4, vitamins: ['C', 'K', 'B6'] } },
          { id: 'dish_012', name: '小米饭', ingredients: ['小米', '大米'], allergens: [], nutritionInfo: { calories: 140, protein: 4, fat: 1, carbs: 30, vitamins: ['B1'] } },
        ],
      },
    ],
    allergyAdjustments: [
      { childId: 'child_001', childName: '小明', originalDish: '鲜牛奶', replacementDish: '豆浆', allergens: ['牛奶'] },
      { childId: 'child_002', childName: '小红', originalDish: '水煮蛋', replacementDish: '蒸鸭蛋', allergens: ['鸡蛋'] },
      { childId: 'child_002', childName: '小红', originalDish: '番茄蛋汤', replacementDish: '番茄豆腐汤', allergens: ['鸡蛋'] },
      { childId: 'child_004', childName: '小美', originalDish: '虾仁豆腐', replacementDish: '鸡肉豆腐', allergens: ['海鲜'] },
    ],
  },
];

export const mockStaff: Staff[] = [
  {
    id: 'staff_001',
    name: '张老师',
    position: 'teacher',
    positionName: '主班老师',
    classIds: ['class_001'],
    classNames: ['小芽班'],
    workDays: [1, 2, 3, 4, 5],
    leaveRecords: [],
    phone: '13800000003',
    status: 'active',
  },
  {
    id: 'staff_002',
    name: '李阿姨',
    position: 'nurse',
    positionName: '保育员',
    classIds: ['class_001'],
    classNames: ['小芽班'],
    workDays: [1, 2, 3, 4, 5],
    leaveRecords: [],
    phone: '13800000010',
    status: 'active',
  },
  {
    id: 'staff_003',
    name: '刘老师',
    position: 'teacher',
    positionName: '主班老师',
    classIds: ['class_002'],
    classNames: ['嫩苗班'],
    workDays: [1, 2, 3, 4, 5],
    leaveRecords: [],
    phone: '13800000004',
    status: 'active',
  },
  {
    id: 'staff_004',
    name: '王阿姨',
    position: 'nurse',
    positionName: '保育员',
    classIds: ['class_002'],
    classNames: ['嫩苗班'],
    workDays: [1, 2, 3, 4, 5],
    leaveRecords: [],
    phone: '13800000011',
    status: 'active',
  },
  {
    id: 'staff_005',
    name: '王老师',
    position: 'teacher',
    positionName: '主班老师',
    classIds: ['class_003'],
    classNames: ['青草地班'],
    workDays: [1, 2, 3, 4, 5],
    leaveRecords: [],
    phone: '13800000005',
    status: 'active',
  },
  {
    id: 'staff_006',
    name: '陈阿姨',
    position: 'nurse',
    positionName: '保育员',
    classIds: ['class_003'],
    classNames: ['青草地班'],
    workDays: [1, 2, 3, 4, 5],
    leaveRecords: [],
    phone: '13800000012',
    status: 'active',
  },
  {
    id: 'staff_007',
    name: '李医生',
    position: 'doctor',
    positionName: '保健医',
    classIds: [],
    classNames: [],
    workDays: [1, 2, 3, 4, 5],
    leaveRecords: [],
    phone: '13800000002',
    status: 'active',
  },
  {
    id: 'staff_008',
    name: '张厨师',
    position: 'chef',
    positionName: '厨师长',
    classIds: [],
    classNames: [],
    workDays: [1, 2, 3, 4, 5],
    leaveRecords: [],
    phone: '13800000020',
    status: 'active',
  },
];

export const mockLeaveRecords: LeaveRecord[] = [
  {
    id: 'leave_001',
    staffId: 'staff_002',
    staffName: '李阿姨',
    startDate: formatDate(addDays(today, 1)),
    endDate: formatDate(addDays(today, 2)),
    type: 'sick',
    typeName: '病假',
    status: 'pending',
    reason: '身体不适，需要去医院检查',
    createdAt: formatDateTime(today),
  },
  {
    id: 'leave_002',
    staffId: 'staff_004',
    staffName: '王阿姨',
    startDate: formatDate(subDays(today, 3)),
    endDate: formatDate(subDays(today, 3)),
    type: 'personal',
    typeName: '事假',
    status: 'approved',
    reason: '家中有事，需请假一天',
    createdAt: formatDateTime(subDays(today, 5)),
  },
];

const generateSchedules = (): Schedule[] => {
  const schedules: Schedule[] = [];
  for (let i = 0; i < 7; i++) {
    const date = formatDate(addDays(today, i - 3));
    mockClasses.forEach(cls => {
      const requiredTeachers = Math.ceil(cls.currentCount / cls.teacherRatio);
      const assignedStaff = mockStaff.filter(s => s.classIds.includes(cls.id));
      assignedStaff.forEach((staff, idx) => {
        const shiftType = idx === 0 ? 'full' : 'morning';
        const startTime = idx === 0 ? '07:30' : '07:30';
        const endTime = idx === 0 ? '17:30' : '12:30';
        schedules.push({
          id: `schedule_${i}_${cls.id}_${staff.id}`,
          date,
          classId: cls.id,
          className: cls.name,
          requiredTeachers,
          assignedTeachers: assignedStaff.length,
          ratioMet: assignedStaff.length >= requiredTeachers,
          staffId: staff.id,
          type: shiftType,
          startTime,
          endTime,
          shifts: [{
            type: shiftType,
            typeName: idx === 0 ? '全天' : '上午',
            staffId: staff.id,
            staffName: staff.name,
            startTime,
            endTime,
          }],
        });
      });
    });
  }
  return schedules;
};

export const mockSchedules: Schedule[] = generateSchedules();

const generateSensorHistory = (baseValue: number, variance: number) => {
  const history: { time: string; value: number }[] = [];
  for (let i = 23; i >= 0; i--) {
    const time = format(subDays(today, 0), 'yyyy-MM-dd') + ' ' + String(i).padStart(2, '0') + ':00';
    const value = baseValue + (Math.random() - 0.5) * variance;
    history.push({ time, value: Math.round(value * 10) / 10 });
  }
  return history;
};

export const mockSensorData: SensorData[] = [
  {
    id: 'sensor_001',
    sensorId: 'TEMP_001',
    location: '小芽班教室',
    type: 'temperature',
    typeName: '温度',
    value: 24.5,
    unit: '℃',
    timestamp: formatDateTime(today),
    threshold: { min: 20, max: 26 },
    status: 'normal',
    history: generateSensorHistory(24, 2),
  },
  {
    id: 'sensor_002',
    sensorId: 'HUMID_001',
    location: '小芽班教室',
    type: 'humidity',
    typeName: '湿度',
    value: 55,
    unit: '%',
    timestamp: formatDateTime(today),
    threshold: { min: 40, max: 65 },
    status: 'normal',
    history: generateSensorHistory(55, 10),
  },
  {
    id: 'sensor_003',
    sensorId: 'TEMP_002',
    location: '嫩苗班教室',
    type: 'temperature',
    typeName: '温度',
    value: 27.2,
    unit: '℃',
    timestamp: formatDateTime(today),
    threshold: { min: 20, max: 26 },
    status: 'warning',
    history: generateSensorHistory(26, 2),
  },
  {
    id: 'sensor_004',
    sensorId: 'HUMID_002',
    location: '嫩苗班教室',
    type: 'humidity',
    typeName: '湿度',
    value: 45,
    unit: '%',
    timestamp: formatDateTime(today),
    threshold: { min: 40, max: 65 },
    status: 'normal',
    history: generateSensorHistory(45, 10),
  },
  {
    id: 'sensor_005',
    sensorId: 'SMOKE_001',
    location: '厨房',
    type: 'smoke',
    typeName: '烟雾',
    value: 0.02,
    unit: 'mg/m³',
    timestamp: formatDateTime(today),
    threshold: { min: 0, max: 0.05 },
    status: 'normal',
    history: generateSensorHistory(0.02, 0.02),
  },
  {
    id: 'sensor_006',
    sensorId: 'SMOKE_002',
    location: '活动室',
    type: 'smoke',
    typeName: '烟雾',
    value: 0.08,
    unit: 'mg/m³',
    timestamp: formatDateTime(today),
    threshold: { min: 0, max: 0.05 },
    status: 'danger',
    history: generateSensorHistory(0.03, 0.05),
  },
  {
    id: 'sensor_007',
    sensorId: 'TEMP_003',
    location: '青草地班教室',
    type: 'temperature',
    typeName: '温度',
    value: 23.8,
    unit: '℃',
    timestamp: formatDateTime(today),
    threshold: { min: 20, max: 26 },
    status: 'normal',
    history: generateSensorHistory(24, 2),
  },
  {
    id: 'sensor_008',
    sensorId: 'HUMID_003',
    location: '青草地班教室',
    type: 'humidity',
    typeName: '湿度',
    value: 52,
    unit: '%',
    timestamp: formatDateTime(today),
    threshold: { min: 40, max: 65 },
    status: 'normal',
    history: generateSensorHistory(52, 10),
  },
];

export const mockEmergencyOrders: EmergencyOrder[] = [
  {
    id: 'eo_001',
    sensorId: 'SMOKE_002',
    type: 'fire',
    typeName: '烟雾报警',
    level: 'emergency',
    status: 'processing',
    dataValue: 0.08,
    location: '活动室',
    timestamp: formatDateTime(today),
    fireEquipmentActivated: true,
    notifiedDirector: true,
    notifiedParents: true,
    handlerId: 'director',
    handlerName: '王园长',
  },
  {
    id: 'eo_002',
    sensorId: 'TEMP_002',
    type: 'temperature',
    typeName: '温度异常',
    level: 'warning',
    status: 'pending',
    dataValue: 27.2,
    location: '嫩苗班教室',
    timestamp: formatDateTime(today),
    fireEquipmentActivated: false,
    notifiedDirector: true,
    notifiedParents: false,
  },
];

export const mockDailyRecords: DailyRecord[] = [
  {
    id: 'dr_001',
    childId: 'child_001',
    childName: '小明',
    date: formatDate(today),
    meals: [
      { type: 'breakfast', typeName: '早餐', appetite: 'good', foodConsumed: ['小米粥', '小馒头'] },
      { type: 'lunch', typeName: '午餐', appetite: 'normal', foodConsumed: ['红烧鸡腿', '白米饭', '清炒时蔬'] },
      { type: 'snack', typeName: '点心', appetite: 'good', foodConsumed: ['豆浆', '蒸南瓜'] },
    ],
    waterIntake: 800,
    naps: [{ startTime: '12:30', endTime: '14:30', quality: 'good', qualityName: '良好' }],
    diaperChanges: [
      { time: '09:00', type: 'wet', typeName: '尿湿' },
      { time: '12:00', type: 'soiled', typeName: '排便', stoolConsistency: 'normal' },
      { time: '16:00', type: 'wet', typeName: '尿湿' },
    ],
    activities: ['户外活动', '画画', '听故事'],
    mood: 'happy',
    moodName: '开心',
    remark: '今天表现很好，和小朋友们玩得很开心',
  },
];

const generateGrowthRecords = (): GrowthRecord[] => {
  const records: GrowthRecord[] = [];
  const child = mockChildren[0];
  for (let i = 0; i < 6; i++) {
    const date = formatDate(addDays(today, -30 * i));
    const baseHeight = 80 + i * 1.5;
    const baseWeight = 11 + i * 0.3;
    const height = baseHeight + (Math.random() - 0.5) * 2;
    const weight = baseWeight + (Math.random() - 0.5) * 0.5;
    const bmi = weight / Math.pow(height / 100, 2);
    records.push({
      id: `gr_${child.id}_${i}`,
      childId: child.id,
      childName: child.name,
      date,
      height: Math.round(height * 10) / 10,
      weight: Math.round(weight * 10) / 10,
      headCircumference: 48 + i * 0.2,
      bmi: Math.round(bmi * 10) / 10,
      percentile: 45 + Math.floor(Math.random() * 20),
      deviation: 'normal',
    });
  }
  return records.reverse();
};

export const mockGrowthRecords: GrowthRecord[] = generateGrowthRecords();

const generateOperationReport = (): OperationReport => {
  const dailyBreakdown = [];
  for (let i = 6; i >= 0; i--) {
    const date = formatDate(subDays(today, i));
    dailyBreakdown.push({
      date,
      attendance: 45 + Math.floor(Math.random() * 5),
      totalChildren: 52,
      attendanceRate: Math.round((45 + Math.random() * 5) / 52 * 1000) / 10,
      healthWarnings: Math.floor(Math.random() * 3),
      allergyIncidents: Math.floor(Math.random() * 2),
    });
  }

  return {
    dateRange: [formatDate(subDays(today, 6)), formatDate(today)],
    attendanceRate: 92.3,
    healthAbnormalCount: 8,
    allergyHandleCount: 5,
    staffAttendanceRate: 95.5,
    dailyBreakdown,
    classBreakdown: [
      { classId: 'class_001', className: '小芽班', attendanceRate: 93.5, healthAbnormalCount: 3, allergyHandleCount: 2, currentCount: 12 },
      { classId: 'class_002', className: '嫩苗班', attendanceRate: 91.8, healthAbnormalCount: 3, allergyHandleCount: 2, currentCount: 18 },
      { classId: 'class_003', className: '青草地班', attendanceRate: 94.2, healthAbnormalCount: 2, allergyHandleCount: 1, currentCount: 22 },
    ],
  };
};

export const mockOperationReport: OperationReport = generateOperationReport();

export const mockNotifications: Notification[] = [
  {
    id: 'notif_001',
    type: 'environment',
    typeName: '环境预警',
    title: '⚠️ 活动室烟雾浓度超标',
    content: '活动室烟雾传感器检测到浓度0.08mg/m³，已触发应急处置，消防设备已启动，请园长和家长注意。',
    recipientIds: ['director', 'parent_01', 'parent_02', 'parent_03'],
    readBy: ['director'],
    createdAt: formatDateTime(subDays(today, 0)),
    icon: '🔥',
    priority: 'high',
  },
  {
    id: 'notif_002',
    type: 'morning_check',
    typeName: '晨检预警',
    title: '🌡️ 小红连续3天体温异常',
    content: '小红今日晨检体温38.2℃，已连续3天异常，系统建议居家观察，请家长配合。',
    recipientIds: ['parent_02', 'doctor', 'teacher_02'],
    readBy: [],
    createdAt: formatDateTime(subDays(today, 0)),
    icon: '🤒',
    priority: 'high',
  },
  {
    id: 'notif_003',
    type: 'application',
    typeName: '入托申请',
    title: '✅ 小明的入托申请已通过',
    content: '恭喜！小明的入托申请已审核通过，名额已锁定至30天后，请按时办理入园手续。',
    recipientIds: ['parent_01', 'teacher_02'],
    readBy: ['parent_01', 'teacher_02'],
    createdAt: formatDateTime(subDays(today, 2)),
    icon: '🎉',
    priority: 'medium',
  },
  {
    id: 'notif_004',
    type: 'menu',
    typeName: '餐谱调整',
    title: '🍽️ 今日餐谱已调整',
    content: '根据本周过敏原检查，今日午餐的虾仁豆腐已替换为鸡肉豆腐，相关家长请注意查看。',
    recipientIds: ['parent_01', 'parent_02', 'parent_03', 'parent_04'],
    readBy: ['parent_01'],
    createdAt: formatDateTime(subDays(today, 0)),
    icon: '🥗',
    priority: 'medium',
  },
  {
    id: 'notif_005',
    type: 'schedule',
    typeName: '排班调整',
    title: '📅 明日排班有变动',
    content: '由于李阿姨请假，明日小芽班保育员由王阿姨暂代，请相关老师知悉。',
    recipientIds: ['teacher_01', 'staff_004', 'director'],
    readBy: ['teacher_01'],
    createdAt: formatDateTime(subDays(today, 0)),
    icon: '🔄',
    priority: 'medium',
  },
  {
    id: 'notif_006',
    type: 'growth',
    typeName: '成长记录',
    title: '📊 小明本月生长报告已生成',
    content: '小明本月身高增长1.5cm，体重增长0.3kg，生长曲线正常，请继续保持良好的饮食习惯。',
    recipientIds: ['parent_01'],
    readBy: ['parent_01'],
    createdAt: formatDateTime(subDays(today, 1)),
    icon: '📈',
    priority: 'low',
  },
  {
    id: 'notif_007',
    type: 'application',
    typeName: '入托申请',
    title: '📋 小红的申请材料不完整',
    content: '您提交的小红的入托申请缺少疫苗本，请尽快补充上传。',
    recipientIds: ['parent_02'],
    readBy: [],
    createdAt: formatDateTime(subDays(today, 1)),
    icon: '📝',
    priority: 'medium',
  },
  {
    id: 'notif_008',
    type: 'system',
    typeName: '系统通知',
    title: '🔧 系统维护通知',
    content: '系统将于本周六凌晨2:00-4:00进行维护升级，届时将暂停服务，请提前做好相关工作安排。',
    recipientIds: ['admin', 'director', 'doctor', 'teacher_01', 'teacher_02', 'teacher_03'],
    readBy: ['admin', 'director'],
    createdAt: formatDateTime(subDays(today, 3)),
    icon: '⚙️',
    priority: 'low',
  },
];
