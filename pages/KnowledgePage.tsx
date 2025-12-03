import React from 'react';

const ResourceCard: React.FC<{ title: string; description: string; imageUrl: string; linkUrl?: string; }> = ({ title, description, imageUrl, linkUrl }) => (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden group h-full flex flex-col transform hover:-translate-y-1 transition-transform duration-300">
        <div className="overflow-hidden">
            <img className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300" src={imageUrl} alt={title} />
        </div>
        <div className="p-4 flex-grow flex flex-col">
            <h3 className="font-bold text-lg text-gray-800">{title}</h3>
            <p className="text-sm text-gray-600 mt-1 flex-grow">{description}</p>
            {linkUrl && (
                <div className="mt-4">
                    <a href={linkUrl} target="_blank" rel="noopener noreferrer" className="inline-block bg-amber-600 text-white px-4 py-2 text-sm font-semibold rounded-lg hover:bg-amber-700 transition-colors">
                        <i className="fas fa-external-link-alt mr-2"></i>ไปที่หลักสูตร
                    </a>
                </div>
            )}
        </div>
    </div>
);


const KnowledgePage: React.FC = () => {
    const resources = [
        { 
            title: 'E-learning: Thai School Lunch', 
            description: 'หลักสูตรออนไลน์ “ระบบแนะนำสำรับอาหารกลางวันอัตโนมัติ (Thai School Lunch)”', 
            imageUrl: 'https://storage.googleapis.com/aistudio-ux-team-public/sample-assets/thai_school_lunch_knowledge.png', 
            linkUrl: 'http://elearn.career4future.com/courses/tsl/' 
        },
        { 
            title: 'E-learning: KidDiary', 
            description: 'หลักสูตรออนไลน์ “โปรแกรมบันทึกและคัดกรองการเจริญเติบโตและพัฒนาการเด็กปฐมวัย (KidDiary)”', 
            imageUrl: 'https://storage.googleapis.com/aistudio-ux-team-public/sample-assets/kiddiary_knowledge.png', 
            linkUrl: 'http://elearn.career4future.com/courses/kiddiary/' 
        },
    ];
  return (
    <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-lg text-center border-t-4 border-amber-500">
            <h1 className="text-3xl font-bold text-amber-800">หลักสูตร E-learning ออนไลน์ (เรียนฟรี!)</h1>
            <p className="text-gray-600 mt-2 max-w-3xl mx-auto">
                สวทช. โดย เนคเทค และ สถาบันพัฒนาบุคลากรแห่งอนาคต ได้จัดทำหลักสูตร E-learning ออนไลน์ให้ผู้ที่สนใจสามารถเข้าเรียนได้ฟรี ไม่มีค่าใช้จ่าย พร้อมรับใบประกาศนียบัตรเมื่อเรียนจบหลักสูตร
            </p>
            <p className="text-gray-500 text-sm mt-3">
                <strong>สอบถามเพิ่มเติม:</strong> โทร. 0 2644 8150 | อีเมล: elearn@nstda.or.th
            </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((res, index) => (
                <ResourceCard key={index} {...res} />
            ))}
        </div>
    </div>
  );
};

export default KnowledgePage;