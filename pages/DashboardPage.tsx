
import React, { useState, useMemo, useEffect } from 'react';
import { SchoolReport, DailyMealReport, User, OperationStyle } from '../types';
import DashboardCard from '../components/DashboardCard';
import { SCHOOL_NAMES } from '../constants';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DashboardPageProps {
  reports: SchoolReport[];
  dailyMealReports: DailyMealReport[];
  currentUser: User;
  updateReportStatus: (reportId: string, status: 'approved' | 'rejected', schoolName: string, reason?: string) => void;
  deleteDailyMealReport: (reportId: string) => void;
  updateDailyMealReportStatus: (reportId: string, status: 'approved' | 'rejected', schoolName: string, date: string, reason?: string) => void;
  targetDate?: string | null;
}

interface ModalContent {
  title: string;
  schools: any[];
  columns: { key: string; label: string; render?: (item: any) => React.ReactNode }[];
}

const StatCard: React.FC<{ title: string; value: string; icon: string; onClick: () => void; color: string; }> = ({ title, value, icon, onClick, color }) => (
    <div onClick={onClick} className="bg-white p-4 rounded-xl shadow-lg flex items-center space-x-4 cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300">
      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-2xl ${color}`}>
        <i className={`fas ${icon}`}></i>
      </div>
      <div>
        <p className="text-gray-500 text-sm font-medium">{title}</p>
        <p className="text-xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
);

const DetailModal: React.FC<{ content: ModalContent; onClose: () => void; }> = ({ content, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-5xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center border-b pb-3 mb-4">
                    <h3 className="text-2xl font-bold text-gray-800">{content.title}</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                </div>
                <div className="overflow-y-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-100 sticky top-0">
                            <tr>
                                {content.columns.map((col, idx) => <th key={idx} scope="col" className="px-6 py-3">{col.label}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {content.schools.length > 0 ? content.schools.map((school, index) => (
                                <tr key={index} className="bg-white border-b hover:bg-amber-50 transition-colors duration-200">
                                    {content.columns.map((col, cIdx) => (
                                        <td key={`${index}-${cIdx}`} className="px-6 py-4 align-middle">
                                            {col.render ? col.render(school) : school[col.key]}
                                        </td>
                                    ))}
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={content.columns.length} className="text-center py-4">ไม่พบข้อมูล</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const getStatusBadge = (status: DailyMealReport['status']) => {
    switch (status) {
      case 'submitted': return <span className="bg-yellow-100 text-yellow-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">รอตรวจสอบ</span>;
      case 'approved': return <span className="bg-green-100 text-green-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">อนุมัติแล้ว</span>;
      case 'rejected': return <span className="bg-red-100 text-red-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">ต้องแก้ไข</span>;
      default: return null;
    }
};


const DashboardPage: React.FC<DashboardPageProps> = ({ reports, dailyMealReports, currentUser, updateReportStatus, deleteDailyMealReport, updateDailyMealReportStatus, targetDate }) => {
    const [modalContent, setModalContent] = useState<ModalContent | null>(null);
    const [selectedDailyDate, setSelectedDailyDate] = useState(new Date().toISOString().split('T')[0]);
    const [termSearchTerm, setTermSearchTerm] = useState('');
    const { role: userRole } = currentUser;
    
    const [isImageModalOpen, setIsImageModalOpen] = useState(false);
    const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);

    // Rejection Modal State
    const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
    const [rejectionData, setRejectionData] = useState<{type: 'daily' | 'term', id: string, schoolName: string, date?: string} | null>(null);
    const [rejectionReason, setRejectionReason] = useState('');

    useEffect(() => {
        if (targetDate) {
            setSelectedDailyDate(targetDate);
        }
    }, [targetDate]);

    const openImageModal = (url: string) => {
        setSelectedImageUrl(url);
        setIsImageModalOpen(true);
    };

    const closeImageModal = () => {
        setIsImageModalOpen(false);
        setSelectedImageUrl(null);
    };

    const openRejectModal = (type: 'daily' | 'term', id: string, schoolName: string, date?: string) => {
        setRejectionData({ type, id, schoolName, date });
        setRejectionReason('');
        setIsRejectModalOpen(true);
    };

    const handleConfirmReject = (e: React.FormEvent) => {
        e.preventDefault();
        if (!rejectionData) return;
        
        const reason = rejectionReason.trim();
        if (!reason) {
            alert("กรุณาระบุเหตุผลหรือข้อแนะนำเพิ่มเติม");
            return;
        }

        if (rejectionData.type === 'daily' && rejectionData.date) {
            updateDailyMealReportStatus(rejectionData.id, 'rejected', rejectionData.schoolName, rejectionData.date, reason);
        } else if (rejectionData.type === 'term') {
            updateReportStatus(rejectionData.id, 'rejected', rejectionData.schoolName, reason);
        }

        setIsRejectModalOpen(false);
        setRejectionData(null);
        setRejectionReason('');
    };

    const handleViewReport = (report: SchoolReport) => {
        setModalContent({
            title: `รายละเอียดรายงาน: ${report.schoolName}`,
            schools: [report],
            columns: [
                { key: 'schoolName', label: 'โรงเรียน' },
                { key: 'term', label: 'เทอม/ปี', render: (r: SchoolReport) => `${r.term}/${r.academicYear}` },
                { key: 'operationStyle', label: 'รูปแบบ' },
                { key: 'totalStudents', label: 'นร.รวม', render: (r: SchoolReport) => r.totalStudents.toLocaleString() },
                { key: 'budgetStatus', label: 'สถานะงบ', render: (r: SchoolReport) => r.isBudgetComplete ? 'ครบถ้วน' : `ขาด (${(r.budgetRequested || 0) - (r.budgetReceived || 0)})` },
                { key: 'problems', label: 'ปัญหา', render: (r: SchoolReport) => <div className="max-w-xs truncate" title={r.problems}>{r.problems || '-'}</div> },
                { key: 'suggestions', label: 'ข้อเสนอแนะ', render: (r: SchoolReport) => <div className="max-w-xs truncate" title={r.suggestions}>{r.suggestions || '-'}</div> },
            ]
        });
    };

    const handleDownload = (type: 'daily' | 'term') => {
        let csvContent = '';
        let fileName = '';

        if (type === 'daily') {
             const headers = ['วันที่ของอาหาร', 'โรงเรียน', 'รายการอาหาร', 'ลิงก์รูปภาพ', 'วันที่รายงานข้อมูล', 'สถานะ', 'เหตุผลที่ปฏิเสธ'];
             csvContent = [
                headers.join(','),
                ...dailyMealReports.map(r => [
                    r.date,
                    `"${r.schoolName.replace(/"/g, '""')}"`,
                    `"${r.menu.replace(/"/g, '""')}"`,
                    `"${(r.imageUrls || []).join('; ')}"`,
                    new Date().toISOString(), 
                    r.status,
                    `"${(r.rejectionReason || '').replace(/"/g, '""')}"`
                ].join(','))
             ].join('\n');
             fileName = `daily-reports-${new Date().toISOString().split('T')[0]}.csv`;
        } else {
             const headers = ['รหัส', 'ชื่อโรงเรียน', 'นักเรียน (อนุบาล)', 'นักเรียน (ประถม)', 'นักเรียน (มัธยม)', 'นักเรียนรวม', 'อปท.', 'วันที่ได้รับงบ', 'สถานะงบ', 'งบที่ขอ', 'งบที่ได้รับ', 'วันที่ส่งรายงาน', 'สถานะ', 'ปัญหา/อุปสรรค', 'ข้อเสนอแนะ', 'เหตุผลที่ปฏิเสธ'];
             csvContent = [
                headers.join(','), 
                ...reports.map(r => [
                    r.id, 
                    `"${r.schoolName.replace(/"/g, '""')}"`, 
                    r.studentCount.kindergarten, 
                    r.studentCount.primary, 
                    r.studentCount.middle, 
                    r.totalStudents, 
                    `"${r.lao.replace(/"/g, '""')}"`, 
                    r.budgetReceivedDate, 
                    r.isBudgetComplete ? 'ครบถ้วน' : 'ไม่ครบถ้วน', 
                    r.budgetRequested ?? '', 
                    r.budgetReceived ?? '', 
                    new Date(r.submissionDate).toLocaleDateString('th-TH'),
                    r.status,
                    `"${(r.problems || '').replace(/"/g, '""')}"`,
                    `"${(r.suggestions || '').replace(/"/g, '""')}"`,
                    `"${(r.rejectionReason || '').replace(/"/g, '""')}"`
                ].join(','))
            ].join('\n');
            fileName = `term-reports-${new Date().toISOString().split('T')[0]}.csv`;
        }
        
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handlePrintPDF = (type: 'daily' | 'term') => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        let content = '';
        if (type === 'daily') {
            content = `
                <h1 class="text-2xl font-bold mb-4">รายงานอาหารกลางวันรายวัน</h1>
                <p class="mb-4">ข้อมูล ณ วันที่ ${new Date().toLocaleDateString('th-TH')}</p>
                <table class="w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                        <tr class="bg-gray-100">
                            <th class="border p-2">วันที่อาหาร</th>
                            <th class="border p-2">โรงเรียน</th>
                            <th class="border p-2">เมนู</th>
                            <th class="border p-2">รูปภาพ</th>
                            <th class="border p-2">วันที่รายงาน</th>
                            <th class="border p-2">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${dailyMealReports.map(r => `
                            <tr>
                                <td class="border p-2">${new Date(r.date).toLocaleDateString('th-TH')}</td>
                                <td class="border p-2">${r.schoolName}</td>
                                <td class="border p-2">${r.menu}</td>
                                <td class="border p-2">
                                    <div style="display: flex; gap: 5px; flex-wrap: wrap;">
                                    ${r.imageUrls && r.imageUrls.length > 0 
                                        ? r.imageUrls.map(url => `<img src="${url}" style="width: 60px; height: 60px; object-fit: cover; border: 1px solid #ddd;" />`).join('') 
                                        : '-'}
                                    </div>
                                </td>
                                <td class="border p-2">${new Date().toLocaleDateString('th-TH')}</td>
                                <td class="border p-2">${r.status} ${r.status === 'rejected' ? `<br/><span style="color:red; font-size:10px">(${r.rejectionReason})</span>` : ''}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        } else {
             content = `
                <h1 class="text-2xl font-bold mb-4">รายงานผลรายภาคเรียน</h1>
                <p class="mb-4">ข้อมูล ณ วันที่ ${new Date().toLocaleDateString('th-TH')}</p>
                <table class="w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                        <tr class="bg-gray-100">
                            <th class="border p-1">โรงเรียน</th>
                            <th class="border p-1">นักเรียนรวม</th>
                            <th class="border p-1">งบประมาณ</th>
                            <th class="border p-1">วันที่ส่ง</th>
                            <th class="border p-1">สถานะ</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${reports.map(r => `
                            <tr>
                                <td class="border p-1">${r.schoolName}</td>
                                <td class="border p-1 text-center">${r.totalStudents}</td>
                                <td class="border p-1 text-center">${r.isBudgetComplete ? 'ครบ' : 'ไม่ครบ'}</td>
                                <td class="border p-1">${new Date(r.submissionDate).toLocaleDateString('th-TH')}</td>
                                <td class="border p-1">${r.status}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }

        printWindow.document.write(`
            <html>
            <head>
                <title>Export PDF</title>
                <script src="https://cdn.tailwindcss.com"></script>
                <style>
                    @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@400;700&display=swap');
                    body { font-family: 'Sarabun', sans-serif; padding: 20px; }
                    img { display: block; }
                </style>
            </head>
            <body>
                ${content}
                <script>
                    window.onload = function() { window.print(); }
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    };
    
    // --- Data Processing (Aggregates are based on all schools) ---
    const dailyReportsForSelectedDate = useMemo(() =>
        dailyMealReports.filter(r => r.date === selectedDailyDate),
      [dailyMealReports, selectedDailyDate]
    );

    const reportedSchoolNamesForSelectedDate = useMemo(() =>
        new Set(dailyReportsForSelectedDate.map(r => r.schoolName)),
      [dailyReportsForSelectedDate]
    );

    const notReportedSchoolsForSelectedDate = useMemo(() =>
        SCHOOL_NAMES
            .filter(name => !reportedSchoolNamesForSelectedDate.has(name))
            .map(name => ({ schoolName: name })),
      [reportedSchoolNamesForSelectedDate]
    );

    const operationStyleGroups = useMemo(() => reports.reduce((acc, report) => {
        (acc[report.operationStyle] = acc[report.operationStyle] || []).push(report);
        return acc;
    }, {} as Record<string, SchoolReport[]>), [reports]);

    const operationStyleChartData = useMemo(() => {
        return [
            { name: 'จัดซื้อวัตถุดิบ', value: (operationStyleGroups['จัดซื้อวัตถุดิบ'] || []).length },
            { name: 'จ้างบุคคล', value: (operationStyleGroups['จ้างบุคคล'] || []).length },
            { name: 'จ้างเหมา', value: (operationStyleGroups['จ้างเหมา'] || []).length },
        ].filter(d => d.value > 0);
    }, [operationStyleGroups]);

    const COLORS = {
        'จัดซื้อวัตถุดิบ': '#06b6d4', // cyan-500
        'จ้างบุคคล': '#8b5cf6',       // violet-500
        'จ้างเหมา': '#ec4899',       // pink-500
    };

    const laoGroups = useMemo(() => reports.reduce((acc, report) => {
        (acc[report.lao] = acc[report.lao] || []).push(report);
        return acc;
    }, {} as Record<string, SchoolReport[]>), [reports]);

    const { budgetComplete, budgetIncomplete } = useMemo(() => ({
        budgetComplete: reports.filter(r => r.isBudgetComplete),
        budgetIncomplete: reports.filter(r => !r.isBudgetComplete),
    }), [reports]);

    const { reportedToLAO, notReportedToLAO } = useMemo(() => ({
        reportedToLAO: reports.filter(r => r.reportedToLAO),
        notReportedToLAO: reports.filter(r => !r.reportedToLAO),
    }), [reports]);

    const { refunded, notRefunded } = useMemo(() => {
        const surplusSchools = reports.filter(r => r.hasBudgetSurplus);
        return {
            refunded: surplusSchools.filter(r => r.surplusRefunded === true),
            notRefunded: surplusSchools.filter(r => r.surplusRefunded === false),
        };
    }, [reports]);
    
    // New logic for Term Reports: Filter by search term and sort by priority (Pending first)
    const filteredTermReports = useMemo(() => {
        return reports.filter(r =>
            r.schoolName.toLowerCase().includes(termSearchTerm.toLowerCase())
        ).sort((a, b) => {
             // Sort pending first
             if (a.status === 'pending' && b.status !== 'pending') return -1;
             if (a.status !== 'pending' && b.status === 'pending') return 1;
             // Then by date newest first
             return new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime();
        });
    }, [reports, termSearchTerm]);

    // --- Role-based filtering for detailed views ---
    const visibleDailyReports = useMemo(() => {
        if (userRole === 'teacher') {
            return dailyReportsForSelectedDate.filter(r => r.schoolName === currentUser.school);
        }
        return dailyReportsForSelectedDate;
    }, [dailyReportsForSelectedDate, currentUser, userRole]);

    const filterSchoolsForCurrentUser = <T extends { schoolName: string }>(schoolList: T[]): T[] => {
        if (userRole === 'teacher') {
            return schoolList.filter(s => s.schoolName === currentUser.school);
        }
        return schoolList;
    };
    
    const handlePieClick = (data: any) => {
        const style = data.name as OperationStyle;
        if (style && operationStyleGroups[style]) {
            setModalContent({
                title: `รูปแบบ: ${style}`,
                schools: filterSchoolsForCurrentUser(operationStyleGroups[style]),
                columns: studentCountColumns
            });
        }
    };

    const schoolListColumns = [{ key: 'schoolName', label: 'ชื่อโรงเรียน' }];
    const studentCountColumns = [
        { key: 'schoolName', label: 'ชื่อโรงเรียน' },
        { key: 'kindergarten', label: 'อนุบาล', render: (item: SchoolReport) => item.studentCount.kindergarten.toLocaleString() },
        { key: 'primary', label: 'ประถม', render: (item: SchoolReport) => item.studentCount.primary.toLocaleString() },
        { key: 'middle', label: 'ม.1-3', render: (item: SchoolReport) => item.studentCount.middle.toLocaleString() },
        { key: 'totalStudents', label: 'รวม', render: (item: SchoolReport) => item.totalStudents.toLocaleString() },
    ];
    
    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h1 className="text-3xl font-bold text-gray-800">Dashboard สรุปภาพรวม</h1>
            </div>

            {userRole === 'admin' && (
                <div className="bg-blue-50 p-4 rounded-xl border-l-4 border-blue-400 shadow-sm">
                    <div className="flex flex-col space-y-2">
                        <div className="flex">
                             <div className="flex-shrink-0">
                                <i className="fas fa-user-shield text-blue-600 text-xl mt-1"></i>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-blue-800">
                                    ในฐานะ<strong>เจ้าหน้าที่เขตพื้นที่การศึกษา</strong> ท่านสามารถตรวจสอบและจัดการรายงานทั้งหมดที่โรงเรียนส่งเข้ามาได้
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 ml-8">
                             <a href="https://docs.google.com/spreadsheets/d/14uqjTRkchlVLwCo_5kFL-XXiwUeooh_mn-9iQzIrgts/edit?gid=0#gid=0" target="_blank" rel="noopener noreferrer" className="inline-flex items-center px-3 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-full hover:bg-blue-200">
                                <i className="fas fa-database mr-1"></i> ฐานข้อมูลรายงานรายวัน (Google Sheets)
                            </a>
                            <a href="https://docs.google.com/spreadsheets/d/1dAzOUaUR1rX2T26_qD9SscpuBZQEXQZsDnlZ5Sa58VM/edit?gid=0#gid=0" target="_blank" rel="noopener noreferrer" className="inline-flex items-center px-3 py-1 text-xs font-medium text-indigo-700 bg-indigo-100 rounded-full hover:bg-indigo-200">
                                <i className="fas fa-database mr-1"></i> ฐานข้อมูลรายงานรายเทอม (Google Sheets)
                            </a>
                        </div>
                    </div>
                </div>
            )}

            {/* Section 1: Daily Reporting */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <div className="flex flex-wrap justify-between items-center mb-4 border-b pb-2 gap-4">
                    <h2 className="text-2xl font-bold text-gray-700">การรายงานรายวัน</h2>
                    <div className="flex flex-wrap gap-2 items-center">
                        {userRole === 'admin' && (
                            <>
                                <button onClick={() => handlePrintPDF('daily')} className="bg-gray-100 text-gray-700 py-1 px-3 rounded-md hover:bg-gray-200 text-sm">
                                    <i className="fas fa-print mr-1"></i> PDF
                                </button>
                                <button onClick={() => handleDownload('daily')} className="bg-green-100 text-green-700 py-1 px-3 rounded-md hover:bg-green-200 text-sm">
                                    <i className="fas fa-file-csv mr-1"></i> CSV
                                </button>
                            </>
                        )}
                         <label htmlFor="report-date" className="text-sm font-medium text-gray-600 ml-2">เลือกวันที่:</label>
                         <input
                            type="date"
                            id="report-date"
                            value={selectedDailyDate}
                            onChange={(e) => setSelectedDailyDate(e.target.value)}
                            className="p-2 border border-gray-300 rounded-lg text-sm focus:ring-amber-500 focus:border-amber-500"
                        />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <DashboardCard icon="fa-school" title="โรงเรียนทั้งหมด" value={`${SCHOOL_NAMES.length.toLocaleString()} แห่ง`} color="bg-blue-500" />
                    <StatCard 
                        title="รร. ที่รายงาน" 
                        value={`${dailyReportsForSelectedDate.length.toLocaleString()} แห่ง`} 
                        icon="fa-calendar-check" 
                        color="bg-green-500" 
                        onClick={() => setModalContent({ title: `โรงเรียนที่รายงานวันที่ ${new Date(selectedDailyDate).toLocaleDateString('th-TH')}`, schools: filterSchoolsForCurrentUser(dailyReportsForSelectedDate), columns: schoolListColumns })}
                    />
                    <StatCard 
                        title="รร. ที่ยังไม่รายงาน" 
                        value={`${notReportedSchoolsForSelectedDate.length.toLocaleString()} แห่ง`} 
                        icon="fa-calendar-times" 
                        color="bg-orange-500"
                        onClick={() => setModalContent({ title: `โรงเรียนที่ยังไม่รายงานวันที่ ${new Date(selectedDailyDate).toLocaleDateString('th-TH')}`, schools: filterSchoolsForCurrentUser(notReportedSchoolsForSelectedDate), columns: schoolListColumns })}
                    />
                </div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">รายการอาหารที่รายงานเข้ามา</h3>
                <div className="overflow-x-auto max-h-96">
                    {visibleDailyReports.length > 0 ? (
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-100 sticky top-0">
                                <tr>
                                    <th scope="col" className="px-6 py-3">โรงเรียน</th>
                                    <th scope="col" className="px-6 py-3">รายการอาหาร</th>
                                    <th scope="col" className="px-6 py-3">รูปภาพ</th>
                                    <th scope="col" className="px-6 py-3">สถานะ</th>
                                    {userRole === 'admin' && <th scope="col" className="px-6 py-3 text-center">การดำเนินการ</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {visibleDailyReports.map(report => (
                                    <tr key={report.id} className="bg-white border-b hover:bg-amber-50 transition-colors duration-200">
                                        <td className="px-6 py-4 font-medium text-gray-900 align-middle">{report.schoolName}</td>
                                        <td className="px-6 py-4 align-middle">{report.menu}</td>
                                        <td className="px-6 py-4 align-middle">
                                            {report.imageUrls && report.imageUrls.length > 0 ? (
                                                <div className="flex space-x-2">
                                                    {report.imageUrls.map((url, idx) => (
                                                        <button key={idx} onClick={() => openImageModal(url)} className="focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 rounded-md">
                                                           <img src={url} alt={`meal ${idx}`} className="w-16 h-16 object-cover rounded-md shadow-sm hover:shadow-lg transition-shadow cursor-pointer" />
                                                        </button>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 text-xs italic">ไม่มีรูปภาพ</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 align-middle">
                                            {getStatusBadge(report.status)}
                                        </td>
                                        {userRole === 'admin' && (
                                            <td className="px-6 py-4 flex items-center justify-center space-x-2">
                                                {report.status === 'submitted' && (
                                                    <>
                                                        <button 
                                                            onClick={() => updateDailyMealReportStatus(report.id, 'approved', report.schoolName, report.date)} 
                                                            className="px-3 py-1 text-xs font-medium text-white bg-green-500 rounded-md hover:bg-green-600 transition-colors"
                                                        >
                                                            อนุมัติ
                                                        </button>
                                                        <button 
                                                            onClick={() => openRejectModal('daily', report.id, report.schoolName, report.date)} 
                                                            className="px-3 py-1 text-xs font-medium text-white bg-orange-500 rounded-md hover:bg-orange-600 transition-colors"
                                                        >
                                                            แก้ไข
                                                        </button>
                                                    </>
                                                )}
                                                <button 
                                                    onClick={() => { if(window.confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบรายงานของ ${report.schoolName}?`)) { deleteDailyMealReport(report.id) } }} 
                                                    className="px-3 py-1 text-xs font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors"
                                                >
                                                    ลบ
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="text-center py-4 bg-gray-50 rounded-lg">
                            <p className="text-gray-500">ไม่พบข้อมูลการรายงานสำหรับวันที่เลือก</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Admin: Term Reports Management - Replaced Pending Reports with All Reports + Search */}
             {userRole === 'admin' && (
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-4 border-b pb-2 gap-4">
                        <h2 className="text-2xl font-bold text-gray-700">รายการรายงานผลรายภาคเรียน</h2>
                         <div className="relative w-full md:w-64">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                                <i className="fas fa-search"></i>
                            </span>
                            <input
                                type="text"
                                placeholder="ค้นหาชื่อโรงเรียน..."
                                value={termSearchTerm}
                                onChange={(e) => setTermSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                        </div>
                    </div>
                    
                    <div className="overflow-x-auto max-h-[500px]">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-100 sticky top-0 z-10">
                                <tr>
                                    <th scope="col" className="px-6 py-3">โรงเรียน</th>
                                    <th scope="col" className="px-6 py-3">เทอม/ปี</th>
                                    <th scope="col" className="px-6 py-3">วันที่ส่ง</th>
                                    <th scope="col" className="px-6 py-3">สถานะ</th>
                                    <th scope="col" className="px-6 py-3 text-center">การดำเนินการ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTermReports.length > 0 ? (
                                    filteredTermReports.map(report => (
                                        <tr key={report.id} className="bg-white border-b hover:bg-amber-50 transition-colors duration-200">
                                            <td className="px-6 py-4 font-medium text-gray-900 align-middle">{report.schoolName}</td>
                                            <td className="px-6 py-4 align-middle">{report.term}/{report.academicYear}</td>
                                            <td className="px-6 py-4 align-middle">{new Date(report.submissionDate).toLocaleDateString('th-TH')}</td>
                                            <td className="px-6 py-4 align-middle">
                                                {report.status === 'pending' && <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full">รอตรวจสอบ</span>}
                                                {report.status === 'approved' && <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">อนุมัติแล้ว</span>}
                                                {report.status === 'rejected' && <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">ส่งกลับแก้ไข</span>}
                                            </td>
                                            <td className="px-6 py-4 flex items-center justify-center space-x-2">
                                                <button 
                                                    onClick={() => handleViewReport(report)} 
                                                    className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors"
                                                    title="ดูรายละเอียด"
                                                >
                                                    <i className="fas fa-eye"></i>
                                                </button>
                                                {report.status === 'pending' ? (
                                                    <>
                                                        <button onClick={() => updateReportStatus(report.id, 'approved', report.schoolName)} className="px-3 py-1 text-xs font-medium text-white bg-green-500 rounded-md hover:bg-green-600 transition-colors">อนุมัติ</button>
                                                        <button onClick={() => openRejectModal('term', report.id, report.schoolName)} className="px-3 py-1 text-xs font-medium text-white bg-orange-500 rounded-md hover:bg-orange-600 transition-colors">แก้ไข</button>
                                                    </>
                                                ) : (
                                                    <span className="text-gray-400 text-xs">-</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="text-center py-4 text-gray-500">ไม่พบข้อมูล</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}


            {/* Section 2: Term Reporting Charts */}
            <div className="space-y-6">
                <div className="flex justify-between items-center border-b pb-2">
                    <h2 className="text-2xl font-bold text-gray-700">สรุปข้อมูลรายภาคเรียน</h2>
                    {userRole === 'admin' && (
                        <div className="flex gap-2">
                             <button onClick={() => handlePrintPDF('term')} className="bg-gray-100 text-gray-700 py-1 px-3 rounded-md hover:bg-gray-200 text-sm">
                                    <i className="fas fa-print mr-1"></i> PDF
                                </button>
                            <button onClick={() => handleDownload('term')} className="bg-green-100 text-green-700 py-1 px-3 rounded-md hover:bg-green-200 text-sm">
                                <i className="fas fa-file-csv mr-1"></i> CSV
                            </button>
                        </div>
                    )}
                </div>
                
                {/* 2.1 Operation Style */}
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">รูปแบบการดำเนินงาน</h3>
                    <div className="w-full h-80">
                         <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={operationStyleChartData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                    onClick={handlePieClick}
                                    className="cursor-pointer"
                                >
                                    {operationStyleChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `${(value as number).toLocaleString()} แห่ง`} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* 2.2 LAO */}
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">อปท. ที่จัดสรรเงิน</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {Object.entries(laoGroups).map(([lao, schools]) => {
                            const typedSchools = schools as SchoolReport[];
                            return (
                                <StatCard key={lao} title={lao} value={`${typedSchools.length} แห่ง`} icon="fa-landmark" color="bg-amber-500" onClick={() => setModalContent({ title: `อปท.: ${lao}`, schools: filterSchoolsForCurrentUser(typedSchools), columns: schoolListColumns })} />
                            );
                        })}
                    </div>
                </div>

                 {/* 2.3 Budget Completeness */}
                 <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">การได้รับงบประมาณ</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <StatCard title="ได้รับครบถ้วน" value={`${budgetComplete.length} แห่ง`} icon="fa-check-circle" color="bg-green-500" onClick={() => setModalContent({ title: 'โรงเรียนที่ได้รับงบประมาณครบถ้วน', schools: filterSchoolsForCurrentUser(budgetComplete), columns: schoolListColumns })} />
                        <StatCard title="ไม่ครบถ้วน" value={`${budgetIncomplete.length} แห่ง`} icon="fa-times-circle" color="bg-red-500" onClick={() => setModalContent({ title: 'โรงเรียนที่ได้รับงบประมาณไม่ครบถ้วน', schools: filterSchoolsForCurrentUser(budgetIncomplete), columns: schoolListColumns })} />
                    </div>
                </div>

                {/* 2.4 LAO Reporting */}
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">การรายงานผลให้ อปท.</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <StatCard title="รายงานแล้ว" value={`${reportedToLAO.length} แห่ง`} icon="fa-file-signature" color="bg-blue-500" onClick={() => setModalContent({ title: 'โรงเรียนที่รายงานผลให้ อปท. แล้ว', schools: filterSchoolsForCurrentUser(reportedToLAO), columns: schoolListColumns })} />
                        <StatCard title="ยังไม่รายงาน" value={`${notReportedToLAO.length} แห่ง`} icon="fa-file-excel" color="bg-orange-500" onClick={() => setModalContent({ title: 'โรงเรียนที่ยังไม่รายงานผลให้ อปท.', schools: filterSchoolsForCurrentUser(notReportedToLAO), columns: schoolListColumns })} />
                    </div>
                </div>

                {/* 2.5 Surplus Refund */}
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">การคืนเงินเหลือ (เฉพาะโรงเรียนที่มีเงินเหลือ)</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <StatCard title="คืนเงินแล้ว" value={`${refunded.length} แห่ง`} icon="fa-hand-holding-usd" color="bg-teal-500" onClick={() => setModalContent({ title: 'โรงเรียนที่คืนเงินเหลือให้ อปท. แล้ว', schools: filterSchoolsForCurrentUser(refunded), columns: schoolListColumns })} />
                        <StatCard title="ยังไม่คืนเงิน" value={`${notRefunded.length} แห่ง`} icon="fa-hourglass-half" color="bg-yellow-500" onClick={() => setModalContent({ title: 'โรงเรียนที่ยังไม่ได้คืนเงินเหลือให้ อปท.', schools: filterSchoolsForCurrentUser(notRefunded), columns: schoolListColumns })} />
                    </div>
                </div>
            </div>
            
            {modalContent && <DetailModal content={modalContent} onClose={() => setModalContent(null)} />}
            
            {isImageModalOpen && selectedImageUrl && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={closeImageModal}>
                    <div className="relative max-w-3xl max-h-[80vh]" onClick={(e) => e.stopPropagation()}>
                        <img src={selectedImageUrl} alt="Enlarged meal" className="w-full h-full object-contain rounded-lg" />
                        <button onClick={closeImageModal} className="absolute -top-4 -right-4 bg-white text-gray-800 rounded-full w-10 h-10 flex items-center justify-center text-xl shadow-lg hover:bg-gray-200 transition-colors">&times;</button>
                    </div>
                </div>
            )}

             {/* Rejection Reason Modal */}
             {isRejectModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md transform transition-all scale-100 opacity-100">
                        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                            <i className="fas fa-comment-medical text-orange-500 mr-2"></i>
                            ระบุเหตุผลที่ต้องการให้แก้ไข
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                            ข้อความนี้จะถูกส่งแจ้งเตือนไปยัง <strong>โรงเรียน {rejectionData?.schoolName}</strong> เพื่อให้ดำเนินการแก้ไขข้อมูล
                        </p>
                        <form onSubmit={handleConfirmReject}>
                            <textarea
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none mb-4 text-gray-700"
                                rows={5}
                                placeholder="ตัวอย่าง: รูปภาพไม่ชัดเจน, กรุณาระบุรายการอาหารให้ละเอียดกว่านี้, ข้อมูลจำนวนนักเรียนไม่ตรงกับความเป็นจริง..."
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                required
                                autoFocus
                            ></textarea>
                            <div className="flex justify-end space-x-3">
                                <button 
                                    type="button"
                                    onClick={() => setIsRejectModalOpen(false)}
                                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                                >
                                    ยกเลิก
                                </button>
                                <button 
                                    type="submit"
                                    className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-bold shadow-md flex items-center"
                                >
                                    <i className="fas fa-paper-plane mr-2"></i> ยืนยันส่งกลับ
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPage;
