
import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { DAYS_OF_WEEK } from '../constants';
import { Day, Lecture } from '../types';
import { Plus, Edit, Trash2, Book, Clock, User, MapPin } from 'lucide-react';
import Modal from './Modal';
import LectureForm from './LectureForm';
import AITimetableScanner from './AITimetableScanner';

const TimetableView: React.FC = () => {
  const { timetable, setTimetable, subjects, getSubjectById } = useContext(AppContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLecture, setEditingLecture] = useState<{ day: Day; lecture: Lecture } | null>(null);
  const [selectedDay, setSelectedDay] = useState<Day>('Monday');

  const openAddModal = (day: Day) => {
    setSelectedDay(day);
    setEditingLecture(null);
    setIsModalOpen(true);
  };

  const openEditModal = (day: Day, lecture: Lecture) => {
    setSelectedDay(day);
    setEditingLecture({ day, lecture });
    setIsModalOpen(true);
  };

  const handleDelete = (day: Day, lectureId: string) => {
    if (window.confirm('Are you sure you want to delete this lecture?')) {
      const newTimetable = { ...timetable };
      newTimetable[day] = (newTimetable[day] || []).filter(l => l.id !== lectureId);
      setTimetable(newTimetable);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Weekly Timetable</h2>
        <AITimetableScanner />
      </div>

      {DAYS_OF_WEEK.map(day => (
        <div key={day} className="bg-white dark:bg-slate-900 p-4 rounded-xl shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-brand-primary">{day}</h3>
            <button
              onClick={() => openAddModal(day)}
              className="flex items-center gap-2 px-3 py-1.5 bg-brand-primary text-white rounded-lg hover:bg-opacity-90 transition-all text-sm font-medium"
            >
              <Plus size={16} /> Add Lecture
            </button>
          </div>
          <div className="space-y-3">
            {(timetable[day] || []).sort((a,b) => a.startTime.localeCompare(b.startTime)).map(lecture => {
                const subject = getSubjectById(lecture.subjectId);
                return (
                    <div key={lecture.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2"><Book size={14}/> {subject?.name || 'Unknown Subject'}</p>
                                <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2"><Clock size={14}/> {lecture.startTime} - {lecture.endTime}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => openEditModal(day, lecture)} className="p-1.5 text-slate-500 hover:text-blue-500"><Edit size={16}/></button>
                                <button onClick={() => handleDelete(day, lecture.id)} className="p-1.5 text-slate-500 hover:text-red-500"><Trash2 size={16}/></button>
                            </div>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 space-y-1 pl-1">
                           <p className="font-medium">{lecture.type}</p>
                           {lecture.teacher && <p className="flex items-center gap-2"><User size={12}/> {lecture.teacher}</p>}
                           {lecture.room && <p className="flex items-center gap-2"><MapPin size={12}/> {lecture.room}</p>}
                        </div>
                    </div>
                );
            })}
            {(timetable[day] || []).length === 0 && (
                <p className="text-slate-400 dark:text-slate-500 text-center py-4">No lectures scheduled.</p>
            )}
          </div>
        </div>
      ))}
       <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingLecture ? 'Edit Lecture' : 'Add Lecture'}>
          <LectureForm 
            day={selectedDay} 
            existingLecture={editingLecture?.lecture} 
            onClose={() => setIsModalOpen(false)} 
          />
       </Modal>
    </div>
  );
};

export default TimetableView;
