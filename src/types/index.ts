export type UserRole = 'admin' | 'director' | 'doctor' | 'teacher' | 'parent';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  phone: string;
  email: string;
  avatar?: string;
  department?: string;
}

export interface Child {
  id: string;
  name: string;
  gender: 'male' | 'female';
  birthday: string;
  ageMonths: number;
  healthStatus: 'healthy' | 'weak' | 'special';
  allergies: string[];
  medicalHistory?: string;
  parentId: string;
  classId?: string;
  className?: string;
  avatar?: string;
  status?: string;
  parentName?: string;
  parentPhone?: string;
  parentRelation?: string;
  address?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
}

export interface ClassRoom {
  id: string;
  name: string;
  ageRange: [number, number];
  capacity: number;
  maxCapacity: number;
  currentCount: number;
  teacherRatio: number;
  teacherStudentRatio: string;
  teachers: string[];
  teacherNames?: string[];
  teacherName?: string;
  remainingCapacity: number;
}

export interface FileUpload {
  id: string;
  name: string;
  url: string;
  uploadDate: string;
  verified: boolean;
}

export interface MaterialCheckItem {
  name: string;
  required: boolean;
  provided: boolean;
  verified: boolean;
  remark?: string;
}

export interface Application {
  id: string;
  childId: string;
  childName?: string;
  childGender?: 'male' | 'female';
  childAgeMonths?: number;
  parentId: string;
  parentName?: string;
  submitDate: string;
  status: 'pending' | 'reviewing' | 'materials_incomplete' | 'approved' | 'rejected';
  matchedClassId?: string;
  matchedClassName?: string;
  healthCheckReport?: FileUpload;
  vaccineRecord?: FileUpload;
  materialCheckResult: MaterialCheckItem[];
  materialStatus?: {
    healthCheck: 'complete' | 'incomplete' | 'pending';
    vaccine: 'complete' | 'incomplete' | 'pending';
  };
  allergies?: string[];
  rejectReason?: string;
  suggestions?: string;
  quotaLocked?: boolean;
  lockExpireDate?: string;
  teacherRatio?: number;
  matchReasons?: string[];
}

export interface MorningCheck {
  id: string;
  childId: string;
  childName?: string;
  className?: string;
  date: string;
  temperature: number;
  oralCheck: 'normal' | 'abnormal';
  oralRemark?: string;
  handFootCheck: 'normal' | 'abnormal';
  skinCheck: 'normal' | 'abnormal';
  skinRemark?: string;
  spiritStatus?: 'good' | 'normal' | 'poor';
  status: 'normal' | 'warning';
  checkerId: string;
  checkerName?: string;
  checkedAt?: string;
  remark?: string;
}

export interface WarningOrder {
  id: string;
  type: 'morning_check' | 'environment' | 'health';
  childId?: string;
  childName?: string;
  sensorId?: string;
  level: 'low' | 'medium' | 'high' | 'emergency';
  status: 'pending' | 'processing' | 'resolved' | 'closed';
  assigneeId?: string;
  assigneeName?: string;
  createdAt: string;
  resolvedAt?: string;
  description: string;
  treatment?: string;
  suggestHomeObservation?: boolean;
  continuousAbnormalDays?: number;
}

export interface NutritionInfo {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  vitamins: string[];
}

export interface Dish {
  id: string;
  name: string;
  ingredients: string[];
  allergens: string[];
  nutritionInfo: NutritionInfo;
}

export interface Meal {
  type: 'breakfast' | 'lunch' | 'snack' | 'dinner';
  typeName?: string;
  dishes: Dish[];
}

export interface Menu {
  id: string;
  date: string;
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  meals: Meal[];
  allergyAdjustments?: {
    childId: string;
    childName: string;
    originalDish: string;
    replacementDish: string;
    allergens: string[];
  }[];
}

export interface Allergen {
  id: string;
  name: string;
  category: string;
  severity: 'mild' | 'moderate' | 'severe';
  alternatives: string[];
}

export type StaffPosition = 'teacher' | 'nurse' | 'doctor' | 'chef' | 'cleaner';

export interface Staff {
  id: string;
  name: string;
  position: StaffPosition;
  positionName?: string;
  classIds: string[];
  classNames?: string[];
  workDays: number[];
  leaveRecords: LeaveRecord[];
  phone?: string;
  status?: 'active' | 'inactive' | 'leave';
}

export interface LeaveRecord {
  id: string;
  staffId: string;
  staffName?: string;
  startDate: string;
  endDate: string;
  type: 'sick' | 'personal' | 'annual' | 'other';
  typeName?: string;
  status: 'pending' | 'approved' | 'rejected';
  reason: string;
  createdAt?: string;
}

export interface Shift {
  type: 'morning' | 'afternoon' | 'full';
  typeName?: string;
  staffId: string;
  staffName?: string;
  startTime: string;
  endTime: string;
}

export interface Schedule {
  id: string;
  date: string;
  classId: string;
  className?: string;
  shifts: Shift[];
  requiredTeachers: number;
  assignedTeachers: number;
  ratioMet: boolean;
  staffId?: string;
  type?: 'morning' | 'afternoon' | 'full';
  startTime?: string;
  endTime?: string;
}

export interface SensorData {
  id: string;
  sensorId: string;
  location: string;
  type: 'temperature' | 'humidity' | 'smoke';
  typeName?: string;
  value: number;
  unit?: string;
  timestamp: string;
  threshold: {
    min: number;
    max: number;
  };
  status: 'normal' | 'warning' | 'danger';
  history?: { time: string; value: number }[];
}

export interface EmergencyOrder {
  id: string;
  sensorId: string;
  type: 'fire' | 'temperature' | 'humidity';
  typeName?: string;
  level: 'warning' | 'danger' | 'emergency';
  status: 'pending' | 'processing' | 'resolved';
  dataValue: number;
  location: string;
  timestamp: string;
  fireEquipmentActivated: boolean;
  notifiedDirector: boolean;
  notifiedParents: boolean;
  handlerId?: string;
  handlerName?: string;
  resolvedAt?: string;
  resolution?: string;
}

export interface MealRecord {
  type: 'breakfast' | 'lunch' | 'snack' | 'dinner';
  typeName?: string;
  appetite: 'good' | 'normal' | 'poor';
  foodConsumed: string[];
}

export interface NapRecord {
  startTime: string;
  endTime: string;
  quality: 'good' | 'normal' | 'poor';
  qualityName?: string;
}

export interface DiaperRecord {
  time: string;
  type: 'wet' | 'soiled' | 'both';
  typeName?: string;
  stoolConsistency?: 'normal' | 'loose' | 'hard';
}

export interface DailyRecord {
  id: string;
  childId: string;
  childName?: string;
  date: string;
  meals: MealRecord[];
  waterIntake: number;
  naps: NapRecord[];
  diaperChanges: DiaperRecord[];
  activities: string[];
  mood: 'happy' | 'normal' | 'unhappy';
  moodName?: string;
  remark?: string;
}

export interface GrowthRecord {
  id: string;
  childId: string;
  childName?: string;
  date: string;
  height: number;
  weight: number;
  headCircumference?: number;
  bmi: number;
  percentile: number;
  deviation: 'normal' | 'below' | 'above';
  suggestion?: string;
}

export interface DailyReportItem {
  date: string;
  attendance: number;
  totalChildren: number;
  attendanceRate: number;
  healthWarnings: number;
  allergyIncidents: number;
}

export interface ClassReportItem {
  classId: string;
  className: string;
  attendanceRate: number;
  healthAbnormalCount: number;
  allergyHandleCount: number;
  currentCount: number;
}

export interface OperationReport {
  dateRange: [string, string];
  attendanceRate: number;
  healthAbnormalCount: number;
  allergyHandleCount: number;
  staffAttendanceRate: number;
  dailyBreakdown: DailyReportItem[];
  classBreakdown: ClassReportItem[];
}

export type NotificationType = 'application' | 'morning_check' | 'menu' | 'schedule' | 'environment' | 'growth' | 'system' | 'warning';

export interface Notification {
  id: string;
  type: NotificationType;
  typeName?: string;
  title: string;
  content: string;
  recipientIds?: string[];
  readBy?: string[];
  read?: boolean;
  targetUserId?: string;
  targetRole?: string;
  createdAt: string;
  relatedId?: string;
  relatedType?: string;
  icon?: string;
  priority?: 'low' | 'medium' | 'high';
}

export interface MatchResult {
  matchedClass: ClassRoom | null;
  reasons: string[];
  teacherRatio: number;
  canAccept: boolean;
}

export interface ClassMatchInfo {
  classId: string;
  className: string;
  ageMatch: boolean;
  capacityAvailable: boolean;
  healthSuitable: boolean;
  allergySupport: number;
  score: number;
}
