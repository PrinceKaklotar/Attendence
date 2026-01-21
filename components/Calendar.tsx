
import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isSameDay, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  holidays: Date[];
}

const Calendar: React.FC<CalendarProps> = ({ selectedDate, onDateSelect, holidays }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const start = startOfMonth(currentMonth);
  const end = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start, end });
  const startingDayIndex = getDay(start);

  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700">
      <div className="flex justify-between items-center mb-4">
        <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"><ChevronLeft size={20} /></button>
        <h3 className="font-semibold">{format(currentMonth, 'MMMM yyyy')}</h3>
        <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"><ChevronRight size={20} /></button>
      </div>
      <div className="grid grid-cols-7 gap-y-2 text-center text-sm">
        {weekDays.map(day => <div key={day} className="font-medium text-slate-500 dark:text-slate-400">{day}</div>)}
        {Array.from({ length: startingDayIndex }).map((_, i) => <div key={`empty-${i}`}></div>)}
        {daysInMonth.map(day => {
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentDay = isToday(day);
          const isHoliday = holidays.some(h => isSameDay(day, h));
          
          let dayClasses = 'w-9 h-9 flex items-center justify-center rounded-full cursor-pointer transition-colors ';
          if (isSelected) {
            dayClasses += 'bg-brand-primary text-white font-bold';
          } else if (isCurrentDay) {
            dayClasses += 'bg-brand-secondary/20 text-brand-secondary font-bold';
          } else if (isHoliday) {
              dayClasses += 'bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-400';
          } else {
            dayClasses += 'hover:bg-slate-100 dark:hover:bg-slate-700';
          }

          return (
            <div key={day.toString()} onClick={() => onDateSelect(day)} className={dayClasses}>
              {format(day, 'd')}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Calendar;
