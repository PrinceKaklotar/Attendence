
import React, { useContext, useMemo } from 'react';
import { AppContext } from '../context/AppContext';
import { Subject } from '../types';
import { TrendingUp, TrendingDown, ShieldCheck, AlertTriangle } from 'lucide-react';

interface SubjectCardProps {
  subject: Subject;
}

const SubjectCard: React.FC<SubjectCardProps> = ({ subject }) => {
  const { getSubjectAttendanceStats } = useContext(AppContext);
  const stats = useMemo(() => getSubjectAttendanceStats(subject.id), [subject.id, getSubjectAttendanceStats]);

  const percentage = stats.percentage;
  let progressBarColor = 'bg-red-500';
  if (percentage >= subject.criteria) {
    progressBarColor = 'bg-green-500';
  } else if (percentage >= subject.criteria - 10) {
    progressBarColor = 'bg-yellow-500';
  }

  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-md flex flex-col justify-between">
      <div>
        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{stats.subjectName}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">Criteria: {stats.criteria}%</p>
        
        <div className="my-4">
            <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium">Attendance</span>
                <span className={`font-bold ${progressBarColor.replace('bg-', 'text-')}`}>{percentage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                <div className={`${progressBarColor} h-2.5 rounded-full`} style={{ width: `${Math.min(percentage, 100)}%` }}></div>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm text-center">
            <div className="bg-green-100 dark:bg-green-900 p-2 rounded-md">
                <p className="font-bold text-green-700 dark:text-green-300">{stats.present}</p>
                <p className="text-green-600 dark:text-green-400">Present</p>
            </div>
            <div className="bg-red-100 dark:bg-red-900 p-2 rounded-md">
                <p className="font-bold text-red-700 dark:text-red-300">{stats.absent}</p>
                <p className="text-red-600 dark:text-red-400">Absent</p>
            </div>
             <div className="bg-slate-100 dark:bg-slate-700 p-2 rounded-md col-span-2">
                <p className="font-bold text-slate-700 dark:text-slate-300">{stats.present + stats.absent}</p>
                <p className="text-slate-600 dark:text-slate-400">Total Conducted</p>
            </div>
        </div>
      </div>
      
      <div className="mt-4">
        {percentage >= subject.criteria ? (
          <div className="bg-green-50 dark:bg-green-900/50 text-green-700 dark:text-green-300 p-3 rounded-lg flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 flex-shrink-0 mt-0.5" />
            <p className="text-sm">You are safe! You can bunk <strong className="font-bold">{stats.bunkSafe}</strong> more lecture{stats.bunkSafe !== 1 ? 's' : ''}. 😎</p>
          </div>
        ) : (
          <div className="bg-red-50 dark:bg-red-900/50 text-red-700 dark:text-red-300 p-3 rounded-lg flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-0.5" />
            <p className="text-sm">Danger zone! You must attend the next <strong className="font-bold">{stats.mustAttend}</strong> lecture{stats.mustAttend !== 1 ? 's' : ''}. ⚠️</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubjectCard;
