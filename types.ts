
export interface Surah {
  number: number;
  name: string;
  englishName: string;
  ayahCount: number;
  juz: number;
}

export interface Juz {
  number: number;
  surahs: Surah[];
}

export interface ProgressState {
  [surahNumber: number]: number[]; // Array of ayah indices (1-indexed)
}

export interface Habit {
  id: string;
  name: string;
  completions: { [day: number]: boolean };
}

export type AppSection = 'quran' | 'habits' | 'study';

export interface HabitSettings {
  days: number;
}

export interface StudyTopic {
  id: string;
  name: string;
  completed: boolean;
  rev1: boolean;
  rev2: boolean;
  notes: boolean;
}

export interface StudySection {
  id: string;
  name: string;
  topics: StudyTopic[];
}

export interface StudySubject {
  id: string;
  name: string;
  sections: StudySection[];
}

export interface StudyModule {
  id: string;
  name: string;
  subjects: StudySubject[];
}
