

import React, { useState, useMemo } from 'react';
import { DailyMealReport } from '../types';

interface DailyReportPageProps {
  schoolName: string;
  reports: DailyMealReport[];
  upsertDailyMealReport: (report: Omit<DailyMealReport, 'status' | 'id'> & { id?: string }) => void;
}

// Helper to convert file to base64
const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
});

const DailyReportPage: React.FC<DailyReportPageProps> = ({ schoolName, reports, upsertDailyMealReport }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [menu, setMenu] = useState('');
    const [images, setImages] = useState<string[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [editingReportId, setEditingReportId] = useState<string | null>(null);

    const reportStatusByDate = useMemo(() => {
        return new Map(reports.map(r => [new Date(r.date).toDateString(), r]));
    }, [reports]);
    
    const sortedReports = useMemo(() => {
      return [...reports].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [reports]);

    const openReportModal = (date: Date) => {
        const existingReport = reports.find(r => new Date(r.date).toDateString() === date.toDateString());
        setSelectedDate(date);
        setEditingReportId(existingReport?.id || null);
        setMenu(existingReport?.menu || '');
        setImages(existingReport?.imageUrls || []);
        setIsModalOpen(true);
    };

    const handleEditReport = (report: DailyMealReport) => {
        const reportDate = new Date(report.date);
        // The date from ISO string might have timezone issues, create a new Date to normalize it
        const normalizedDate = new Date(reportDate.getUTCFullYear(), reportDate.getUTCMonth(), reportDate.getUTCDate());
        openReportModal(normalizedDate);
    };


    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setIsUploading(true);
            const files = Array.from(e.target.files).slice(0, 3 - images.length);
            try {
                const base64Images = await Promise.all(files.map(toBase64));
                setImages(prev => [...prev, ...base64Images]);
            } catch (error) {
                console.error("Error converting file to base64", error);
                alert("เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ");
            } finally {
                setIsUploading(false);
            }
        }
    };

    const handleSubmit = () => {
        if (selectedDate && menu) {
            // FIX: Changed the type annotation for reportData to correctly reflect that `id` is optional at creation.
            const reportData: Omit<DailyMealReport, 'status' | 'id'> & { id?: string } = {
                schoolName,
                date: selectedDate.toISOString().split('T')[0], // YYYY-MM-DD format
                menu,
                imageUrls: images
            };
            if(editingReportId) {
                reportData.id = editingReportId;
            }

            upsertDailyMealReport(reportData);
            closeModal();
        } else {
            alert('กรุณากรอกรายการอาหาร');
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedDate(null);
        setMenu('');
        setImages([]);
        setEditingReportId(null);
    };
    
    const getStatusBadge = (status: DailyMealReport['status']) => {
      switch (status) {
        case 'submitted': return <span className="bg-yellow-100 text-yellow-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">รอตรวจสอบ</span>;
        case 'approved': return <span className="bg-green-100 text-green-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">อนุมัติแล้ว</span>;
        case 'rejected': return <span className="bg-red-100 text-red-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">ต้องแก้ไข</span>;
        default: return null;
      }
    };

    const renderCalendar = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const days = [];

        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className="p-2 border rounded-md"></div>);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const isToday = date.toDateString() === new Date().toDateString();
            const report = reportStatusByDate.get(date.toDateString());
            const status = report?.status;

            days.push(
                <div key={day} onClick={() => openReportModal(date)} className={`p-2 border rounded-md text-center cursor-pointer transition-colors relative group ${isToday ? 'bg-amber-200' : 'bg-white'} hover:bg-amber-100`}>
                    <span className={`font-bold ${isToday ? 'text-amber-700' : 'text-gray-800'}`}>{day}</span>
                    {status === 'approved' && <span className="text-green-500 block text-xs mt-1"><i className="fas fa-check-circle mr-1"></i>อนุมัติแล้ว</span>}
                    {status === 'submitted' && <span className="text-yellow-500 block text-xs mt-1"><i className="fas fa-clock mr-1"></i>รอตรวจสอบ</span>}
                    {status === 'rejected' && (
                        <div className="group">
                            <span className="text-red-500 block text-xs mt-1"><i className="fas fa-exclamation-circle mr-1"></i>ต้องแก้ไข</span>
                            {report?.rejectionReason && (
                                <div className="absolute z-10 p-2 bg-red-100 text-red-800 text-xs rounded shadow-lg -bottom-10 left-0 w-full hidden group-hover:block">
                                    {report.rejectionReason}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            );
        }
        return days;
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">รายงานอาหารกลางวันรายวัน</h1>
            
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <div className="flex justify-between items-center mb-4">
                    <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">&lt;</button>
                    <h2 className="text-xl font-bold">{currentDate.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })}</h2>
                    <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">&gt;</button>
                </div>
                <div className="grid grid-cols-7 gap-2">
                    {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(day => <div key={day} className="font-bold text-center text-gray-500">{day}</div>)}
                    {renderCalendar()}
                </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold text-gray-700 mb-4 border-b pb-2">ประวัติการรายงาน</h2>
                <div className="overflow-x-auto max-h-96">
                    {sortedReports.length > 0 ? (
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-100 sticky top-0">
                                <tr>
                                    <th scope="col" className="px-6 py-3">วันที่</th>
                                    <th scope="col" className="px-6 py-3">รายการอาหาร</th>
                                    <th scope="col" className="px-6 py-3">รูปภาพ</th>
                                    <th scope="col" className="px-6 py-3">สถานะ</th>
                                    <th scope="col" className="px-6 py-3 text-center">การดำเนินการ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedReports.map(report => (
                                    <tr key={report.id} className="bg-white border-b hover:bg-amber-50 transition-colors duration-200">
                                        <td className="px-6 py-4 font-medium text-gray-900 align-middle">{new Date(report.date).toLocaleDateString('th-TH')}</td>
                                        <td className="px-6 py-4 align-middle">{report.menu}</td>
                                        <td className="px-6 py-4 align-middle">
                                            <div className="flex space-x-1">
                                                {report.imageUrls && report.imageUrls.map((url, idx) => (
                                                    <a href={url} key={idx} target="_blank" rel="noopener noreferrer">
                                                        <img src={url} alt={`meal ${idx}`} className="w-12 h-12 object-cover rounded-md shadow-sm hover:shadow-lg transition-shadow" />
                                                    </a>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 align-middle">
                                             {report.status === 'rejected' ? (
                                                <div>
                                                    {getStatusBadge(report.status)}
                                                    {report.rejectionReason && <div className="text-xs text-red-500 mt-1">เหตุผล: {report.rejectionReason}</div>}
                                                </div>
                                            ) : getStatusBadge(report.status)}
                                        </td>
                                        <td className="px-6 py-4 text-center align-middle">
                                            <button 
                                                onClick={() => handleEditReport(report)}
                                                className="px-3 py-1 text-xs font-medium text-white bg-blue-500 rounded-md hover:bg-blue-600"
                                            >
                                                แก้ไข
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                         <div className="text-center py-4 bg-gray-50 rounded-lg">
                            <p className="text-gray-500">ยังไม่มีประวัติการรายงาน</p>
                        </div>
                    )}
                </div>
            </div>

            {isModalOpen && selectedDate && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg">
                        <h3 className="text-2xl font-bold mb-4">บันทึกรายการอาหาร: {selectedDate.toLocaleDateString('th-TH')}</h3>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="menu" className="block text-sm font-medium text-gray-700">รายการอาหาร</label>
                                <textarea id="menu" value={menu} onChange={e => setMenu(e.target.value)} rows={3} className="mt-1 block w-full p-2 border rounded-md" placeholder="เช่น ข้าวสวย, ต้มจืด, ผัดผัก..."></textarea>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">อัปโหลดรูปภาพ (สูงสุด 3 รูป)</label>
                                <div className="mt-2 grid grid-cols-3 gap-4">
                                    {images.map((img, index) => (
                                        <div key={index} className="relative">
                                            <img src={img} alt={`preview ${index}`} className="w-full h-24 object-cover rounded-md" />
                                            <button onClick={() => setImages(images.filter((_, i) => i !== index))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs">&times;</button>
                                        </div>
                                    ))}
                                </div>
                                {images.length < 3 && (
                                    <div className="mt-2">
                                        <input type="file" id="imageUpload" multiple accept="image/*" onChange={handleFileChange} className="hidden" disabled={isUploading}/>
                                        <label htmlFor="imageUpload" className={`cursor-pointer bg-amber-100 text-amber-800 py-2 px-4 rounded-lg text-sm font-medium hover:bg-amber-200 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                            <i className="fas fa-upload mr-2"></i>{isUploading ? 'กำลังอัปโหลด...' : 'เลือกรูปภาพ'}
                                        </label>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end space-x-3">
                            <button onClick={closeModal} className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">ยกเลิก</button>
                            <button onClick={handleSubmit} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:bg-gray-400" disabled={isUploading}>
                                {isUploading ? 'กำลังอัปโหลด...' : 'บันทึก'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DailyReportPage;