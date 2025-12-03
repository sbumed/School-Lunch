

import React, { useState, useMemo } from 'react';
import { SchoolReport, OperationStyle, User } from '../types';
import { SCHOOL_NAMES, LAO_NAMES } from '../constants';

interface ReportPageProps {
  addReport: (report: Omit<SchoolReport, 'id' | 'submissionDate' | 'totalStudents' | 'status'>) => void;
  reports: SchoolReport[];
  currentUser: User | null;
}

const ReportPage: React.FC<ReportPageProps> = ({ addReport, reports, currentUser }) => {
    const [schoolName, setSchoolName] = useState(currentUser?.school || '');
    const [term, setTerm] = useState<1 | 2>(1);
    const [academicYear, setAcademicYear] = useState(new Date().getFullYear() + 543);
    const [operationStyle, setOperationStyle] = useState<OperationStyle | ''>('');
    const [kindergarten, setKindergarten] = useState(0);
    const [primary, setPrimary] = useState(0);
    const [middle, setMiddle] = useState(0);
    const [lao, setLao] = useState('');
    const [budgetDate, setBudgetDate] = useState('');
    const [isComplete, setIsComplete] = useState<boolean | null>(null);
    const [requested, setRequested] = useState<number | undefined>();
    const [received, setReceived] = useState<number | undefined>();
    const [reportedToLAO, setReportedToLAO] = useState<boolean | null>(null);
    const [hasBudgetSurplus, setHasBudgetSurplus] = useState<boolean | null>(null);
    const [surplusRefunded, setSurplusRefunded] = useState<boolean | null>(null);
    const [problems, setProblems] = useState('');
    const [suggestions, setSuggestions] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const schoolReportsHistory = useMemo(() => {
        if (!currentUser || currentUser.role !== 'teacher') return [];
        return reports
            .filter(r => r.schoolName === currentUser.school)
            .sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime());
    }, [reports, currentUser]);

    const handlePrintPdf = (report: SchoolReport) => {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`
                <html>
                <head>
                    <title>รายงานผลการดำเนินงาน - ${report.schoolName}</title>
                    <script src="https://cdn.tailwindcss.com"><\/script>
                    <style>
                        @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@400;700&display=swap');
                        body { font-family: 'Sarabun', sans-serif; }
                        @page { size: A4; margin: 20mm; }
                        h1, h2 { font-weight: 700; }
                    </style>
                </head>
                <body class="p-8">
                    <div class="text-center mb-8">
                        <h1 class="text-2xl">รายงานผลการดำเนินงานโครงการอาหารกลางวัน</h1>
                        <h2 class="text-xl">โรงเรียน ${report.schoolName}</h2>
                        <p>ภาคเรียนที่ ${report.term} ปีการศึกษา ${report.academicYear}</p>
                    </div>
                    
                    <div class="space-y-6">
                        <div>
                            <h3 class="font-bold text-lg border-b pb-1 mb-2">ข้อมูลทั่วไป</h3>
                            <p><strong>รูปแบบการดำเนินงาน:</strong> ${report.operationStyle}</p>
                            <p><strong>วันที่ส่งรายงาน:</strong> ${new Date(report.submissionDate).toLocaleDateString('th-TH')}</p>
                        </div>
                        
                        <div>
                            <h3 class="font-bold text-lg border-b pb-1 mb-2">จำนวนนักเรียน</h3>
                            <p><strong>อนุบาล:</strong> ${report.studentCount.kindergarten.toLocaleString()} คน</p>
                            <p><strong>ประถมศึกษา:</strong> ${report.studentCount.primary.toLocaleString()} คน</p>
                            <p><strong>มัธยมศึกษา (ม.1-3):</strong> ${report.studentCount.middle.toLocaleString()} คน</p>
                            <p><strong>รวมทั้งสิ้น:</strong> ${report.totalStudents.toLocaleString()} คน</p>
                        </div>

                        <div>
                            <h3 class="font-bold text-lg border-b pb-1 mb-2">ข้อมูลการเงินและงบประมาณ</h3>
                            <p><strong>อปท. ที่รับผิดชอบ:</strong> ${report.lao}</p>
                            <p><strong>วันที่ได้รับงบประมาณ:</strong> ${new Date(report.budgetReceivedDate).toLocaleDateString('th-TH')}</p>
                            <p><strong>ได้รับงบประมาณครบถ้วน:</strong> ${report.isBudgetComplete ? 'ใช่' : 'ไม่ใช่'}</p>
                            ${!report.isBudgetComplete ? `
                                <p><strong>งบที่ขอ:</strong> ${report.budgetRequested?.toLocaleString() || '-'} บาท</p>
                                <p><strong>งบที่ได้รับ:</strong> ${report.budgetReceived?.toLocaleString() || '-'} บาท</p>
                            ` : ''}
                        </div>

                        <div>
                            <h3 class="font-bold text-lg border-b pb-1 mb-2">การรายงานและสรุปผล</h3>
                            <p><strong>รายงานผลให้ อปท. แล้ว:</strong> ${report.reportedToLAO ? 'ใช่' : 'ไม่ใช่'}</p>
                            <p><strong>มีเงินเหลือ:</strong> ${report.hasBudgetSurplus ? 'ใช่' : 'ไม่ใช่'}</p>
                             ${report.hasBudgetSurplus ? `
                                <p><strong>คืนเงินเหลือแล้ว:</strong> ${report.surplusRefunded ? 'ใช่' : 'ไม่ใช่'}</p>
                            ` : ''}
                        </div>

                        ${(report.problems || report.suggestions) ? `
                        <div>
                            <h3 class="font-bold text-lg border-b pb-1 mb-2">ปัญหาและข้อเสนอแนะ</h3>
                            ${report.problems ? `<p><strong>ปัญหา/อุปสรรค:</strong> ${report.problems.replace(/\n/g, '<br>')}</p>` : ''}
                            ${report.suggestions ? `<p><strong>ข้อเสนอแนะ:</strong> ${report.suggestions.replace(/\n/g, '<br>')}</p>` : ''}
                        </div>
                        ` : ''}
                    </div>
                </body>
                </html>
            `);
            printWindow.document.close();
            printWindow.onload = () => {
                printWindow.focus();
                printWindow.print();
            };
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(isComplete === null || !schoolName || !lao || !budgetDate || !operationStyle || reportedToLAO === null || hasBudgetSurplus === null) {
            alert("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }
        
        const finalSurplusRefunded = hasBudgetSurplus ? surplusRefunded : null;
        if (hasBudgetSurplus && surplusRefunded === null) {
            alert("กรุณาระบุว่าได้คืนเงินเหลือแล้วหรือไม่");
            return;
        }

        const reportData = {
            schoolName,
            term,
            academicYear: academicYear.toString(),
            operationStyle,
            studentCount: { kindergarten, primary, middle },
            lao,
            budgetReceivedDate: budgetDate,
            isBudgetComplete: isComplete,
            budgetRequested: requested,
            budgetReceived: received,
            reportedToLAO: reportedToLAO,
            hasBudgetSurplus: hasBudgetSurplus,
            surplusRefunded: finalSurplusRefunded,
            problems,
            suggestions,
        };
        addReport(reportData);
        setSubmitted(true);
        // Reset form
        // setSchoolName(''); // Keep school name for teacher
        setTerm(1);
        setAcademicYear(new Date().getFullYear() + 543);
        setOperationStyle('');
        setKindergarten(0);
        setPrimary(0);
        setMiddle(0);
        setLao('');
        setBudgetDate('');
        setIsComplete(null);
        setRequested(undefined);
        setReceived(undefined);
        setReportedToLAO(null);
        setHasBudgetSurplus(null);
        setSurplusRefunded(null);
        setProblems('');
        setSuggestions('');


        // Clear radio button selections visually
        const radioGroups = ['isComplete', 'reportedToLAO', 'hasBudgetSurplus', 'surplusRefunded'];
        radioGroups.forEach(group => {
            document.getElementsByName(group).forEach(radio => {
                (radio as HTMLInputElement).checked = false;
            });
        });

        setTimeout(() => setSubmitted(false), 5000);
    };

    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">ระบบรายงานผลการดำเนินงาน</h1>
                {submitted && (
                    <div className="bg-amber-100 border-l-4 border-amber-500 text-amber-700 p-4 mb-6" role="alert">
                        <p className="font-bold">ส่งรายงานสำเร็จ!</p>
                        <p>ข้อมูลของท่านถูกบันทึกเข้าระบบเรียบร้อยแล้ว และกำลังรอการตรวจสอบจากเจ้าหน้าที่</p>
                    </div>
                )}
                <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-lg space-y-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-700 border-b pb-2 mb-4">ส่วนที่ 1: ข้อมูลทั่วไป</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                             <div>
                                <label htmlFor="academicYear" className="block text-sm font-medium text-gray-700">ปีการศึกษา</label>
                                <input type="number" id="academicYear" value={academicYear} onChange={e => setAcademicYear(Number(e.target.value))} required className="mt-1 block w-full p-2 border rounded-md"/>
                            </div>
                            <div>
                                <label htmlFor="term" className="block text-sm font-medium text-gray-700">ภาคเรียน</label>
                                <select id="term" value={term} onChange={e => setTerm(Number(e.target.value) as 1 | 2)} required className="mt-1 block w-full p-2 border rounded-md">
                                    <option value={1}>ภาคเรียนที่ 1</option>
                                    <option value={2}>ภาคเรียนที่ 2</option>
                                </select>
                            </div>
                        </div>
                        <div className="mb-4">
                             <label htmlFor="schoolName" className="block text-sm font-medium text-gray-700">ชื่อโรงเรียน</label>
                            <select id="schoolName" value={schoolName} onChange={e => setSchoolName(e.target.value)} required disabled={currentUser?.role === 'teacher'} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-amber-500 focus:border-amber-500 sm:text-sm rounded-md bg-gray-100 disabled:cursor-not-allowed">
                                <option value="">-- กรุณาเลือก --</option>
                                {SCHOOL_NAMES.map(name => <option key={name} value={name}>{name}</option>)}
                            </select>
                        </div>
                         <div>
                            <label htmlFor="operationStyle" className="block text-sm font-medium text-gray-700">รูปแบบการดำเนินงาน</label>
                            <select id="operationStyle" value={operationStyle} onChange={e => setOperationStyle(e.target.value as OperationStyle)} required className="mt-1 block w-full p-2 border rounded-md">
                                <option value="">-- กรุณาเลือก --</option>
                                <option value="จัดซื้อวัตถุดิบ">จัดซื้อวัตถุดิบ</option>
                                <option value="จ้างบุคคล">จ้างบุคคล</option>
                                <option value="จ้างเหมา">จ้างเหมา (ปรุงสำเร็จ)</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <h2 className="text-xl font-bold text-gray-700 border-b pb-2 mb-4">ส่วนที่ 2: จำนวนนักเรียน</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label htmlFor="kindergarten" className="block text-sm font-medium text-gray-700">ชั้นอนุบาล</label>
                                <input type="number" id="kindergarten" value={kindergarten} onChange={e => setKindergarten(Number(e.target.value))} className="mt-1 block w-full p-2 border rounded-md" min="0"/>
                            </div>
                            <div>
                                <label htmlFor="primary" className="block text-sm font-medium text-gray-700">ชั้นประถมศึกษา</label>
                                <input type="number" id="primary" value={primary} onChange={e => setPrimary(Number(e.target.value))} className="mt-1 block w-full p-2 border rounded-md" min="0" />
                            </div>
                             <div>
                                <label htmlFor="middle" className="block text-sm font-medium text-gray-700">ชั้น ม.1-3 (ถ้ามี)</label>
                                <input type="number" id="middle" value={middle} onChange={e => setMiddle(Number(e.target.value))} className="mt-1 block w-full p-2 border rounded-md" min="0" />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h2 className="text-xl font-bold text-gray-700 border-b pb-2 mb-4">ส่วนที่ 3: ข้อมูลการเงินและงบประมาณ</h2>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="lao" className="block text-sm font-medium text-gray-700">อปท. ที่รับผิดชอบ</label>
                                 <select id="lao" value={lao} onChange={e => setLao(e.target.value)} required className="mt-1 block w-full p-2 border rounded-md">
                                    <option value="">-- กรุณาเลือก --</option>
                                    {LAO_NAMES.map(name => <option key={name} value={name}>{name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="budgetDate" className="block text-sm font-medium text-gray-700">วันที่ได้รับงบประมาณ</label>
                                <input type="date" id="budgetDate" value={budgetDate} onChange={e => setBudgetDate(e.target.value)} required className="mt-1 block w-full p-2 border rounded-md"/>
                            </div>
                             <div>
                                <p className="text-sm font-medium text-gray-700">ได้รับงบประมาณครบถ้วนหรือไม่?</p>
                                <div className="mt-2 flex space-x-4">
                                    <label className="flex items-center"><input type="radio" name="isComplete" onChange={() => setIsComplete(true)} required className="form-radio" /> <span className="ml-2">ครบถ้วน</span></label>
                                    <label className="flex items-center"><input type="radio" name="isComplete" onChange={() => setIsComplete(false)} required className="form-radio" /> <span className="ml-2">ไม่ครบถ้วน</span></label>
                                </div>
                            </div>
                             {isComplete === false && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
                                    <div>
                                        <label htmlFor="requested" className="block text-sm font-medium text-gray-700">จำนวนเงินที่ขอรับจัดสรร (บาท)</label>
                                        <input type="number" id="requested" value={requested || ''} onChange={e => setRequested(Number(e.target.value))} className="mt-1 block w-full p-2 border rounded-md" min="0"/>
                                    </div>
                                    <div>
                                        <label htmlFor="received" className="block text-sm font-medium text-gray-700">จำนวนเงินที่ได้รับจัดสรร (บาท)</label>
                                        <input type="number" id="received" value={received || ''} onChange={e => setReceived(Number(e.target.value))} className="mt-1 block w-full p-2 border rounded-md" min="0"/>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-700 border-b pb-2 mb-4">ส่วนที่ 4: การรายงานและสรุปผล</h2>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-gray-700">ได้รายงานผลการดำเนินงานให้ อปท. ทราบแล้วหรือไม่?</p>
                                <div className="mt-2 flex space-x-4">
                                    <label className="flex items-center"><input type="radio" name="reportedToLAO" onChange={() => setReportedToLAO(true)} required className="form-radio" /> <span className="ml-2">รายงานแล้ว</span></label>
                                    <label className="flex items-center"><input type="radio" name="reportedToLAO" onChange={() => setReportedToLAO(false)} required className="form-radio" /> <span className="ml-2">ยังไม่รายงาน</span></label>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-700">มีเงินเหลือจากการดำเนินงานหรือไม่?</p>
                                <div className="mt-2 flex space-x-4">
                                    <label className="flex items-center"><input type="radio" name="hasBudgetSurplus" onChange={() => setHasBudgetSurplus(true)} required className="form-radio" /> <span className="ml-2">มี</span></label>
                                    <label className="flex items-center"><input type="radio" name="hasBudgetSurplus" onChange={() => setHasBudgetSurplus(false)} required className="form-radio" /> <span className="ml-2">ไม่มี</span></label>
                                </div>
                            </div>
                            {hasBudgetSurplus === true && (
                                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                                    <p className="text-sm font-medium text-gray-700">ได้ดำเนินการคืนเงินเหลือให้ อปท. แล้วหรือไม่?</p>
                                    <div className="mt-2 flex space-x-4">
                                        <label className="flex items-center"><input type="radio" name="surplusRefunded" onChange={() => setSurplusRefunded(true)} required className="form-radio" /> <span className="ml-2">คืนแล้ว</span></label>
                                        <label className="flex items-center"><input type="radio" name="surplusRefunded" onChange={() => setSurplusRefunded(false)} required className="form-radio" /> <span className="ml-2">ยังไม่คืน</span></label>
                                    </div>
                                </div>
                            )}
                            <div className="pt-4">
                                <label htmlFor="problems" className="block text-sm font-medium text-gray-700">ปัญหา/อุปสรรค</label>
                                <textarea
                                    id="problems"
                                    value={problems}
                                    onChange={e => setProblems(e.target.value)}
                                    rows={4}
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    placeholder="อธิบายปัญหาและอุปสรรคที่พบในการดำเนินงาน..."
                                ></textarea>
                            </div>
                             <div>
                                <label htmlFor="suggestions" className="block text-sm font-medium text-gray-700">ข้อเสนอแนะ</label>
                                <textarea
                                    id="suggestions"
                                    value={suggestions}
                                    onChange={e => setSuggestions(e.target.value)}
                                    rows={4}
                                    className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    placeholder="ข้อเสนอแนะเพื่อการพัฒนาโครงการในอนาคต..."
                                ></textarea>
                            </div>
                        </div>
                    </div>
                    <div className="pt-4">
                        <button type="submit" className="w-full bg-amber-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-amber-700 transition-colors flex items-center justify-center space-x-2">
                            <i className="fas fa-paper-plane"></i>
                            <span>ส่งรายงาน</span>
                        </button>
                    </div>
                </form>
            </div>

            <div className="lg:col-span-1">
                <div className="bg-amber-50 p-6 rounded-xl border-l-4 border-amber-400">
                    <div className="flex items-center mb-4">
                        <i className="fas fa-info-circle text-2xl text-amber-600 mr-3"></i>
                        <h3 className="text-xl font-bold text-amber-800">คำแนะนำ</h3>
                    </div>
                    <div className="space-y-4 text-sm text-gray-700">
                        <p>
                            <strong>การกรอกข้อมูล:</strong> โปรดตรวจสอบความถูกต้องของข้อมูลก่อนกดยืนยันการส่ง
                        </p>
                        <p>
                            <strong>จำนวนนักเรียน:</strong> กรอกข้อมูลตามจำนวนนักเรียนล่าสุดที่มีสิทธิ์ได้รับอาหารกลางวัน
                        </p>
                        <p>
                            <strong>ข้อมูลการเงิน:</strong> หากได้รับงบไม่ครบถ้วน โปรดระบุจำนวนเงินที่ขอและได้รับจริงเพื่อประโยชน์ในการติดตาม
                        </p>
                        <p>
                            <strong>การส่งรายงาน:</strong> เมื่อส่งรายงานแล้ว ข้อมูลจะถูกนำไปประมวลผลในหน้า Dashboard ทันที
                        </p>
                    </div>
                </div>
            </div>
        </div>

        {currentUser?.role === 'teacher' && schoolReportsHistory.length > 0 && (
            <div className="bg-white p-8 rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold text-gray-700 mb-4 border-b pb-2">ประวัติการรายงานผล</h2>
                <div className="overflow-x-auto max-h-96">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-100 sticky top-0">
                            <tr>
                                <th scope="col" className="px-6 py-3">ปีการศึกษา</th>
                                <th scope="col" className="px-6 py-3">ภาคเรียน</th>
                                <th scope="col" className="px-6 py-3">วันที่ส่ง</th>
                                <th scope="col" className="px-6 py-3">สถานะ</th>
                                <th scope="col" className="px-6 py-3 text-center">การดำเนินการ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {schoolReportsHistory.map(report => (
                                <tr key={report.id} className="bg-white border-b hover:bg-amber-50 transition-colors duration-200">
                                    <td className="px-6 py-4 align-middle">{report.academicYear}</td>
                                    <td className="px-6 py-4 align-middle">{report.term}</td>
                                    <td className="px-6 py-4 align-middle">{new Date(report.submissionDate).toLocaleDateString('th-TH')}</td>
                                    <td className="px-6 py-4 align-middle">
                                        {report.status === 'rejected' ? (
                                            <div>
                                                <span className="text-red-600 font-semibold">ต้องแก้ไข</span>
                                                {report.rejectionReason && <p className="text-xs text-red-500 mt-1">เหตุผล: {report.rejectionReason}</p>}
                                            </div>
                                        ) : (
                                            report.status
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-center align-middle">
                                        <button 
                                            onClick={() => handlePrintPdf(report)}
                                            className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                                        >
                                            <i className="fas fa-file-pdf mr-1"></i> Export PDF
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}
      </div>
    );
};

export default ReportPage;