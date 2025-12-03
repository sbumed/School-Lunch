import React, { useState } from 'react';
import { UserRole, User } from '../types';
import { SCHOOL_NAMES, AREA_OFFICE_NAMES } from '../constants';

type ViewMode = 'login' | 'register' | 'forgotPassword';

interface LoginPageProps {
    onLogin: (username: string, password: string) => boolean;
    onRegister: (user: User) => boolean;
    onForgotPassword: (email: string, newPass: string) => boolean;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onRegister, onForgotPassword }) => {
    const [viewMode, setViewMode] = useState<ViewMode>('login');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    // Login state
    const [loginUsername, setLoginUsername] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    // Register state
    const [role, setRole] = useState<UserRole>('teacher');
    const [school, setSchool] = useState('');
    const [areaOffice, setAreaOffice] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [regUsername, setRegUsername] = useState('');
    const [regPassword, setRegPassword] = useState('');

    // Forgot Password state
    const [forgotEmail, setForgotEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (viewMode === 'login') {
            if (!onLogin(loginUsername, loginPassword)) {
                setError('ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง');
            }
        } else if (viewMode === 'register') {
            const newUser: User = {
                username: regUsername,
                password: regPassword,
                role,
                firstName,
                lastName,
                phone,
                email,
                ...(role === 'teacher' && { school }),
                ...(role === 'admin' && { areaOffice }),
            };
            onRegister(newUser);
        } else if (viewMode === 'forgotPassword') {
            if (newPassword !== confirmNewPassword) {
                setError('รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน');
                return;
            }
            if (!onForgotPassword(forgotEmail, newPassword)) {
                setError('ไม่พบอีเมลนี้ในระบบ');
            } else {
                setSuccess('เปลี่ยนรหัสผ่านสำเร็จ! กรุณากลับไปหน้าเข้าสู่ระบบ');
                setForgotEmail('');
                setNewPassword('');
                setConfirmNewPassword('');
            }
        }
    };

    const renderFormContent = () => {
        switch (viewMode) {
            case 'forgotPassword':
                return (
                    <>
                        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">ตั้งรหัสผ่านใหม่</h2>
                        <p className="text-center text-gray-500 text-sm mb-6">กรุณากรอกอีเมลที่ใช้ลงทะเบียน และตั้งรหัสผ่านใหม่</p>
                        <form className="space-y-6" onSubmit={handleSubmit}>
                             <div>
                                <label htmlFor="email_forgot" className="text-sm font-medium text-gray-700 block mb-2">อีเมล</label>
                                <input type="email" id="email_forgot" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500" placeholder="user@example.com" required />
                            </div>
                            <div className="relative">
                                <label htmlFor="password_new" className="text-sm font-medium text-gray-700 block mb-2">รหัสผ่านใหม่</label>
                                <input type={showNewPassword ? 'text' : 'password'} id="password_new" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500" placeholder="••••••••" required />
                                <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute inset-y-0 right-0 top-7 pr-3 flex items-center text-sm leading-5 text-gray-500 hover:text-gray-700">
                                    <i className={`fas ${showNewPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                </button>
                            </div>
                             <div className="relative">
                                <label htmlFor="password_confirm" className="text-sm font-medium text-gray-700 block mb-2">ยืนยันรหัสผ่านใหม่</label>
                                <input type={showNewPassword ? 'text' : 'password'} id="password_confirm" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500" placeholder="••••••••" required />
                                 <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute inset-y-0 right-0 top-7 pr-3 flex items-center text-sm leading-5 text-gray-500 hover:text-gray-700">
                                    <i className={`fas ${showNewPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                </button>
                            </div>

                            {error && <div className="text-red-500 text-sm text-center pt-2">{error}</div>}
                            {success && <div className="text-amber-600 text-sm text-center pt-2">{success}</div>}

                            <div>
                                <button type="submit" className="w-full bg-amber-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-amber-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500">
                                    ตั้งรหัสผ่านใหม่
                                </button>
                            </div>
                        </form>
                         <div className="text-center mt-6">
                            <button onClick={() => { setViewMode('login'); setError(''); setSuccess(''); }} className="text-sm text-amber-600 hover:underline">
                                <i className="fas fa-arrow-left mr-1"></i> กลับไปหน้าเข้าสู่ระบบ
                            </button>
                        </div>
                    </>
                );
            case 'login':
            case 'register':
            default:
                return (
                     <>
                        <div className="mb-6 border-b border-gray-200">
                            <nav className="-mb-px flex space-x-6">
                                <button
                                    onClick={() => { setViewMode('login'); setError(''); setSuccess(''); }}
                                    className={`py-3 px-1 border-b-2 font-medium text-sm ${viewMode === 'login' ? 'border-amber-500 text-amber-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                                >
                                    เข้าสู่ระบบ
                                </button>
                                <button
                                    onClick={() => { setViewMode('register'); setError(''); setSuccess(''); }}
                                    className={`py-3 px-1 border-b-2 font-medium text-sm ${viewMode === 'register' ? 'border-amber-500 text-amber-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                                >
                                    ลงทะเบียน
                                </button>
                            </nav>
                        </div>
                        <form className="space-y-4" onSubmit={handleSubmit}>
                        {viewMode === 'login' ? (
                            // Login Form
                            <>
                                <div>
                                    <label htmlFor="username_login" className="text-sm font-medium text-gray-700 block mb-2">Username (รหัสหน่วยงาน 10 หลัก)</label>
                                    <input type="text" id="username_login" value={loginUsername} onChange={(e) => setLoginUsername(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500" placeholder="กรอกรหัส 10 หลัก" required maxLength={10} minLength={10} pattern="\d{10}" title="กรุณากรอกรหัส 10 หลัก" inputMode="numeric" />
                                </div>
                                <div className="relative">
                                    <label htmlFor="password_login" className="text-sm font-medium text-gray-700 block mb-2">รหัสผ่าน</label>
                                    <input type={showPassword ? 'text' : 'password'} id="password_login" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500" placeholder="••••••••" required />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 top-7 pr-3 flex items-center text-sm leading-5 text-gray-500 hover:text-gray-700">
                                        <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                    </button>
                                </div>
                                 <div className="flex items-center justify-between">
                                    <button type="button" onClick={() => { setViewMode('forgotPassword'); setError(''); setSuccess(''); }} className="text-sm text-amber-600 hover:underline">ลืมรหัสผ่าน?</button>
                                </div>
                            </>
                        ) : (
                            // Registration Form
                            <div className="space-y-4 max-h-[45vh] overflow-y-auto pr-2">
                                <div>
                                    <label className="text-sm font-medium text-gray-700 block mb-2">เลือกบทบาท</label>
                                    <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500 bg-white">
                                        <option value="teacher">ครู (โรงเรียน)</option>
                                        <option value="admin">เจ้าหน้าที่เขตพื้นที่การศึกษา</option>
                                    </select>
                                </div>
                                
                                {role === 'teacher' && (
                                    <div>
                                        <label htmlFor="school" className="text-sm font-medium text-gray-700 block mb-2">โรงเรียน</label>
                                        <select id="school" value={school} onChange={(e) => setSchool(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500 bg-white" required>
                                            <option value="">-- กรุณาเลือกโรงเรียน --</option>
                                            {SCHOOL_NAMES.map(name => <option key={name} value={name}>{name}</option>)}
                                        </select>
                                    </div>
                                )}
                                
                                {role === 'admin' && (
                                    <div>
                                        <label htmlFor="areaOffice" className="text-sm font-medium text-gray-700 block mb-2">สำนักงานเขตพื้นที่การศึกษา</label>
                                        <select id="areaOffice" value={areaOffice} onChange={(e) => setAreaOffice(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500 bg-white" required>
                                            <option value="">-- กรุณาเลือก --</option>
                                            {AREA_OFFICE_NAMES.map(name => <option key={name} value={name}>{name}</option>)}
                                        </select>
                                    </div>
                                )}

                                <div>
                                    <label htmlFor="firstName_reg" className="text-sm font-medium text-gray-700 block mb-2">ชื่อ</label>
                                    <input type="text" id="firstName_reg" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500" required />
                                </div>
                                <div>
                                    <label htmlFor="lastName_reg" className="text-sm font-medium text-gray-700 block mb-2">นามสกุล</label>
                                    <input type="text" id="lastName_reg" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500" required />
                                </div>
                                <div>
                                    <label htmlFor="phone_reg" className="text-sm font-medium text-gray-700 block mb-2">เบอร์โทรศัพท์</label>
                                    <input type="tel" id="phone_reg" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500" required />
                                </div>
                                <div>
                                    <label htmlFor="email_reg" className="text-sm font-medium text-gray-700 block mb-2">อีเมล</label>
                                    <input type="email" id="email_reg" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500" placeholder="user@example.com" required />
                                </div>
                                <div>
                                    <label htmlFor="username_reg" className="text-sm font-medium text-gray-700 block mb-2">
                                         {role === 'teacher' ? 'Username (รหัสโรงเรียน 10 หลัก)' : 'Username (รหัสเขตพื้นที่ฯ 10 หลัก)'}
                                    </label>
                                    <input type="text" id="username_reg" value={regUsername} onChange={(e) => setRegUsername(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500" 
                                        placeholder={role === 'teacher' ? 'กรอกรหัสโรงเรียน 10 หลัก' : 'กรอกรหัสเขตพื้นที่ฯ 10 หลัก'}
                                        required maxLength={10} minLength={10} pattern="\d{10}" title="กรุณากรอกรหัส 10 หลัก" inputMode="numeric" />
                                </div>

                                <div>
                                    <div className="flex justify-between items-baseline mb-2">
                                        <label htmlFor="password_reg" className="text-sm font-medium text-gray-700 block">รหัสผ่าน</label>
                                        <span className="text-xs text-gray-500">ประกอบด้วย 8 ตัวอักษร</span>
                                    </div>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id="password_reg"
                                            value={regPassword}
                                            onChange={(e) => setRegPassword(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                            required
                                            minLength={8}
                                        />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5 text-gray-500 hover:text-gray-700">
                                            <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {error && <div className="text-red-500 text-sm text-center pt-2">{error}</div>}

                        <div className="pt-4">
                            <button type="submit" className="w-full bg-amber-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-amber-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500">
                                {viewMode === 'login' ? 'เข้าสู่ระบบ' : 'สร้างบัญชี'}
                            </button>
                        </div>
                    </form>
                    </>
                );
        }
    }


    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4" style={{ fontFamily: "'Kanit', sans-serif" }}>
            <div className="w-full max-w-5xl lg:max-w-6xl mx-auto flex flex-col md:flex-row bg-white rounded-2xl shadow-2xl overflow-hidden">
                {/* Image side */}
                <div className="hidden md:block md:w-1/2">
                    <img src="https://i.postimg.cc/rFCpgcjH/Gemini-Generated-Image-9el2l49el2l49el2.png" alt="นักเรียนทานอาหารกลางวัน" className="w-full h-full object-cover" />
                </div>

                {/* Form side */}
                <div className="w-full md:w-1/2 p-8 flex flex-col justify-center">
                    <div className="w-full max-w-md mx-auto">
                        <div className="text-center mb-6">
                            <h1 className="text-4xl font-bold text-amber-700">School Lunch SPK1</h1>
                            <p className="text-gray-500 mt-2">ระบบบริหารจัดการโครงการอาหารกลางวันโรงเรียน
สังกัดสำนักงานเขตพื้นที่การศึกษาประถมศึกษาสมุทรปราการ เขต 1</p>
                        </div>
                        {renderFormContent()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;