
import React, { useState, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Subject } from '../types';

interface SubjectFormProps {
  existingSubject?: Subject | null;
  onClose: () => void;
}

const SubjectForm: React.FC<SubjectFormProps> = ({ existingSubject, onClose }) => {
  const { subjects, setSubjects } = useContext(AppContext);
  const [name, setName] = useState(existingSubject?.name || '');
  const [criteria, setCriteria] = useState(existingSubject?.criteria || 75);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (existingSubject) {
      setSubjects(subjects.map(s => s.id === existingSubject.id ? { ...s, name, criteria } : s));
    } else {
      setSubjects([...subjects, { id: crypto.randomUUID(), name, criteria }]);
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Subject Name</label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g., Data Structures"
          className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md"
          required
        />
      </div>
      <div>
        <label htmlFor="criteria" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Attendance Criteria (%)</label>
        <input
          id="criteria"
          type="number"
          min="0"
          max="100"
          value={criteria}
          onChange={e => setCriteria(Number(e.target.value))}
          className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md"
          required
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 dark:bg-slate-600 rounded-md hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
        <button type="submit" className="px-4 py-2 bg-brand-primary text-white rounded-md hover:bg-opacity-90">Save</button>
      </div>
    </form>
  );
};

export default SubjectForm;
