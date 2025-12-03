import React from 'react';
import { Page } from '../types';

interface HomePageProps {
    setCurrentPage: (page: Page) => void;
}

const ModuleCard: React.FC<{
    icon: string;
    title: string;
    description: string;
    onClick?: () => void;
    href?: string;
    children?: React.ReactNode;
}> = ({ icon, title, description, onClick, href, children }) => {
    const content = (
        <div className="p-6 text-center bg-white rounded-xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 h-full flex flex-col">
            <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-white text-4xl bg-amber-600 flex-shrink-0">
                <i className={`fas ${icon}`}></i>
            </div>
            <div className="mt-4 flex-grow flex flex-col justify-center">
                <h3 className="text-xl font-bold text-gray-800">{title}</h3>
                <p className="mt-1 text-gray-500 text-sm">{description}</p>
            </div>
            {children && <div className="mt-4">{children}</div>}
        </div>
    );

    if (href) {
        return (
            <a href={href} target="_blank" rel="noopener noreferrer" className="cursor-pointer">
                {content}
            </a>
        );
    }
    
    return (
      <div onClick={onClick} className="cursor-pointer h-full">
        {content}
      </div>
    );
};

const HomePage: React.FC<HomePageProps> = ({ setCurrentPage }) => {
    return (
        <div className="space-y-8">
            <div className="text-center p-8 bg-white rounded-xl shadow-lg border-t-4 border-amber-500">
                <h1 className="text-4xl font-extrabold text-amber-800">ยินดีต้อนรับสู่ School Lunch SPK1</h1>
                <p className="mt-2 text-lg text-gray-600">ระบบการให้ความรู้และติดตามการดำเนินงานโครงการอาหารกลางวันโรงเรียน สังกัด สพป.สมุทรปราการ เขต 1</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <ModuleCard
                    icon="fa-book-open"
                    title="คู่มือและแนวทางการดำเนินงาน"
                    description="ข้อมูลพื้นฐาน, แนวทางปฏิบัติ และแบบฟอร์มที่เกี่ยวข้อง"
                >
                    <div className="flex flex-col space-y-2">
                        <button onClick={() => setCurrentPage('info')} className="w-full bg-blue-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors text-sm">
                           <i className="fas fa-info-circle mr-2"></i> ข้อมูลพื้นฐานโครงการ
                        </button>
                        <button onClick={() => setCurrentPage('guidelines')} className="w-full bg-indigo-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-600 transition-colors text-sm">
                           <i className="fas fa-file-alt mr-2"></i> แนวทางปฏิบัติและแบบฟอร์ม
                        </button>
                    </div>
                </ModuleCard>

                <ModuleCard
                    icon="fa-utensils"
                    title="Thai School Lunch"
                    description="ระบบแนะนำสำรับอาหารกลางวันสำหรับโรงเรียนแบบอัตโนมัติ"
                    href="https://www.thaischoollunch.in.th/"
                />
                <ModuleCard
                    icon="fa-bullhorn"
                    title="สื่อความรู้ประชาสัมพันธ์"
                    description="คลังความรู้และสื่อต่างๆ ที่เกี่ยวกับการดำเนินงาน"
                    onClick={() => setCurrentPage('knowledge')}
                />
                <ModuleCard
                    icon="fa-clipboard-list"
                    title="รายงานผลออนไลน์"
                    description="รายงานผลการติดตามการดำเนินงานโครงการอาหารกลางวัน"
                >
                    <div className="flex flex-col space-y-2">
                        <button onClick={() => setCurrentPage('daily-report')} className="w-full bg-blue-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors text-sm">
                           <i className="fas fa-camera mr-2"></i> รายงานภาพอาหารรายวัน
                        </button>
                        <button onClick={() => setCurrentPage('report')} className="w-full bg-green-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-green-600 transition-colors text-sm">
                           <i className="fas fa-file-alt mr-2"></i> รายงานผลรายภาคเรียน
                        </button>
                    </div>
                </ModuleCard>
                <ModuleCard
                    icon="fa-chart-pie"
                    title="Dashboard"
                    description="ดู Dashboard แสดงข้อมูลทั้งหมดที่แต่ละโรงเรียนรายงานผลเข้ามา"
                    onClick={() => setCurrentPage('dashboard')}
                />
                 <ModuleCard
                    icon="fa-question-circle"
                    title="คำถามที่พบบ่อย (FAQ)"
                    description="รวบรวมคำถามที่พบบ่อยจากการดำเนินงานโครงการ"
                    onClick={() => setCurrentPage('faq')}
                />
            </div>
        </div>
    );
};

export default HomePage;