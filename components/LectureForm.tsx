
import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Day, Lecture, LectureType } from '../types';
import { LECTURE_TYPES } from '../constants';
import { AlertTriangle } from 'lucide-react';

interface LectureFormProps {
  day: Day;
  existingLecture?: Lecture;
  onClose: () => void;
}

const LectureForm: React.FC<LectureFormProps> = ({ day, existingLecture, onClose }) => {
  const { subjects, timetable, setTimetable, setActiveView } = useContext(AppContext);
  
  const [formData, setFormData] = useState<Omit<Lecture, 'id'>>({
    subjectId: existingLecture?.subjectId || (subjects.length > 0 ? subjects[0].id : ''),
    startTime: existingLecture?.startTime || '09:00',
    endTime: existingLecture?.endTime || '10:00',
    type: existingLecture?.type || LectureType.Lecture,
    teacher: existingLecture?.teacher || '',
    room: existingLecture?.room || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGoToSettings = () => {
    onClose();
    setActiveView('settings');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (subjects.length === 0) {
      alert('Please create a subject first!');
      return;
    }
    
    const newLecture: Lecture = {
      id: existingLecture?.id || crypto.randomUUID(),
      ...formData,
    };
    
    const newTimetable = { ...timetable };
    const dayLectures = newTimetable[day] ? [...newTimetable[day]] : [];

    if (existingLecture) {
      const index = dayLectures.findIndex(l => l.id === existingLecture.id);
      dayLectures[index] = newLecture;
    } else {
      dayLectures.push(newLecture);
    }
    
    newTimetable[day] = dayLectures;
    setTimetable(newTimetable);
    onClose();
  };

  if (subjects.length === 0) {
    return (
      <div className="text-center p-4">
        <AlertTriangle className="mx-auto text-yellow-500 mb-4" size={40} />
        <h3 className="font-bold text-lg mb-2">No Subjects Found</h3>
        <p className="text-slate-500 dark:text-slate-400 mb-6">You need to add a subject before you can schedule a lecture.</p>
        <button
          onClick={handleGoToSettings}
          className="w-full px-4 py-2.5 bg-brand-primary text-white rounded-lg hover:bg-opacity-90 font-semibold"
        >
          Go to Settings to Add a Subject
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Subject</label>
        <select name="subjectId" value={formData.subjectId} onChange={handleChange} className="w-full p-2.5 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none" required>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Start Time</label>
            <input type="time" name="startTime" value={formData.startTime} onChange={handleChange} className="w-full p-2.5 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none" required/>
        </div>
        <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">End Time</label>
            <input type="time" name="endTime" value={formData.endTime} onChange={handleChange} className="w-full p-2.5 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none" required/>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Type</label>
        <select name="type" value={formData.type} onChange={handleChange} className="w-full p-2.5 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none">
            {LECTURE_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Teacher (Optional)</label>
        <input type="text" name="teacher" placeholder="Prof. Smith" value={formData.teacher} onChange={handleChange} className="w-full p-2.5 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none"/>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Room (Optional)</label>
        <input type="text" name="room" placeholder="Room 101" value={formData.room} onChange={handleChange} className="w-full p-2.5 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none"/>
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <button type="button" onClick={onClose} className="px-5 py-2.5 bg-slate-200 dark:bg-slate-600/50 text-slate-800 dark:text-slate-200 font-semibold rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600/80 transition-colors">Cancel</button>
        <button type="submit" className="px-5 py-2.5 bg-brand-primary text-white font-semibold rounded-lg hover:bg-opacity-90 transition-colors">Save</button>
      </div>
    </form>
  );
};

export default LectureForm;
