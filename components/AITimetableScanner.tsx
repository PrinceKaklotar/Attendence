
import React, { useState, useRef, useContext } from 'react';
import { GoogleGenAI } from '@google/genai';
import { AppContext } from '../context/AppContext';
import { Subject, Timetable, Lecture, Day, LectureType } from '../types';
import { UploadCloud, Loader, AlertTriangle } from 'lucide-react';
import Modal from './Modal';

// Helper function to convert a File to a base64 string
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
};

const AITimetableScanner: React.FC = () => {
  const { subjects, setSubjects, timetable, setTimetable } = useContext(AppContext);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsModalOpen(true);
      setIsLoading(true);
      setError(null);
      try {
        const base64Image = await fileToBase64(file);
        await processImageWithAI(base64Image, file.type);
      } catch (err) {
        setError('Failed to read the image file. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
        // Reset file input to allow re-uploading the same file
        event.target.value = '';
      }
    }
  };
  
  const processImageWithAI = async (base64Image: string, mimeType: string) => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        
        const prompt = `
            Analyze the provided image of a college timetable. Extract all lecture information for each day of the week (Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday).

            For each lecture, identify:
            1.  'subjectName': The name of the subject.
            2.  'startTime': The start time in strict "HH:mm" 24-hour format.
            3.  'endTime': The end time in strict "HH:mm" 24-hour format.
            4.  'type': The type of lecture (e.g., "Lecture", "Lab", "Tutorial"). Default to "Lecture" if unsure.
            5.  'teacher': (Optional) The name of the teacher.
            6.  'room': (Optional) The room or lab number.

            Return the response as a single, clean JSON object with no extra text, markdown, or explanations. The JSON object should have days of the week as keys. Each key's value should be an array of lecture objects.

            Example of the required JSON format:
            {
              "Monday": [
                {
                  "subjectName": "Data Structures",
                  "startTime": "09:00",
                  "endTime": "10:00",
                  "type": "Lecture",
                  "teacher": "Prof. Smith",
                  "room": "CS-101"
                }
              ],
              "Tuesday": [],
              "Wednesday": [
                 {
                  "subjectName": "Operating Systems",
                  "startTime": "10:00",
                  "endTime": "12:00",
                  "type": "Lab",
                  "teacher": "Dr. Jane",
                  "room": "Lab 3"
                }
              ]
            }
        `;

        const imagePart = { inlineData: { data: base64Image, mimeType } };
        const textPart = { text: prompt };

        const response = await ai.models.generateContent({
             model: 'gemini-3-pro-preview',
             contents: { parts: [imagePart, textPart] },
        });

        if (!response.text) {
             throw new Error('AI returned an empty response.');
        }

        const cleanedJson = response.text.replace(/```json\n?/, '').replace(/```$/, '').trim();
        // FIX: Add parentheses around the intersection type to correctly define an array of objects.
        const aiTimetable = JSON.parse(cleanedJson) as Record<Day, (Omit<Lecture, 'id' | 'subjectId'> & { subjectName: string })[]>;

        updateStateFromAI(aiTimetable);

    } catch (err) {
      console.error("AI processing failed:", err);
      setError("Could not understand the timetable from the image. Please try a clearer picture or add lectures manually.");
    }
  };

  // FIX: Add parentheses around the intersection type to correctly define an array of objects.
  const updateStateFromAI = (aiTimetable: Record<Day, (Omit<Lecture, 'id' | 'subjectId'> & { subjectName: string })[]>) => {
    const existingSubjects = [...subjects];
    const newSubjects: Subject[] = [];
    const subjectNameMap = new Map<string, string>();

    // Create a map of existing subjects
    existingSubjects.forEach(s => subjectNameMap.set(s.name.toLowerCase(), s.id));

    // Identify new subjects that need to be created
    for (const day in aiTimetable) {
        aiTimetable[day as Day].forEach(lecture => {
            if (lecture.subjectName && !subjectNameMap.has(lecture.subjectName.toLowerCase())) {
                const newSub = { id: crypto.randomUUID(), name: lecture.subjectName, criteria: 75 };
                newSubjects.push(newSub);
                subjectNameMap.set(newSub.name.toLowerCase(), newSub.id); // Add to map to avoid duplicates within the same scan
            }
        });
    }

    // Build the new timetable with correct subject IDs
    const newTimetable: Timetable = { ...timetable };
    for (const day in aiTimetable) {
        newTimetable[day as Day] = aiTimetable[day as Day].map((aiLecture): Lecture | null => {
            const subjectId = subjectNameMap.get(aiLecture.subjectName.toLowerCase());
            if (!subjectId) return null; // Should not happen
            // FIX: Explicitly type the returned object as Lecture to avoid type predicate errors with crypto.randomUUID() inference.
            return {
                id: crypto.randomUUID(),
                subjectId: subjectId,
                startTime: aiLecture.startTime,
                endTime: aiLecture.endTime,
                type: aiLecture.type as LectureType, // ensure type safety
                teacher: aiLecture.teacher,
                room: aiLecture.room,
            };
        }).filter((l): l is Lecture => l !== null);
    }
    
    // Update context state
    if (newSubjects.length > 0) {
        setSubjects(prev => [...prev, ...newSubjects]);
    }
    setTimetable(newTimetable);
  };
  
  const closeModal = () => setIsModalOpen(false);

  return (
    <>
      <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
      <button onClick={handleButtonClick} className="flex items-center gap-2 px-4 py-2 bg-brand-secondary text-white rounded-lg hover:bg-opacity-90 transition-all font-medium">
        <UploadCloud size={18} /> Scan with AI
      </button>

      <Modal isOpen={isModalOpen} onClose={closeModal} title="AI Timetable Scanner">
        {isLoading && (
            <div className="flex flex-col items-center justify-center p-8 text-center">
                <Loader className="animate-spin text-brand-primary mb-4" size={40}/>
                <h3 className="font-bold text-lg">Analyzing Timetable...</h3>
                <p className="text-slate-500 dark:text-slate-400">The AI is reading your schedule. This might take a moment.</p>
            </div>
        )}
        {error && (
            <div className="flex flex-col items-center justify-center p-8 text-center">
                <AlertTriangle className="text-red-500 mb-4" size={40}/>
                <h3 className="font-bold text-lg text-red-500">Analysis Failed</h3>
                <p className="text-slate-500 dark:text-slate-400">{error}</p>
                <button onClick={closeModal} className="mt-4 px-4 py-2 bg-slate-200 dark:bg-slate-700 rounded-lg">Close</button>
            </div>
        )}
        {!isLoading && !error && (
             <div className="flex flex-col items-center justify-center p-8 text-center">
                <CheckCircle className="text-green-500 mb-4" size={40}/>
                <h3 className="font-bold text-lg text-green-500">Scan Complete!</h3>
                <p className="text-slate-500 dark:text-slate-400">Your timetable has been updated based on the image.</p>
                <button onClick={closeModal} className="mt-4 px-4 py-2 bg-brand-primary text-white rounded-lg">Great!</button>
            </div>
        )}
      </Modal>
    </>
  );
};
// Add CheckCircle to lucide imports if not present, but for now just use text.
const CheckCircle = (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>

export default AITimetableScanner;
