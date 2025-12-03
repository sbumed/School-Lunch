
import { useState, useMemo, useCallback, useEffect } from 'react';
import { SchoolReport, SchoolData, BudgetData, DailyMealReport } from '../types';
import { MOCK_SCHOOL_DATA } from '../constants';

const initialReports: SchoolReport[] = [
  {
    id: '1',
    schoolName: 'โรงเรียนคลองกระทุ่มราษฎร์อุทิศ',
    term: 1,
    academicYear: '2567',
    operationStyle: 'จัดซื้อวัตถุดิบ',
    studentCount: { kindergarten: 50, primary: 150, middle: 50 },
    totalStudents: 250,
    lao: 'องค์การบริหารส่วนตำบลบางโฉลง',
    budgetReceivedDate: '2024-05-10',
    isBudgetComplete: true,
    reportedToLAO: true,
    hasBudgetSurplus: true,
    surplusRefunded: true,
    submissionDate: new Date().toISOString(),
    status: 'approved',
    problems: 'นักเรียนบางคนไม่ชอบทานผักใบเขียว',
    suggestions: 'ควรจัดกิจกรรมส่งเสริมการบริโภคผัก หรือทำเมนูที่มีผักในรูปแบบที่น่าสนใจมากขึ้น',
  },
  {
    id: '2',
    schoolName: 'โรงเรียนวัดแพรกษา',
    term: 1,
    academicYear: '2567',
    operationStyle: 'จ้างบุคคล',
    studentCount: { kindergarten: 70, primary: 200, middle: 40 },
    totalStudents: 310,
    lao: 'องค์การบริหารส่วนตำบลบางโฉลง',
    budgetReceivedDate: '2024-05-12',
    isBudgetComplete: false,
    budgetRequested: 500000,
    budgetReceived: 450000,
    reportedToLAO: false,
    hasBudgetSurplus: true,
    surplusRefunded: false,
    submissionDate: new Date().toISOString(),
    status: 'pending',
    problems: 'ได้รับงบประมาณล่าช้ากว่ากำหนด ทำให้ต้องสำรองจ่ายไปก่อนในช่วงแรก',
    suggestions: 'อยากให้ อปท. ดำเนินการโอนงบประมาณให้เร็วกว่านี้',
  },
   {
    id: '3',
    schoolName: 'โรงเรียนนาคดีอนุสรณ์',
    term: 1,
    academicYear: '2567',
    operationStyle: 'จ้างเหมา',
    studentCount: { kindergarten: 100, primary: 300, middle: 50 },
    totalStudents: 450,
    lao: 'องค์การบริหารส่วนตำบลบางพลีใหญ่',
    budgetReceivedDate: '2024-05-11',
    isBudgetComplete: true,
    reportedToLAO: true,
    hasBudgetSurplus: false,
    surplusRefunded: null,
    submissionDate: new Date().toISOString(),
    status: 'approved',
  },
  {
    id: '4',
    schoolName: 'โรงเรียนคลองใหม่',
    term: 1,
    academicYear: '2567',
    operationStyle: 'จัดซื้อวัตถุดิบ',
    studentCount: { kindergarten: 40, primary: 120, middle: 20 },
    totalStudents: 180,
    lao: 'องค์การบริหารส่วนตำบลบางพลีใหญ่',
    budgetReceivedDate: '2024-05-15',
    isBudgetComplete: true,
    reportedToLAO: false,
    hasBudgetSurplus: false,
    surplusRefunded: null,
    submissionDate: new Date().toISOString(),
    status: 'approved',
  },
  {
    id: '5',
    schoolName: 'โรงเรียนวัดสุขกร',
    term: 2,
    academicYear: '2566',
    operationStyle: 'จ้างเหมา',
    studentCount: { kindergarten: 60, primary: 150, middle: 10 },
    totalStudents: 220,
    lao: 'เทศบาลเมืองพระประแดง',
    budgetReceivedDate: '2023-11-18',
    isBudgetComplete: true,
    reportedToLAO: true,
    hasBudgetSurplus: true,
    surplusRefunded: false,
    submissionDate: new Date('2023-12-01').toISOString(),
    status: 'approved',
  },
  {
    id: '6',
    schoolName: 'โรงเรียนวัดบางกอบัว',
    term: 1,
    academicYear: '2567',
    operationStyle: 'จัดซื้อวัตถุดิบ',
    studentCount: { kindergarten: 80, primary: 200, middle: 10 },
    totalStudents: 290,
    lao: 'เทศบาลเมืองพระประแดง',
    budgetReceivedDate: '2024-05-20',
    isBudgetComplete: false,
    budgetRequested: 480000,
    budgetReceived: 480000,
    reportedToLAO: true,
    hasBudgetSurplus: false,
    surplusRefunded: null,
    submissionDate: new Date().toISOString(),
    status: 'pending',
  }
];

const getTodayMinusDays = (days: number): string => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString().split('T')[0];
}

const initialDailyReports: DailyMealReport[] = [
    {
        id: 'd1',
        date: getTodayMinusDays(1),
        schoolName: 'โรงเรียนวัดแพรกษา',
        menu: 'ข้าวสวย, แกงจืดเต้าหู้หมูสับ, ผลไม้',
        imageUrls: ['https://storage.googleapis.com/aistudio-ux-team-public/sample-assets/thai-pork-soup.png'],
        status: 'submitted',
    },
    {
        id: 'd2',
        date: getTodayMinusDays(1),
        schoolName: 'โรงเรียนนาคดีอนุสรณ์',
        menu: 'ก๋วยเตี๋ยวหมูน้ำใส',
        imageUrls: ['https://storage.googleapis.com/aistudio-ux-team-public/sample-assets/thai-noodle-soup.png'],
        status: 'approved',
    },
     {
        id: 'd3',
        date: getTodayMinusDays(2),
        schoolName: 'โรงเรียนวัดแพรกษา',
        menu: 'ข้าวมันไก่',
        imageUrls: ['https://storage.googleapis.com/aistudio-ux-team-public/sample-assets/thai-chicken-rice.png'],
        status: 'rejected',
        rejectionReason: 'รูปภาพไม่ชัดเจน กรุณาถ่ายใหม่',
    },
    {
        id: 'd4',
        date: getTodayMinusDays(1),
        schoolName: 'โรงเรียนคลองใหม่',
        menu: 'ก๋วยเตี๋ยวหลอด',
        imageUrls: [],
        status: 'submitted',
    },
    {
        id: 'd5',
        date: getTodayMinusDays(3),
        schoolName: 'โรงเรียนวัดสุขกร',
        menu: 'ข้าวผัด, ไข่ดาว, แตงกวา',
        imageUrls: [
            'https://storage.googleapis.com/aistudio-ux-team-public/sample-assets/fried-rice-1.png',
            'https://storage.googleapis.com/aistudio-ux-team-public/sample-assets/fried-rice-2.png'
        ],
        status: 'approved',
    }
]

export const useMockData = () => {
  const [reports, setReports] = useState<SchoolReport[]>(() => {
    try {
      const saved = localStorage.getItem('schoolReports');
      return saved ? JSON.parse(saved) : initialReports;
    } catch (e) {
      console.error('Failed to load reports from localStorage', e);
      return initialReports;
    }
  });

  const [dailyMealReports, setDailyMealReports] = useState<DailyMealReport[]>(() => {
    try {
      const saved = localStorage.getItem('dailyMealReports');
      return saved ? JSON.parse(saved) : initialDailyReports;
    } catch (e) {
      console.error('Failed to load daily reports from localStorage', e);
      return initialDailyReports;
    }
  });

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('schoolReports', JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem('dailyMealReports', JSON.stringify(dailyMealReports));
  }, [dailyMealReports]);

  const addReport = useCallback((report: Omit<SchoolReport, 'id' | 'submissionDate' | 'totalStudents' | 'status'>) => {
    const newReport: SchoolReport = {
      ...report,
      id: new Date().getTime().toString(),
      submissionDate: new Date().toISOString(),
      totalStudents: report.studentCount.kindergarten + report.studentCount.primary + report.studentCount.middle,
      status: 'pending'
    };
    setReports(prevReports => [...prevReports, newReport]);
  }, []);

  const updateReportStatus = useCallback((reportId: string, status: 'approved' | 'rejected', reason?: string) => {
    setReports(prevReports =>
        prevReports.map(r => (r.id === reportId ? { ...r, status, rejectionReason: reason } : r))
    );
  }, []);

  const upsertDailyMealReport = useCallback((report: Omit<DailyMealReport, 'id' | 'status'> & { id?: string }) => {
    setDailyMealReports(prevReports => {
      // If ID exists, it's an update (e.g. re-submission after rejection or edit)
      if (report.id) {
        return prevReports.map(r => r.id === report.id ? { ...r, ...report, status: 'submitted', rejectionReason: undefined } : r);
      }
      
      // Check if a report for this school and date already exists to prevent duplicates on new submissions
      const existingIndex = prevReports.findIndex(r => r.date === report.date && r.schoolName === report.schoolName);
      if (existingIndex !== -1) {
          // Update existing report instead of adding a new one
          const updatedReports = [...prevReports];
          updatedReports[existingIndex] = { ...updatedReports[existingIndex], ...report, status: 'submitted', rejectionReason: undefined };
          return updatedReports;
      }
      
      // It's a new report
      const newReport: DailyMealReport = {
        ...report,
        id: new Date().getTime().toString(),
        status: 'submitted'
      };
      return [...prevReports, newReport];
    });
  }, []);
  
  const deleteDailyMealReport = useCallback((reportId: string) => {
    setDailyMealReports(prev => prev.filter(r => r.id !== reportId));
  }, []);

  const updateDailyMealReportStatus = useCallback((reportId: string, status: 'approved' | 'rejected', reason?: string) => {
    setDailyMealReports(prev => prev.map(r => r.id === reportId ? { ...r, status, rejectionReason: reason } : r));
  }, []);

  const schoolData: SchoolData[] = useMemo(() => {
    return MOCK_SCHOOL_DATA.sort((a,b) => b.students - a.students);
  }, []);

  const budgetData: BudgetData[] = useMemo(() => {
    const completeCount = reports.filter(r => r.isBudgetComplete).length;
    const incompleteCount = reports.length - completeCount;
    return [
        { status: 'ครบถ้วน', count: completeCount },
        { status: 'ไม่ครบถ้วน', count: incompleteCount },
    ];
  }, [reports]);

  return { reports, addReport, schoolData, budgetData, dailyMealReports, upsertDailyMealReport, updateReportStatus, deleteDailyMealReport, updateDailyMealReportStatus };
};
