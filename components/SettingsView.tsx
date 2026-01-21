
import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Subject, Holiday } from '../types';
import { Plus, Edit, Trash2 } from 'lucide-react';
import Modal from './Modal';
import SubjectForm from './SubjectForm';

const SettingsView: React.FC = () => {
  const {
    subjects, setSubjects,
    holidays, setHolidays,
    semesterStart, setSemesterStart,
    semesterEnd, setSemesterEnd
  } = useContext(AppContext);

  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  
  const [newHoliday, setNewHoliday] = useState({ date: '', name: '' });

  const openAddSubjectModal = () => {
    setEditingSubject(null);
    setIsSubjectModalOpen(true);
  };

  const openEditSubjectModal = (subject: Subject) => {
    setEditingSubject(subject);
    setIsSubjectModalOpen(true);
  };

  const handleDeleteSubject = (subjectId: string) => {
    if (window.confirm('Are you sure? This will remove the subject and might affect your timetable.')) {
      setSubjects(subjects.filter(s => s.id !== subjectId));
    }
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (newHoliday.date && newHoliday.name && !holidays.some(h => h.date === newHoliday.date)) {
        setHolidays([...holidays, newHoliday].sort((a,b) => a.date.localeCompare(b.date)));
        setNewHoliday({ date: '', name: '' });
    }
  };
  
  const handleDeleteHoliday = (date: string) => {
    setHolidays(holidays.filter(h => h.date !== date));
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Settings</h2>

      {/* Subjects Management */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Subjects & Criteria</h3>
          <button onClick={openAddSubjectModal} className="flex items-center gap-2 px-3 py-1.5 bg-brand-primary text-white rounded-lg hover:bg-opacity-90 transition-all text-sm font-medium">
            <Plus size={16} /> Add Subject
          </button>
        </div>
        <div className="space-y-2">
          {subjects.map(subject => (
            <div key={subject.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
              <div>
                <p className="font-semibold">{subject.name}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Criteria: {subject.criteria}%</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => openEditSubjectModal(subject)} className="p-1.5 text-slate-500 hover:text-blue-500"><Edit size={16}/></button>
                <button onClick={() => handleDeleteSubject(subject.id)} className="p-1.5 text-slate-500 hover:text-red-500"><Trash2 size={16}/></button>
              </div>
            </div>
          ))}
          {subjects.length === 0 && <p className="text-slate-400 dark:text-slate-500 text-center py-4">No subjects added yet.</p>}
        </div>
      </div>
      
      {/* Semester Dates */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-md">
         <h3 className="text-xl font-semibold mb-4">Semester Dates</h3>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Start Date</label>
                <input type="date" value={semesterStart} onChange={e => setSemesterStart(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md"/>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">End Date</label>
                <input type="date" value={semesterEnd} onChange={e => setSemesterEnd(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md"/>
            </div>
         </div>
      </div>
      
      {/* Holidays Management */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-md">
         <h3 className="text-xl font-semibold mb-4">Holidays</h3>
         <form onSubmit={handleAddHoliday} className="flex items-end gap-2 mb-4">
            <div className="flex-grow">
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Holiday Name</label>
                <input type="text" value={newHoliday.name} onChange={e => setNewHoliday({...newHoliday, name: e.target.value})} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md" required/>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Date</label>
                <input type="date" value={newHoliday.date} onChange={e => setNewHoliday({...newHoliday, date: e.target.value})} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md" required/>
            </div>
            <button type="submit" className="px-3 py-2 bg-brand-primary text-white rounded-lg hover:bg-opacity-90 transition-all font-medium">Add</button>
         </form>
         <div className="space-y-2 max-h-60 overflow-y-auto">
             {holidays.map(holiday => (
                 <div key={holiday.date} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <p>{holiday.name} <span className="text-sm text-slate-500 dark:text-slate-400">({holiday.date})</span></p>
                    <button onClick={() => handleDeleteHoliday(holiday.date)} className="p-1.5 text-slate-500 hover:text-red-500"><Trash2 size={16}/></button>
                 </div>
             ))}
         </div>
      </div>
      
      <Modal isOpen={isSubjectModalOpen} onClose={() => setIsSubjectModalOpen(false)} title={editingSubject ? 'Edit Subject' : 'Add Subject'}>
        <SubjectForm existingSubject={editingSubject} onClose={() => setIsSubjectModalOpen(false)} />
      </Modal>
    </div>
  );
};

export default SettingsView;
