import type { Child, ClassRoom, MorningCheck, Dish, GrowthRecord, SensorData, Staff, LeaveRecord, Schedule, Shift, MatchResult, ClassMatchInfo } from '@/types';

export function calculateTeacherRatio(classRoom: ClassRoom): number {
  const requiredTeachers = Math.ceil(classRoom.currentCount / classRoom.teacherRatio);
  return requiredTeachers;
}

function hasSpecialCareTraining(teacherId: string): boolean {
  const trainedTeachers = ['teacher_01', 'teacher_03'];
  return trainedTeachers.includes(teacherId);
}

function hasAllergyKnowledge(teacherId: string, allergies: string[]): number {
  const teacherAllergies: Record<string, string[]> = {
    'teacher_01': ['牛奶', '花生'],
    'teacher_02': ['鸡蛋', '海鲜'],
    'teacher_03': ['小麦', '大豆'],
  };
  const known = teacherAllergies[teacherId] || [];
  return allergies.filter(a => known.includes(a)).length;
}

function generateMatchReasons(child: Child, cls: ClassRoom | null): string[] {
  if (!cls) return ['暂无合适的班级'];
  const reasons: string[] = [];
  reasons.push('年龄符合' + (cls.ageRange[0] / 12) + '-' + (cls.ageRange[1] / 12) + '岁区间');
  const available = cls.capacity - cls.currentCount;
  reasons.push('班级还有' + available + '个名额');
  if (child.allergies.length > 0) {
    reasons.push('班级老师了解' + child.allergies.join('、') + '过敏护理');
  }
  return reasons;
}

export function matchClass(child: Child, classes: ClassRoom[]): MatchResult {
  const ageMatchClasses = classes.filter(c =>
    child.ageMonths >= c.ageRange[0] && child.ageMonths <= c.ageRange[1]
  );

  const availableClasses = ageMatchClasses.filter(c =>
    c.currentCount < c.capacity
  );

  const suitableClasses = availableClasses.filter(c => {
    if (child.healthStatus === 'special') {
      return c.teachers.some(t => hasSpecialCareTraining(t));
    }
    return true;
  });

  const finalClasses = [...suitableClasses].sort((a, b) => {
    const aAllergyMatch = a.teachers.filter(t =>
      hasAllergyKnowledge(t, child.allergies)
    ).length;
    const bAllergyMatch = b.teachers.filter(t =>
      hasAllergyKnowledge(t, child.allergies)
    ).length;
    return bAllergyMatch - aAllergyMatch;
  });

  return {
    matchedClass: finalClasses[0] || null,
    reasons: generateMatchReasons(child, finalClasses[0]),
    teacherRatio: finalClasses[0] ? calculateTeacherRatio(finalClasses[0]) : 0,
    canAccept: finalClasses.length > 0,
  };
}

export function getClassMatchInfo(child: Child, classes: ClassRoom[]): ClassMatchInfo[] {
  return classes.map(cls => {
    const ageMatch = child.ageMonths >= cls.ageRange[0] && child.ageMonths <= cls.ageRange[1];
    const capacityAvailable = cls.currentCount < cls.capacity;
    const healthSuitable = child.healthStatus === 'special'
      ? cls.teachers.some(t => hasSpecialCareTraining(t))
      : true;
    const allergySupport = cls.teachers.reduce((sum, t) => sum + hasAllergyKnowledge(t, child.allergies), 0);

    let score = 0;
    if (ageMatch) score += 40;
    if (capacityAvailable) score += 30;
    if (healthSuitable) score += 15;
    score += Math.min(allergySupport * 5, 15);

    return {
      classId: cls.id,
      className: cls.name,
      ageMatch,
      capacityAvailable,
      healthSuitable,
      allergySupport,
      score,
    };
  });
}

export function checkContinuousAbnormal(
  records: MorningCheck[],
  childId: string,
  days: number = 3
): {
  isContinuous: boolean;
  abnormalDays: number;
  records: MorningCheck[];
} {
  const childRecords = records
    .filter(r => r.childId === childId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, days);

  const abnormalCount = childRecords.filter(r => r.status === 'warning').length;

  return {
    isContinuous: abnormalCount >= days,
    abnormalDays: abnormalCount,
    records: childRecords,
  };
}

export function checkAllergenConflict(
  dish: Dish,
  childAllergies: string[],
  allDishes: Dish[]
): {
  hasConflict: boolean;
  conflictingAllergens: string[];
  suggestedAlternative?: Dish;
} {
  const conflicts = dish.allergens.filter(a => childAllergies.includes(a));

  const findAlternativeDish = (originalDish: Dish, allergies: string[]): Dish | undefined => {
    return allDishes.find(d =>
      d.id !== originalDish.id &&
      !d.allergens.some(a => allergies.includes(a)) &&
      d.nutritionInfo.calories >= originalDish.nutritionInfo.calories * 0.8 &&
      d.nutritionInfo.calories <= originalDish.nutritionInfo.calories * 1.2
    );
  };

  return {
    hasConflict: conflicts.length > 0,
    conflictingAllergens: conflicts,
    suggestedAlternative: conflicts.length > 0 ? findAlternativeDish(dish, childAllergies) : undefined,
  };
}

const growthStandards = {
  male: {
    height: { p50: 50, p25: 48, p75: 52, p5: 46, p95: 54 },
    weight: { p50: 3.3, p25: 3.0, p75: 3.6, p5: 2.8, p95: 4.0 },
  },
  female: {
    height: { p50: 49, p25: 47, p75: 51, p5: 45, p95: 53 },
    weight: { p50: 3.2, p25: 2.9, p75: 3.5, p5: 2.7, p95: 3.8 },
  },
};

function getGrowthStandard(ageMonths: number, gender: 'male' | 'female') {
  const base = growthStandards[gender];
  const factor = 1 + ageMonths * 0.02;
  return {
    height: {
      p50: base.height.p50 * factor,
      p25: base.height.p25 * factor,
      p75: base.height.p75 * factor,
      p5: base.height.p5 * factor,
      p95: base.height.p95 * factor,
    },
    weight: {
      p50: base.weight.p50 * factor,
      p25: base.weight.p25 * factor,
      p75: base.weight.p75 * factor,
      p5: base.weight.p5 * factor,
      p95: base.weight.p95 * factor,
    },
  };
}

function calculatePercentile(value: number, standard: { p5: number; p25: number; p50: number; p75: number; p95: number }): number {
  if (value < standard.p5) return 3;
  if (value < standard.p25) return 15;
  if (value < standard.p50) return 37;
  if (value < standard.p75) return 62;
  if (value < standard.p95) return 85;
  return 97;
}

function generateGrowthSuggestion(
  deviation: string,
  record: GrowthRecord,
  standard: ReturnType<typeof getGrowthStandard>
): string {
  if (deviation === 'below') {
    return '宝宝的身高体重低于同龄儿童平均水平，建议增加营养摄入，保证充足睡眠，适当补充钙质和蛋白质，建议咨询儿科医生。';
  }
  if (deviation === 'above') {
    return '宝宝的身高体重略高于同龄儿童平均水平，属于正常范围，继续保持良好的饮食习惯和适量运动即可。';
  }
  return '宝宝的生长发育在正常范围内，请继续保持良好的生活习惯和均衡营养。';
}

export function checkGrowthDeviation(
  records: GrowthRecord[],
  ageMonths: number,
  gender: 'male' | 'female'
): {
  deviation: 'normal' | 'below' | 'above';
  percentile: number;
  suggestion: string;
} {
  if (records.length === 0) {
    return {
      deviation: 'normal',
      percentile: 50,
      suggestion: '生长数据不足，建议定期测量。',
    };
  }

  const latest = records[records.length - 1];
  const standard = getGrowthStandard(ageMonths, gender);

  const heightPercentile = calculatePercentile(latest.height, standard.height);
  const weightPercentile = calculatePercentile(latest.weight, standard.weight);
  const avgPercentile = Math.round((heightPercentile + weightPercentile) / 2);

  let deviation: 'normal' | 'below' | 'above' = 'normal';
  if (avgPercentile < 10) deviation = 'below';
  if (avgPercentile > 90) deviation = 'above';

  return {
    deviation,
    percentile: avgPercentile,
    suggestion: generateGrowthSuggestion(deviation, latest, standard),
  };
}

export function checkSensorThreshold(data: SensorData): {
  status: 'normal' | 'warning' | 'danger';
  shouldTriggerAlarm: boolean;
  alarmLevel?: 'low' | 'medium' | 'high' | 'emergency';
} {
  const { value, threshold, type } = data;

  if (value >= threshold.min && value <= threshold.max) {
    return { status: 'normal', shouldTriggerAlarm: false };
  }

  const midPoint = (threshold.min + threshold.max) / 2;
  const range = threshold.max - threshold.min;
  const deviation = Math.abs(value - midPoint) / (range / 2);

  if (type === 'smoke' && value > threshold.max * 1.5) {
    return { status: 'danger', shouldTriggerAlarm: true, alarmLevel: 'emergency' };
  }

  if (deviation > 0.5) {
    return { status: 'danger', shouldTriggerAlarm: true, alarmLevel: 'high' };
  }

  return { status: 'warning', shouldTriggerAlarm: true, alarmLevel: 'medium' };
}

function isOnLeave(staffId: string, date: string, leaves: LeaveRecord[]): boolean {
  return leaves.some(leave =>
    leave.staffId === staffId &&
    leave.status === 'approved' &&
    date >= leave.startDate &&
    date <= leave.endDate
  );
}

function assignStaffToClass(
  cls: ClassRoom,
  availableStaff: Staff[],
  required: number,
  date: string
): Staff[] {
  const classStaff = availableStaff.filter(s =>
    s.classIds.includes(cls.id) ||
    s.position === 'teacher' && s.classIds.length === 0
  );
  return classStaff.slice(0, required);
}

function generateShifts(staff: Staff[], date: string): Shift[] {
  const dayOfWeek = new Date(date).getDay();
  return staff.map((s, idx) => {
    const isWorkDay = s.workDays.includes(dayOfWeek);
    const type = idx === 0 ? 'full' : (idx % 2 === 0 ? 'morning' : 'afternoon');
    return {
      type,
      typeName: type === 'full' ? '全天' : type === 'morning' ? '上午' : '下午',
      staffId: s.id,
      staffName: s.name,
      startTime: type === 'full' ? '07:30' : type === 'morning' ? '07:30' : '12:30',
      endTime: type === 'full' ? '17:30' : type === 'morning' ? '12:30' : '17:30',
    };
  });
}

export function generateSchedule(
  date: string,
  classes: ClassRoom[],
  staff: Staff[],
  leaves: LeaveRecord[]
): Schedule[] {
  const availableStaff = staff.filter(s => !isOnLeave(s.id, date, leaves));

  return classes.map(cls => {
    const requiredTeachers = calculateTeacherRatio(cls);
    const assignedStaff = assignStaffToClass(cls, availableStaff, requiredTeachers, date);

    return {
      id: 'schedule_' + date + '_' + cls.id,
      date,
      classId: cls.id,
      className: cls.name,
      requiredTeachers,
      assignedTeachers: assignedStaff.length,
      ratioMet: assignedStaff.length >= requiredTeachers,
      shifts: generateShifts(assignedStaff, date),
    };
  });
}

export function generateSeasonalMenu(season: string): string[] {
  const seasonalDishes: Record<string, string[]> = {
    spring: ['春饼', '香椿炒蛋', '荠菜馄饨', '春笋炒肉', '草莓'],
    summer: ['绿豆汤', '凉拌黄瓜', '冬瓜丸子汤', '苦瓜炒蛋', '莲子粥'],
    autumn: ['板栗烧鸡', '山药粥', '莲藕排骨汤', '银耳羹', '山楂糕'],
    winter: ['萝卜牛腩', '羊肉汤', '红薯粥', '白萝卜炖鸡', '腊八粥'],
  };
  return seasonalDishes[season] || seasonalDishes.spring;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: 'warning',
    reviewing: 'info',
    approved: 'success',
    rejected: 'danger',
    materials_incomplete: 'warning',
    normal: 'success',
    warning: 'warning',
    processing: 'info',
    resolved: 'success',
    closed: 'neutral',
    low: 'info',
    medium: 'warning',
    high: 'danger',
    emergency: 'danger',
  };
  return colors[status] || 'neutral';
}

export function getStatusText(status: string): string {
  const texts: Record<string, string> = {
    pending: '待审核',
    reviewing: '审核中',
    approved: '已通过',
    rejected: '已拒绝',
    materials_incomplete: '材料不全',
    normal: '正常',
    warning: '异常',
    processing: '处理中',
    resolved: '已解决',
    closed: '已关闭',
  };
  return texts[status] || status;
}
