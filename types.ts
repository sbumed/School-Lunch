

export type Page = 'home' | 'info' | 'roles' | 'guidelines' | 'knowledge' | 'report' | 'dashboard' | 'daily-report' | 'faq';

export type UserRole = 'teacher' | 'admin';

export interface User {
    username: string;
    password: string;
    role: UserRole;
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    school?: string;
    areaOffice?: string;
}

export type OperationStyle = 'จัดซื้อวัตถุดิบ' | 'จ้างบุคคล' | 'จ้างเหมา';

export interface SchoolReport {
  id: string;
  schoolName: string;
  term: 1 | 2;
  academicYear: string;
  operationStyle: OperationStyle;
  studentCount: {
    kindergarten: number;
    primary: number;
    middle: number;
  };
  totalStudents: number;
  lao: string;
  budgetReceivedDate: string;
  isBudgetComplete: boolean;
  budgetRequested?: number;
  budgetReceived?: number;
  reportedToLAO: boolean;
  hasBudgetSurplus: boolean;
  surplusRefunded: boolean | null; // null if no surplus
  submissionDate: string;
  status: 'pending' | 'approved' | 'rejected';
  problems?: string;
  suggestions?: string;
  rejectionReason?: string;
}

export interface DailyMealReport {
  id: string;
  date: string; // YYYY-MM-DD
  schoolName: string;
  menu: string;
  imageUrls: string[]; // base64 strings
  status: 'submitted' | 'approved' | 'rejected';
  rejectionReason?: string;
}

export interface SchoolData {
    name: string;
    students: number;
}

export interface BudgetData {
    status: 'ครบถ้วน' | 'ไม่ครบถ้วน';
    count: number;
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
    sources?: GroundingSource[];
}

export interface GroundingSource {
    uri: string;
    title: string;
}

export interface Notification {
  id: string;
  message: string;
  type: 'new_content' | 'report_feedback' | 'new_report' | 'daily_report_feedback' | 'new_daily_report';
  linkTo: Page;
  isRead: boolean;
  timestamp: string; // ISO string
  schoolName?: string;
}