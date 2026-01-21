
import React, { useContext, useState, useMemo } from 'react';
import { AppContext, SubjectStats } from '../context/AppContext';
import SubjectCard from './SubjectCard';
import { Search, Download, TrendingUp, BookOpen, CheckCircle, XCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, subDays, eachDayOfInterval, getDay } from 'date-fns';
import { Day } from '../types';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const DashboardView: React.FC = () => {
  const { subjects, getSubjectAttendanceStats, attendance, timetable } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSubjects = subjects.filter(subject =>
    subject.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const allStats: SubjectStats[] = useMemo(() => subjects.map(s => getSubjectAttendanceStats(s.id)), [subjects, getSubjectAttendanceStats, attendance]);
  
  const overallStats = useMemo(() => {
    const totalPresent = allStats.reduce((sum, s) => sum + s.present, 0);
    const totalAbsent = allStats.reduce((sum, s) => sum + s.absent, 0);
    const totalConducted = totalPresent + totalAbsent;
    const percentage = totalConducted > 0 ? (totalPresent / totalConducted) * 100 : 0;
    return { totalPresent, totalAbsent, totalConducted, percentage };
  }, [allStats]);

  const weeklyTrendData = useMemo(() => {
    const data = [];
    const today = new Date();
    const last7Days = eachDayOfInterval({ start: subDays(today, 6), end: today });
    const dayMap: Day[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    for (const date of last7Days) {
        let present = 0;
        let conducted = 0;
        const dateStr = format(date, 'yyyy-MM-dd');
        const dayOfWeek = dayMap[getDay(date)];
        const lecturesForDay = timetable[dayOfWeek] || [];
        
        for (const lecture of lecturesForDay) {
            const record = attendance[dateStr]?.[lecture.id];
            if (record && record.status !== 'cancelled') {
                conducted++;
                if(record.status === 'present') present++;
            }
        }
        data.push({
            name: format(date, 'EEE'),
            attendance: conducted > 0 ? parseFloat(((present / conducted) * 100).toFixed(1)) : null,
        });
    }
    return data;
  }, [attendance, timetable]);
  
  const exportToPDF = () => {
      const input = document.getElementById('dashboard-content');
      if (input) {
          html2canvas(input, { scale: 2, backgroundColor: theme === 'dark' ? '#0f172a' : '#f8fafc' }).then(canvas => {
              const imgData = canvas.toDataURL('image/png');
              const pdf = new jsPDF('p', 'mm', 'a4');
              const pdfWidth = pdf.internal.pageSize.getWidth();
              const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
              pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
              pdf.save("attendance_report.pdf");
          });
      }
  };
  const { theme } = useContext(AppContext);

  return (
    <div id="dashboard-content" className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Attendance Dashboard</h2>
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-grow">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search subjects..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-brand-primary focus:outline-none"
            />
          </div>
          <button onClick={exportToPDF} aria-label="Export to PDF" className="p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition">
              <Download size={18} />
          </button>
        </div>
      </div>
      
      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md">
        <h3 className="font-semibold mb-4 text-lg">Overall Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="flex flex-col items-center">
                <p className="text-4xl font-bold text-brand-primary">{overallStats.percentage.toFixed(1)}%</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Overall Attendance</p>
            </div>
            <div className="flex flex-col items-center">
                <p className="text-4xl font-bold">{overallStats.totalConducted}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5"><BookOpen size={14}/> Total Conducted</p>
            </div>
            <div className="flex flex-col items-center">
                <p className="text-4xl font-bold text-green-600">{overallStats.totalPresent}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5"><CheckCircle size={14}/> Total Present</p>
            </div>
            <div className="flex flex-col items-center">
                <p className="text-4xl font-bold text-red-600">{overallStats.totalAbsent}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5"><XCircle size={14}/> Total Absent</p>
            </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md">
        <h3 className="font-semibold mb-4 flex items-center gap-2 text-lg"><TrendingUp size={18}/> Weekly Trend</h3>
         <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyTrendData}>
              <Tooltip cursor={{fill: 'rgba(100, 116, 139, 0.1)'}} contentStyle={{ backgroundColor: theme === 'dark' ? 'rgba(30, 41, 59, 0.9)' : 'rgba(255,255,255,0.9)', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, borderRadius: '0.5rem' }} labelStyle={{ color: '#cbd5e1' }}/>
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis domain={[0,100]} stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} unit="%"/>
              <Bar dataKey="attendance" fill="var(--brand-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
         </ResponsiveContainer>
      </div>
      
      <div>
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-4">Subject-wise Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSubjects.map(subject => (
            <SubjectCard key={subject.id} subject={subject} />
          ))}
        </div>
        {filteredSubjects.length === 0 && <p className="text-center text-slate-500 dark:text-slate-400 py-8">No subjects found.</p>}
      </div>
    </div>
  );
};

export default DashboardView;
