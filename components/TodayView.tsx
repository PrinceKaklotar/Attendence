
import React, { useState, useContext, useEffect, useRef } from 'react';
import { AppContext } from '../context/AppContext';
import { format, getDay, isToday, isWeekend } from 'date-fns';
import Calendar from './Calendar';
import LectureCard from './LectureCard';
import NoLectures from './NoLectures';
import Modal from './Modal';
import LectureForm from './LectureForm';
import Countdown from './Countdown';
import { ChevronDown, Calendar as CalendarIcon } from 'lucide-react';
import { Day, Lecture } from '../types';

const TodayView: React.FC = () => {
  const { timetable, holidays } = useContext(AppContext);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const currentLectureRef = useRef<HTMLDivElement>(null);

  const dayMap: Day[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeek = dayMap[getDay(selectedDate)];
  const lectures = (timetable[dayOfWeek] || []).sort((a, b) => a.startTime.localeCompare(b.startTime));

  const isHoliday = holidays.some(h => h.date === format(selectedDate, 'yyyy-MM-dd'));
  const isOffDay = isWeekend(selectedDate) || isHoliday;

  const now = new Date();
  const scrollTargetIndex = isToday(selectedDate)
    ? lectures.findIndex(l => {
        const [endH, endM] = l.endTime.split(':').map(Number);
        const endTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), endH, endM);
        return now <= endTime;
      })
    : -1;

  useEffect(() => {
    if (currentLectureRef.current) {
      setTimeout(() => {
        currentLectureRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 100);
    }
  }, [selectedDate, lectures.length]);
  
  const handleDateSelect = (date: Date) => {
      setSelectedDate(date);
      setShowCalendar(false);
  };

  const openAddModal = () => setIsModalOpen(true);

  return (
    <div className="space-y-6">
       <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-auto sm:flex-grow">
          <button 
            onClick={() => setShowCalendar(!showCalendar)}
            className="flex items-center justify-between w-full p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm text-lg font-semibold"
          >
            <div className="flex items-center gap-2">
              <CalendarIcon className="text-brand-primary" size={22}/>
              <span>{isToday(selectedDate) ? 'Today' : format(selectedDate, 'EEEE, d MMMM')}</span>
            </div>
            <ChevronDown className={`transition-transform ${showCalendar ? 'rotate-180' : ''}`} size={20}/>
          </button>
          {showCalendar && (
            <div className="absolute top-full mt-2 w-full sm:w-96 z-10">
              <Calendar
                  selectedDate={selectedDate}
                  onDateSelect={handleDateSelect}
                  holidays={holidays.map(h => new Date(h.date.replace(/-/g, '/')))}
              />
            </div>
          )}
        </div>
        <Countdown lectures={lectures} date={selectedDate} />
      </div>

      {isOffDay ? (
        <NoLectures 
            isOffDay={true} 
            holidayName={isHoliday ? holidays.find(h => h.date === format(selectedDate, 'yyyy-MM-dd'))?.name : undefined}
        />
      ) : lectures.length > 0 ? (
        <div className="space-y-4">
          {lectures.map((lecture, index) => (
            <LectureCard
              key={lecture.id}
              lecture={lecture}
              date={selectedDate}
              ref={index === scrollTargetIndex ? currentLectureRef : null}
            />
          ))}
        </div>
      ) : (
        <NoLectures isOffDay={false} onAddLecture={openAddModal} />
      )}
       <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Add Lecture for ${dayOfWeek}s`}>
          <LectureForm 
            day={dayOfWeek} 
            onClose={() => setIsModalOpen(false)} 
          />
       </Modal>
    </div>
  );
};

export default TodayView;
