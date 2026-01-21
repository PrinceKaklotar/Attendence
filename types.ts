
export type Day = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export enum LectureType {
  Lecture = 'Lecture',
  Lab = 'Lab',
  Tutorial = 'Tutorial',
}

export interface Lecture {
  id: string;
  subjectId: string;
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  type: LectureType;
  teacher?: string;
  room?: string;
}

export type Timetable = {
  [key in Day]?: Lecture[];
};

export interface Subject {
  id: string;
  name: string;
  criteria: number; // in percentage, e.g., 75
}

export type AttendanceStatus = 'present' | 'absent' | 'cancelled';

export interface AttendanceRecord {
  status: AttendanceStatus;
  notes?: string;
}

export type Attendance = {
  [date: string]: { // "yyyy-MM-dd"
    [lectureId: string]: AttendanceRecord;
  };
};

export type Holiday = {
    date: string; // "yyyy-MM-dd"
    name: string;
}
