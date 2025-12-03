
import React from 'react';
import { Page } from '../types';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
}

const navItems = [
  { id: 'home', icon: 'fa-home', label: 'หน้าแรก' },
  { id: 'info', icon: 'fa-info-circle', label: 'ข้อมูลพื้นฐานโครงการ' },
  { id: 'roles', icon: 'fa-sitemap', label: 'บทบาทหน้าที่' },
  { id: 'guidelines', icon: 'fa-book-open', label: 'คู่มือและแนวทางการดำเนินงาน' },
  { id: 'knowledge', icon: 'fa-lightbulb', label: 'สื่อความรู้' },
  { id: 'daily-report', icon: 'fa-calendar-alt', label: 'รายงานอาหารรายวัน' },
  { id: 'report', icon: 'fa-edit', label: 'รายงานผลรายภาคเรียน' },
  { id: 'dashboard', icon: 'fa-chart-pie', label: 'Dashboard' },
  { id: 'faq', icon: 'fa-question-circle', label: 'คำถามที่พบบ่อย' },
];

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, isSidebarOpen, setSidebarOpen }) => {
    const handleNavClick = (page: Page) => {
        setCurrentPage(page);
        setSidebarOpen(false);
    }
  
    const baseClasses = "flex flex-col w-64 bg-amber-800 text-white transition-transform transform fixed inset-y-0 left-0 z-30 lg:relative lg:translate-x-0";
    const openClasses = "translate-x-0";
    const closedClasses = "-translate-x-full";

  return (
    <>
      <div className={`${baseClasses} ${isSidebarOpen ? openClasses : closedClasses}`}>
        <div className="flex items-center justify-between p-4 border-b border-amber-700">
          <h2 className="text-2xl font-bold">เมนูหลัก</h2>
           <button onClick={() => setSidebarOpen(false)} className="text-white lg:hidden">
              <i className="fas fa-times fa-lg"></i>
           </button>
        </div>
        <nav className="flex-1 p-2 overflow-y-auto">
          <ul>
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id as Page);
                  }}
                  className={`flex items-center p-3 my-1 rounded-lg transition-colors ${
                    currentPage === item.id
                      ? 'bg-amber-600'
                      : 'hover:bg-amber-700'
                  }`}
                >
                  <i className={`fas ${item.icon} w-6 text-center`}></i>
                  <span className="ml-4">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
       {isSidebarOpen && <div className="fixed inset-0 bg-black opacity-50 z-20 lg:hidden" onClick={() => setSidebarOpen(false)}></div>}
    </>
  );
};

export default Sidebar;
