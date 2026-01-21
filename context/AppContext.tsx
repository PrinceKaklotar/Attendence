
import React, { createContext, ReactNode, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Timetable, Subject, Attendance, Holiday, Day, Lecture } from '../types';
import { format, eachDayOfInterval, isSameDay, getDay } from 'date-fns';

type View = 'today' | 'timetable' | 'dashboard' | 'settings';

interface AppContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeView: View;
  setActiveView: React.Dispatch<React.SetStateAction<View>>;
  timetable: Timetable;
  setTimetable: React.Dispatch<React.SetStateAction<Timetable>>;
  subjects: Subject[];
  setSubjects: React.Dispatch<React.SetStateAction<Subject[]>>;
  attendance: Attendance;
  setAttendance: React.Dispatch<React.SetStateAction<Attendance>>;
  holidays: Holiday[];
  setHolidays: React.Dispatch<React.SetStateAction<Holiday[]>>;
  semesterStart: string;
  setSemesterStart: React.Dispatch<React.SetStateAction<string>>;
  semesterEnd: string;
  setSemesterEnd: React.Dispatch<React.SetStateAction<string>>;
  getSubjectById: (id: string) => Subject | undefined;
  getSubjectAttendanceStats: (subjectId: string) => SubjectStats;
}

export interface SubjectStats {
  total: number;
  present: number;
  absent: number;
  cancelled: number;
  percentage: number;
  bunkSafe: number;
  mustAttend: number;
  subjectName: string;
  criteria: number;
}

const defaultTimetable: Timetable = {
  Monday: [], Tuesday: [], Wednesday: [], Thursday: [], Friday: [], Saturday: [], Sunday: [],
};

const defaultSubjects: Subject[] = [];
const defaultAttendance: Attendance = {};
const defaultHolidays: Holiday[] = [];

export const AppContext = createContext<AppContextType>({} as AppContextType);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'light');
  const [activeView, setActiveView] = useState<View>('today');
  const [timetable, setTimetable] = useLocalStorage<Timetable>('timetable', defaultTimetable);
  const [subjects, setSubjects] = useLocalStorage<Subject[]>('subjects', defaultSubjects);
  const [attendance, setAttendance] = useLocalStorage<Attendance>('attendance', defaultAttendance);
  const [holidays, setHolidays] = useLocalStorage<Holiday[]>('holidays', defaultHolidays);
  const [semesterStart, setSemesterStart] = useLocalStorage<string>('semesterStart', format(new Date(), 'yyyy-MM-dd'));
  const [semesterEnd, setSemesterEnd] = useLocalStorage<string>('semesterEnd', format(new Date(new Date().setMonth(new Date().getMonth() + 4)), 'yyyy-MM-dd'));
  
  const toggleTheme = () => setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  const getSubjectById = (id: string) => subjects.find(s => s.id === id);

  const getSubjectAttendanceStats = (subjectId: string): SubjectStats => {
    const subject = getSubjectById(subjectId);
    if (!subject) {
      return { total: 0, present: 0, absent: 0, cancelled: 0, percentage: 0, bunkSafe: 0, mustAttend: 0, subjectName: 'Unknown', criteria: 75 };
    }

    let present = 0, absent = 0, cancelled = 0, total = 0;

    const start = new Date(semesterStart);
    const end = new Date() > new Date(semesterEnd) ? new Date(semesterEnd) : new Date();

    if (start > end) {
        return { total: 0, present: 0, absent: 0, cancelled: 0, percentage: 0, bunkSafe: 0, mustAttend: 0, subjectName: subject.name, criteria: subject.criteria };
    }

    const dayMap: Day[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const holidayDates = holidays.map(h => h.date);

    const dateRange = eachDayOfInterval({ start, end });

    for (const date of dateRange) {
        const dateStr = format(date, 'yyyy-MM-dd');
        const dayOfWeek = dayMap[getDay(date)];
        const isHoliday = holidayDates.includes(dateStr);

        if (isHoliday) continue;
        
        const lecturesForDay = timetable[dayOfWeek] || [];
        const subjectLecturesToday = lecturesForDay.filter(l => l.subjectId === subjectId);

        for (const lecture of subjectLecturesToday) {
            total++;
            const record = attendance[dateStr]?.[lecture.id];
            if (record) {
                if (record.status === 'present') present++;
                else if (record.status === 'absent') absent++;
                else if (record.status === 'cancelled') cancelled++;
            }
        }
    }

    const conducted = present + absent;
    const percentage = conducted > 0 ? (present / conducted) * 100 : 0;
    
    let bunkSafe = 0;
    let mustAttend = 0;
    const criteria = subject.criteria;
    
    if (percentage >= criteria) {
        // (present / (conducted + X)) * 100 >= criteria
        // X <= (present * 100 / criteria) - conducted
        bunkSafe = Math.floor((present * 100 / criteria) - conducted);
    } else {
        // ((present + Y) / (conducted + Y)) * 100 >= criteria
        // Y >= (conducted * criteria - 100 * present) / (100 - criteria)
        if (100 - criteria > 0) {
            mustAttend = Math.ceil((conducted * criteria - 100 * present) / (100 - criteria));
        }
    }
    
    return {
      total: total,
      present: present,
      absent: absent,
      cancelled: cancelled,
      percentage: percentage,
      bunkSafe: bunkSafe,
      mustAttend: mustAttend,
      subjectName: subject.name,
      criteria: subject.criteria,
    };
  };

  const value = {
    theme, toggleTheme,
    activeView, setActiveView,
    timetable, setTimetable,
    subjects, setSubjects,
    attendance, setAttendance,
    holidays, setHolidays,
    semesterStart, setSemesterStart,
    semesterEnd, setSemesterEnd,
    getSubjectById,
    getSubjectAttendanceStats,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
