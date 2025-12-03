
import React, { useState } from 'react';

const RoleCard: React.FC<{ title: string; children: React.ReactNode; }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-amber-500">
        <h3 className="text-xl font-bold text-amber-800 mb-3">{title}</h3>
        <ul className="list-disc list-inside text-gray-600 space-y-2">
            {children}
        </ul>
    </div>
);

const RolesPage: React.FC = () => {
  return (
    <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">บทบาทและหน้าที่</h1>
        <p className="text-gray-600">
            เพื่อให้โครงการอาหารกลางวันดำเนินไปอย่างราบรื่นและมีประสิทธิภาพ
            แต่ละหน่วยงานมีบทบาทและหน้าที่ความรับผิดชอบที่ชัดเจน ดังนี้
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <RoleCard title="สำนักงานคณะกรรมการการศึกษาขั้นพื้นฐาน (สพฐ.)">
                <li>กำหนดนโยบายและแนวทางการดำเนินงานในภาพรวม</li>
                <li>จัดทำกรอบและแนวทางการใช้จ่ายงบประมาณ</li>
                <li>ประสานงานกับหน่วยงานที่เกี่ยวข้องในระดับประเทศ</li>
            </RoleCard>
            <RoleCard title="สำนักงานเขตพื้นที่การศึกษา (สพท.)">
                <li>กำกับ ติดตาม และประเมินผลการดำเนินงานของโรงเรียนในสังกัด</li>
                <li>ให้คำปรึกษาและสนับสนุนโรงเรียนในการแก้ไขปัญหา</li>
                <li>รวบรวมและสรุปข้อมูลรายงานผลในภาพรวมของเขตพื้นที่</li>
            </RoleCard>
            <RoleCard title="โรงเรียน">
                <li>วางแผนและดำเนินงานโครงการอาหารกลางวันตามแนวทาง</li>
                <li>ดำเนินการจัดซื้อจัดจ้างให้เป็นไปตามระเบียบ</li>
                <li>จัดทำเมนูอาหารที่ถูกหลักโภชนาการ</li>
                <li>จัดทำและส่งรายงานผลการดำเนินงานให้ สพท.</li>
            </RoleCard>
            <RoleCard title="องค์กรปกครองส่วนท้องถิ่น (อปท.)">
                <li>รับผิดชอบในการจัดสรรงบประมาณเงินอุดหนุนให้แก่โรงเรียน</li>
                <li>ตรวจสอบและกำกับการใช้จ่ายงบประมาณของโรงเรียน</li>
                <li>สนับสนุนและส่งเสริมการดำเนินงานโครงการอาหารกลางวัน</li>
            </RoleCard>
        </div>
    </div>
  );
};

export default RolesPage;
