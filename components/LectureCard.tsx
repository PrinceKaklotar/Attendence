
import React, { useContext, useState, useEffect, forwardRef, useMemo } from 'react';
import { AppContext } from '../context/AppContext';
import { Lecture, AttendanceStatus } from '../types';
import { format } from 'date-fns';
import { Book, Clock, Check, X, Minus, Edit2, ChevronDown, ChevronUp } from 'lucide-react';

interface LectureCardProps {
  lecture: Lecture;
  date: Date;
}

const LectureCard = forwardRef<HTMLDivElement, LectureCardProps>(({ lecture, date }, ref) => {
  const { getSubjectById, attendance, setAttendance, getSubjectAttendanceStats } = useContext(AppContext);
  const [isExpanded, setIsExpanded] = useState(false);

  const subject = getSubjectById(lecture.subjectId);
  const dateStr = format(date, 'yyyy-MM-dd');
  const attendanceRecord = attendance[dateStr]?.[lecture.id];
  const stats = useMemo(() => getSubjectAttendanceStats(lecture.subjectId), [lecture.subjectId, getSubjectAttendanceStats, attendance]);
  
  const [notes, setNotes] = useState(attendanceRecord?.notes || '');
  
  const updateAttendance = (status: AttendanceStatus) => {
    const newAttendance = { ...attendance };
    if (!newAttendance[dateStr]) {
      newAttendance[dateStr] = {};
    }
    // If clicking the same status again, unmark it.
    if (newAttendance[dateStr][lecture.id]?.status === status) {
        delete newAttendance[dateStr][lecture.id];
    } else {
        newAttendance[dateStr][lecture.id] = { status, notes };
    }
    setAttendance(newAttendance);
  };
  
  const handleNoteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setNotes(e.target.value);
  }

  const handleNoteSave = () => {
    const newAttendance = { ...attendance };
    if (!newAttendance[dateStr]?.[lecture.id]) return; // Don't save notes if no status is set
    
    const status = newAttendance[dateStr][lecture.id].status;
    newAttendance[dateStr][lecture.id] = { ...newAttendance[dateStr][lecture.id], status, notes };
    setAttendance(newAttendance);
  }

  const [isCurrent, setIsCurrent] = useState(false);
  const [isPast, setIsPast] = useState(false);

  useEffect(() => {
    const checkTime = () => {
      const now = new Date();
      if (format(date, 'yyyy-MM-dd') !== format(now, 'yyyy-MM-dd')) {
        setIsCurrent(false);
        setIsPast(new Date(dateStr) < new Date(format(now, 'yyyy-MM-dd')));
        return;
      }
      const [startH, startM] = lecture.startTime.split(':').map(Number);
      const [endH, endM] = lecture.endTime.split(':').map(Number);
      const startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startH, startM);
      const endTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), endH, endM);
      
      setIsCurrent(now >= startTime && now <= endTime);
      setIsPast(now > endTime);
    };
    
    checkTime();
    const timer = setInterval(checkTime, 60000); // Check every minute
    return () => clearInterval(timer);
  }, [date, lecture.startTime, lecture.endTime, dateStr]);

  const borderClass = 
      attendanceRecord?.status === 'present' ? 'border-green-500' 
    : attendanceRecord?.status === 'absent' ? 'border-red-500'
    : attendanceRecord?.status === 'cancelled' ? 'border-slate-500'
    : 'border-transparent';

  const cardClasses = `p-4 bg-white dark:bg-slate-900 rounded-xl shadow-md transition-all duration-300 border-2
    ${isCurrent ? 'ring-2 ring-brand-primary scale-105' : ''}
    ${isPast ? 'opacity-60' : ''}
    ${borderClass}
  `;
  
  const getPercentageColor = (percentage: number, criteria: number) => {
    if (percentage >= criteria) return 'text-green-500';
    if (percentage >= criteria - 10) return 'text-yellow-500';
    return 'text-red-500';
  }

  return (
    <div ref={ref} className={cardClasses}>
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-3">
            <p className="font-bold text-lg flex items-center gap-2"><Book size={16}/> {subject?.name || 'Unknown Subject'}</p>
            {stats && (
                <span className={`text-sm font-bold ${getPercentageColor(stats.percentage, stats.criteria)}`}>
                    {stats.percentage.toFixed(1)}%
                </span>
            )}
          </div>
          <p className="text-slate-500 dark:text-slate-400 flex items-center gap-2"><Clock size={16}/> {lecture.startTime} - {lecture.endTime}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={() => updateAttendance('present')} className={`p-2 rounded-full transition-all ${attendanceRecord?.status === 'present' ? 'bg-green-500 text-white' : 'bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400 hover:bg-green-200'}`}><Check size={16}/></button>
          <button onClick={() => updateAttendance('absent')} className={`p-2 rounded-full transition-all ${attendanceRecord?.status === 'absent' ? 'bg-red-500 text-white' : 'bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-200'}`}><X size={16}/></button>
          <button onClick={() => updateAttendance('cancelled')} className={`p-2 rounded-full transition-all ${attendanceRecord?.status === 'cancelled' ? 'bg-slate-500 text-white' : 'bg-slate-200 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400 hover:bg-slate-300'}`}><Minus size={16}/></button>
        </div>
      </div>
       <div className="mt-3">
          <button onClick={() => setIsExpanded(!isExpanded)} className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
             {isExpanded ? 'Hide Details' : 'Show Details'} {isExpanded ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
          </button>
          {isExpanded && (
            <div className="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <p><strong>Type:</strong> {lecture.type}</p>
                {lecture.teacher && <p><strong>Teacher:</strong> {lecture.teacher}</p>}
                {lecture.room && <p><strong>Room:</strong> {lecture.room}</p>}
                <div className="mt-2">
                   <label className="font-semibold flex items-center gap-1.5"><Edit2 size={14}/> Notes</label>
                   <textarea
                     value={notes}
                     onChange={handleNoteChange}
                     onBlur={handleNoteSave}
                     placeholder="Add notes for this lecture..."
                     className="w-full mt-1 p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md focus:ring-brand-primary focus:border-brand-primary"
                     rows={2}
                   />
                </div>
            </div>
          )}
       </div>
    </div>
  );
});

export default LectureCard;
