
import React, { useState, useEffect } from 'react';
import { Lecture } from '../types';
import { format, isToday } from 'date-fns';
import { Clock } from 'lucide-react';

interface CountdownProps {
  lectures: Lecture[];
  date: Date;
}

const Countdown: React.FC<CountdownProps> = ({ lectures, date }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [nextLecture, setNextLecture] = useState<Lecture | null>(null);

  useEffect(() => {
    if (!isToday(date)) {
        setNextLecture(null);
        setTimeLeft('');
        return;
    }
    
    const interval = setInterval(() => {
      const now = new Date();
      
      const upcomingLecture = lectures.find(l => {
        const [startH, startM] = l.startTime.split(':').map(Number);
        const startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startH, startM);
        return startTime > now;
      });

      if (upcomingLecture) {
        setNextLecture(upcomingLecture);
        const [startH, startM] = upcomingLecture.startTime.split(':').map(Number);
        const startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startH, startM);
        const diff = startTime.getTime() - now.getTime();
        
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        setTimeLeft(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
      } else {
        setNextLecture(null);
        setTimeLeft('');
      }
    }, 1000);
    
    return () => clearInterval(interval);

  }, [lectures, date]);

  if (!nextLecture || !timeLeft) {
    return null;
  }

  return (
    <div className="w-full sm:w-auto p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm flex items-center justify-center gap-3">
        <Clock className="text-brand-secondary" size={20}/>
        <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Next lecture in</p>
            <p className="font-bold text-lg">{timeLeft}</p>
        </div>
    </div>
  );
};

export default Countdown;
