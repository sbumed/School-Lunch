
import React, { useState, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import HomePage from './pages/HomePage';
import ProjectInfoPage from './pages/ProjectInfoPage';
import RolesPage from './pages/RolesPage';
import GuidelinesPage from './pages/GuidelinesPage';
import KnowledgePage from './pages/KnowledgePage';
import ReportPage from './pages/ReportPage';
import DashboardPage from './pages/DashboardPage';
import DailyReportPage from './pages/DailyReportPage';
import FAQPage from './pages/FAQPage';
import Chatbot from './components/Chatbot';
import { Page, User, Notification, SchoolReport, DailyMealReport, UserRole } from './types';
import { useMockData } from './hooks/useMockData';
import { SCHOOL_NAMES } from './constants';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User>(() => {
    try {
      const savedUser = localStorage.getItem('schoolLunchCurrentUser');
      if (savedUser) return JSON.parse(savedUser);
    } catch (error) {
      console.error("Could not parse currentUser from localStorage", error);
    }
    // Default User (Teacher at the first school)
    return {
        username: 'teacher',
        password: '',
        role: 'teacher',
        firstName: 'คุณครู',
        lastName: 'ตัวอย่าง',
        phone: '081-234-5678',
        email: 'teacher@example.com',
        school: SCHOOL_NAMES[0]
    };
  });

  // Persist current user state (role selection)
  useEffect(() => {
      localStorage.setItem('schoolLunchCurrentUser', JSON.stringify(currentUser));
  }, [currentUser]);

  // Persist read notifications
  const [readNotificationIds, setReadNotificationIds] = useState<Set<string>>(() => {
      try {
          const saved = localStorage.getItem('readNotifications');
          return saved ? new Set(JSON.parse(saved)) : new Set();
      } catch {
          return new Set();
      }
  });

  useEffect(() => {
      localStorage.setItem('readNotifications', JSON.stringify(Array.from(readNotificationIds)));
  }, [readNotificationIds]);
  
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const { 
    reports, 
    addReport: addReportFromHook, 
    schoolData, 
    budgetData, 
    dailyMealReports, 
    upsertDailyMealReport, 
    updateReportStatus: updateReportStatusFromHook,
    deleteDailyMealReport,
    updateDailyMealReportStatus
  } = useMockData();
  
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isNotificationOpen, setNotificationOpen] = useState(false);
  
  const [isFeedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [dashboardTargetDate, setDashboardTargetDate] = useState<string | null>(null);

  // Reactive Notification System
  useEffect(() => {
      // 1. Static Notifications (History/News)
      const staticNotifications: Notification[] = [
          {
              id: 'welcome-msg',
              message: 'ยินดีต้อนรับสู่ระบบ School Lunch SPK1',
              type: 'new_content',
              linkTo: 'home',
              isRead: true,
              timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
          },
          {
              id: 'news-1',
              message: 'มีสื่อประชาสัมพันธ์ใหม่: E-learning KidDiary',
              type: 'new_content',
              linkTo: 'knowledge',
              isRead: false,
              timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5 hours ago
          },
      ];

      // 2. Generate from School Reports (Semester)
      const reportNotifications: Notification[] = reports.flatMap(r => {
        const items: Notification[] = [];
        // For Admin: New pending report
        if (r.status === 'pending') {
            items.push({
                id: `notif-report-pending-${r.id}`,
                message: `โรงเรียน ${r.schoolName} ได้ส่งรายงานผลใหม่`,
                type: 'new_report',
                linkTo: 'dashboard',
                isRead: false,
                timestamp: r.submissionDate,
                schoolName: r.schoolName
            });
        }
        // For Teacher: Rejected report feedback
        if (r.status === 'rejected') {
             items.push({
                id: `notif-report-rejected-${r.id}`,
                message: `รายงานของโรงเรียน ${r.schoolName} ถูกส่งกลับเพื่อแก้ไข`,
                type: 'report_feedback',
                linkTo: 'report',
                isRead: false,
                timestamp: r.submissionDate,
                schoolName: r.schoolName
            });
        }
        return items;
      });

      // 3. Generate from Daily Meal Reports
      const dailyNotifications: Notification[] = dailyMealReports.flatMap(r => {
         const items: Notification[] = [];
         // For Admin: New submitted daily report
         if (r.status === 'submitted') {
             items.push({
                id: `notif-daily-submitted-${r.id}`,
                message: `โรงเรียน ${r.schoolName} ได้ส่งรายงานอาหารวันที่ ${new Date(r.date).toLocaleDateString('th-TH')}`,
                type: 'new_daily_report',
                linkTo: 'dashboard',
                isRead: false,
                timestamp: new Date(r.date).toISOString(), // Use report date as timestamp
                schoolName: r.schoolName
             });
         }
         // For Teacher: Rejected daily report
         if (r.status === 'rejected') {
             items.push({
                id: `notif-daily-rejected-${r.id}`,
                message: `รายงานอาหารวันที่ ${new Date(r.date).toLocaleDateString('th-TH')} ของโรงเรียน ${r.schoolName} ถูกส่งกลับเพื่อแก้ไข`,
                type: 'daily_report_feedback',
                linkTo: 'daily-report',
                isRead: false,
                timestamp: new Date(r.date).toISOString(),
                schoolName: r.schoolName
             });
         }
         return items;
      });

      const allNotifications = [...staticNotifications, ...reportNotifications, ...dailyNotifications];
      
      // Sort by timestamp (newest first)
      allNotifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      
      // Update state, applying persisted read status
      setNotifications(allNotifications.map(n => ({
          ...n,
          isRead: n.isRead || readNotificationIds.has(n.id)
      })));
  }, [reports, dailyMealReports, readNotificationIds]); // Depend on readNotificationIds to refresh when marked
  
  const handleAddReport = (report: Omit<SchoolReport, 'id' | 'submissionDate' | 'totalStudents' | 'status'>) => {
    addReportFromHook(report);
  };

  const handleUpdateReportStatus = (reportId: string, status: 'approved' | 'rejected', schoolName: string, reason?: string) => {
      updateReportStatusFromHook(reportId, status, reason);
  };
  
  const handleUpdateDailyReportStatus = (reportId: string, status: 'approved' | 'rejected', schoolName: string, date: string, reason?: string) => {
      updateDailyMealReportStatus(reportId, status, reason);
  };

  const handleUpsertDailyMealReport = (report: Omit<DailyMealReport, 'id' | 'status'> & { id?: string }) => {
    upsertDailyMealReport(report);
  };

  const filteredNotifications = useMemo(() => {
    if (currentUser.role === 'teacher') {
      return notifications.filter(
        (n) => n.type === 'new_content' || 
               (n.type === 'report_feedback' && n.schoolName === currentUser.school) ||
               (n.type === 'daily_report_feedback' && n.schoolName === currentUser.school)
      );
    }

    if (currentUser.role === 'admin') {
      return notifications.filter((n) => n.type === 'new_report' || n.type === 'new_daily_report');
    }

    return []; 
  }, [notifications, currentUser]);

  const unreadCount = useMemo(() => filteredNotifications.filter(n => !n.isRead).length, [filteredNotifications]);

  const handleNotificationClick = (notificationId: string) => {
      let targetPage: Page = 'home';
      
      // Update read status
      setReadNotificationIds(prev => new Set(prev).add(notificationId));
      
      const notification = notifications.find(n => n.id === notificationId);
      if (notification) {
        targetPage = notification.linkTo;
         // If it's a daily report notification, set the target date so Dashboard opens that date
        if (notification.type === 'new_daily_report' || notification.type === 'daily_report_feedback') {
            // Extract YYYY-MM-DD from timestamp
            const dateStr = notification.timestamp.split('T')[0];
            setDashboardTargetDate(dateStr);
        } else {
            setDashboardTargetDate(null);
        }
      }

      setCurrentPage(targetPage);
      setNotificationOpen(false);
  };
  
  const handleMarkAllAsRead = () => {
      setReadNotificationIds(prev => {
          const next = new Set(prev);
          notifications.forEach(n => next.add(n.id));
          return next;
      });
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage setCurrentPage={setCurrentPage} />;
      case 'info':
        return <ProjectInfoPage />;
      case 'roles':
        return <RolesPage />;
      case 'guidelines':
        return <GuidelinesPage />;
      case 'knowledge':
        return <KnowledgePage />;
      case 'report':
        return <ReportPage addReport={handleAddReport} reports={reports} currentUser={currentUser} />;
      case 'dashboard':
        return <DashboardPage 
                 reports={reports} 
                 dailyMealReports={dailyMealReports} 
                 currentUser={currentUser} 
                 updateReportStatus={handleUpdateReportStatus} 
                 deleteDailyMealReport={deleteDailyMealReport}
                 updateDailyMealReportStatus={handleUpdateDailyReportStatus}
                 targetDate={dashboardTargetDate}
               />;
      case 'daily-report':
        return <DailyReportPage 
                 schoolName={currentUser.school || ''} 
                 reports={dailyMealReports.filter(r => r.schoolName === currentUser.school)}
                 upsertDailyMealReport={handleUpsertDailyMealReport} 
               />;
      case 'faq':
        return <FAQPage />;
      default:
        return <HomePage setCurrentPage={setCurrentPage} />;
    }
  };
  
    const closeFeedbackModal = () => {
        setFeedbackModalOpen(false);
        // Use a timeout to allow the closing animation to finish before resetting the content
        setTimeout(() => {
            setFeedbackText('');
            setFeedbackSubmitted(false);
        }, 300);
    };

    const handleFeedbackSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (feedbackText.trim()) {
          console.log('Feedback submitted:', feedbackText); // Simulate submission
          setFeedbackSubmitted(true);
          setTimeout(() => {
            closeFeedbackModal();
          }, 3000); // Auto-close after 3 seconds
        }
    };

    const handleRoleChange = (role: UserRole) => {
        const updatedUser = { 
            ...currentUser, 
            role,
            // Reset specific fields when switching
            school: role === 'teacher' ? SCHOOL_NAMES[0] : undefined,
            areaOffice: role === 'admin' ? 'สพป.สมุทรปราการ เขต 1' : undefined
        };
        setCurrentUser(updatedUser);
        setCurrentPage('home'); // Reset to home on role switch
    };

    const handleSchoolChange = (schoolName: string) => {
         setCurrentUser({ ...currentUser, school: schoolName });
    };
  
  return (
    <div className="flex h-screen bg-gray-100 font-sans" style={{ fontFamily: "'Kanit', sans-serif" }}>
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} isSidebarOpen={isSidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-md p-4 flex items-center justify-between sticky top-0 z-20">
            <div className="flex items-center">
               <button onClick={() => setSidebarOpen(true)} className="text-gray-600 focus:outline-none lg:hidden mr-4">
                  <i className="fas fa-bars fa-lg"></i>
               </button>
               <h1 className="text-xl font-bold text-amber-700">School Lunch SPK1</h1>
            </div>

            <div className="flex items-center space-x-4">
                {/* Role Switcher */}
                <div className="hidden md:flex items-center space-x-2 bg-gray-50 p-1 rounded-lg border border-gray-200">
                     <select 
                        value={currentUser.role} 
                        onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                        className="bg-white border-0 text-gray-700 text-sm rounded-md focus:ring-2 focus:ring-amber-500 block p-1.5 cursor-pointer shadow-sm"
                        title="เปลี่ยนบทบาท"
                    >
                        <option value="teacher">ครู (Teacher)</option>
                        <option value="admin">เจ้าหน้าที่ (Admin)</option>
                    </select>

                    {currentUser.role === 'teacher' && (
                        <select 
                            value={currentUser.school} 
                            onChange={(e) => handleSchoolChange(e.target.value)}
                            className="bg-white border-0 text-gray-700 text-sm rounded-md focus:ring-2 focus:ring-amber-500 block p-1.5 max-w-[180px] cursor-pointer shadow-sm truncate"
                            title="เปลี่ยนโรงเรียน"
                        >
                            {SCHOOL_NAMES.map(name => (
                                <option key={name} value={name}>{name}</option>
                            ))}
                        </select>
                    )}
                </div>


                 <button onClick={() => setFeedbackModalOpen(true)} className="text-gray-600 hover:text-amber-700 focus:outline-none relative p-2 rounded-full hover:bg-gray-100" title="ส่งข้อเสนอแนะ">
                    <i className="fas fa-comment-dots fa-lg"></i>
                </button>
                <div className="relative">
                    <button onClick={() => setNotificationOpen(!isNotificationOpen)} className="text-gray-600 hover:text-amber-700 focus:outline-none relative p-2 rounded-full hover:bg-gray-100">
                        <i className="fas fa-bell fa-lg"></i>
                        {unreadCount > 0 && (
                            <span className="absolute top-0 right-0 block h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center transform -translate-y-1/2 translate-x-1/2">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {isNotificationOpen && (
                        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-lg shadow-xl z-50 border">
                            <div className="p-3 flex justify-between items-center border-b">
                                <h4 className="font-semibold text-gray-800">การแจ้งเตือน</h4>
                                <button onClick={handleMarkAllAsRead} className="text-sm text-amber-600 hover:underline disabled:text-gray-400" disabled={unreadCount === 0}>
                                    ทำเครื่องหมายว่าอ่านทั้งหมด
                                </button>
                            </div>
                            <div className="max-h-96 overflow-y-auto">
                                {filteredNotifications.length > 0 ? filteredNotifications.map(n => (
                                    <div key={n.id} onClick={() => handleNotificationClick(n.id)} className={`flex items-start p-3 hover:bg-gray-100 cursor-pointer border-b ${!n.isRead ? 'bg-amber-50' : ''}`}>
                                        {!n.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 mr-3 flex-shrink-0"></div>}
                                        <div className={`flex-1 ${n.isRead ? 'pl-5' : ''}`}>
                                            <p className={`text-sm ${!n.isRead ? 'font-semibold text-gray-800' : 'text-gray-600'}`}>{n.message}</p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {new Date(n.timestamp).toLocaleString('th-TH', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                        <div className="flex-shrink-0 ml-3 text-lg">
                                            <i className={`fas ${
                                                n.type === 'new_content' ? 'fa-newspaper text-blue-500' : 
                                                n.type === 'new_report' ? 'fa-inbox text-green-500' : 
                                                n.type === 'daily_report_feedback' ? 'fa-camera text-purple-500' : 
                                                n.type === 'new_daily_report' ? 'fa-utensils text-teal-500' : 
                                                'fa-edit text-orange-500'} `}></i>
                                        </div>
                                    </div>
                                )) : (
                                    <p className="text-center text-gray-500 p-4">ไม่มีการแจ้งเตือน</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
                <div className="flex-shrink-0">
                    {currentUser.role === 'teacher' ? (
                        <div className="p-2 bg-amber-100 rounded-full border border-amber-200" title={`บทบาท: ครู`}>
                            <i className="fas fa-chalkboard-teacher text-amber-600 text-lg"></i>
                        </div>
                    ) : (
                        <div className="p-2 bg-blue-100 rounded-full border border-blue-200" title={`บทบาท: เจ้าหน้าที่`}>
                            <i className="fas fa-user-shield text-blue-600 text-lg"></i>
                        </div>
                    )}
                </div>
            </div>
        </header>
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 flex flex-col">
          <div className="p-4 sm:p-6 lg:p-8 flex-grow">
            {renderPage()}
          </div>
          <footer className="mt-8 py-8 text-center border-t border-gray-200 bg-white">
             <img src="https://i.postimg.cc/76nvD205/ch-l-kr-hxys-ngkh.png" alt="ชุลีกร หอยสังข์" className="mx-auto w-16 object-contain mb-4 rounded-lg" />
             <p className="text-xl font-bold text-amber-800">ชุลีกร หอยสังข์ Webapp admin</p>
          </footer>
        </main>
      </div>
      <Chatbot />

       {/* Feedback Modal */}
        {isFeedbackModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg transition-all transform scale-100 opacity-100">
              {feedbackSubmitted ? (
                <div className="text-center p-4">
                    <i className="fas fa-check-circle text-green-500 text-5xl mb-4"></i>
                    <h3 className="text-2xl font-bold text-gray-800">ขอบคุณสำหรับข้อเสนอแนะ!</h3>
                    <p className="text-gray-600 mt-2">เราได้รับข้อมูลของท่านแล้ว และจะนำไปใช้ในการปรับปรุงระบบต่อไป</p>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-center border-b pb-3 mb-4">
                    <h3 className="text-2xl font-bold text-gray-800">ส่งข้อเสนอแนะ</h3>
                    <button onClick={closeFeedbackModal} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                  </div>
                  <form onSubmit={handleFeedbackSubmit}>
                    <textarea
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      rows={5}
                      className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                      placeholder="กรุณาใส่ข้อเสนอแนะ คำแนะนำ หรือแจ้งปัญหาที่พบ..."
                      required
                    ></textarea>
                    <div className="mt-6 flex justify-end space-x-3">
                      <button type="button" onClick={closeFeedbackModal} className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">
                        ยกเลิก
                      </button>
                      <button type="submit" className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">
                        ส่ง
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
    </div>
  );
};

export default App;
    