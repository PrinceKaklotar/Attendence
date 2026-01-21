
import React from 'react';
import { PartyPopper, Plus } from 'lucide-react';

interface NoLecturesProps {
  holidayName?: string;
  onAddLecture?: () => void;
  isOffDay: boolean;
}

const NoLectures: React.FC<NoLecturesProps> = ({ holidayName, onAddLecture, isOffDay }) => {
  const message = holidayName ? holidayName : (isOffDay ? 'No Lectures Today!' : 'No Lectures Scheduled');
  const subMessage = holidayName ? `It's a holiday. Enjoy your day!` : (isOffDay ? 'Enjoy your day off!' : 'Get started by adding a lecture to your timetable.');

  return (
    <div className="flex flex-col items-center justify-center text-center p-8 mt-8 bg-gradient-to-br from-white to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-2xl shadow-lg">
      <div className="p-4 bg-brand-primary/10 rounded-full mb-4">
        <PartyPopper size={48} className="text-brand-primary" />
      </div>
      <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
        {message} {isOffDay ? '🎉' : ''}
      </h2>
      <p className="text-slate-500 dark:text-slate-400 mt-2">
        {subMessage}
      </p>
      {!isOffDay && onAddLecture && (
        <button
          onClick={onAddLecture}
          className="mt-6 flex items-center gap-2 px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-opacity-90 transition-all font-medium"
        >
          <Plus size={18} /> Add Lecture
        </button>
      )}
    </div>
  );
};

export default NoLectures;
