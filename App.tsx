
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { SURAHS } from './data';
import { ProgressState, Surah, Habit, AppSection, HabitSettings, StudyModule, StudySubject, StudyTopic, StudySection } from './types';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  LineChart, Line, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { 
  CheckSquare, Square, X, CheckCircle2, History,
  LayoutDashboard, BookOpen, ListTodo, Plus, Trash2, 
  Download, Moon, Sun, Edit2, Check, GraduationCap,
  ChevronRight, MoreVertical, FolderPlus, FileText,
  RefreshCw, ClipboardList
} from 'lucide-react';

// --- Utility Components ---

const GoldenQuran = () => (
  <div className="relative w-32 h-32 flex items-center justify-center animate-floating">
    <div className="absolute inset-0 bg-yellow-400 opacity-20 blur-3xl rounded-full"></div>
    <svg viewBox="0 0 24 24" className="w-24 h-24 fill-current shiny-gold" xmlns="http://www.w3.org/2000/svg">
       <path d="M19 2H5C3.34 2 2 3.34 2 5V19C2 20.66 3.34 22 5 22H19C20.66 22 22 20.66 22 19V5C22 3.34 20.66 2 19 2ZM17 18H7V16H17V18ZM17 14H7V12H17V14ZM17 10H7V8H17V10Z" />
       <path d="M12 6L14 8L12 10L10 8L12 6Z" fill="#D4AF37" />
    </svg>
  </div>
);

const ProgressBar = ({ progress }: { progress: number }) => (
  <div className="w-full h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden mt-2">
    <div 
      className="h-full transition-all duration-500 ease-in-out progress-gradient"
      style={{ width: `${progress}%` }}
    />
  </div>
);

const TopicProgressCircle = ({ topic }: { topic: StudyTopic }) => {
  const count = [topic.completed, topic.rev1, topic.rev2, topic.notes].filter(Boolean).length;
  const percentage = (count / 4) * 100;
  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-6 h-6 flex-shrink-0">
      <svg className="w-full h-full -rotate-90">
        <circle
          cx="12"
          cy="12"
          r={radius}
          stroke="currentColor"
          strokeWidth="3"
          fill="transparent"
          className="text-slate-100 dark:text-slate-800"
        />
        <circle
          cx="12"
          cy="12"
          r={radius}
          stroke="currentColor"
          strokeWidth="3"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-emerald-500 transition-all duration-500"
        />
      </svg>
    </div>
  );
};

// --- Qur'an Sub-components ---

interface AyahModalProps {
  surah: Surah;
  memorized: number[];
  onToggleAyah: (ayahIndex: number) => void;
  onSelectAll: () => void;
  onClose: () => void;
}

const AyahModal: React.FC<AyahModalProps> = ({ surah, memorized, onToggleAyah, onSelectAll, onClose }) => {
  const allSelected = memorized.length === surah.ayahCount;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="p-6 border-b dark:border-slate-700 flex justify-between items-center bg-emerald-50 dark:bg-emerald-900/30">
          <div>
            <h2 className="text-2xl font-bold text-emerald-900 dark:text-emerald-400 quran-font">{surah.name}</h2>
            <p className="text-emerald-700 dark:text-emerald-500 font-medium">{surah.englishName} ({surah.ayahCount} Ayahs)</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-emerald-100 dark:hover:bg-emerald-800 rounded-full transition-colors">
            <X size={24} className="text-emerald-800 dark:text-emerald-400" />
          </button>
        </div>
        <div className="p-4 border-b dark:border-slate-700 flex justify-between items-center bg-gray-50 dark:bg-slate-900/50">
          <span className="text-sm font-semibold text-gray-600 dark:text-slate-400">
            {memorized.length} of {surah.ayahCount} Memorized
          </span>
          <button onClick={onSelectAll} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all font-medium text-sm">
            {allSelected ? 'Unselect All' : 'Select All'}
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {Array.from({ length: surah.ayahCount }, (_, i) => i + 1).map((idx) => {
            const isChecked = memorized.includes(idx);
            return (
              <div key={idx} onClick={() => onToggleAyah(idx)} className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${isChecked ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 shadow-sm' : 'bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 hover:border-emerald-200'}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 flex items-center justify-center rounded-full text-xs font-bold ${isChecked ? 'bg-emerald-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-500'}`}>{idx}</div>
                  <span className={`text-lg font-medium ${isChecked ? 'text-emerald-900 dark:text-emerald-400' : 'text-gray-700 dark:text-slate-300'}`}>Ayah {idx}</span>
                </div>
                {isChecked ? <CheckSquare className="text-emerald-600" /> : <Square className="text-gray-300 dark:text-slate-600" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// --- Main Application ---

export default function App() {
  // Navigation & UI State
  const [activeSection, setActiveSection] = useState<AppSection>('quran');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('dark-mode') === 'true');

  // Quran Progress State
  const [quranProgress, setQuranProgress] = useState<ProgressState>(() => {
    const saved = localStorage.getItem('quran-progress');
    return saved ? JSON.parse(saved) : {};
  });
  const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);

  // Habit Tracker State
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('habits-data');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Morning Prayer', completions: {} },
      { id: '2', name: 'Exercise', completions: {} },
      { id: '3', name: 'Reading', completions: {} }
    ];
  });
  const [habitSettings, setHabitSettings] = useState<HabitSettings>(() => {
    const saved = localStorage.getItem('habit-settings');
    return saved ? JSON.parse(saved) : { days: 30 };
  });
  const [editingHabitId, setEditingHabitId] = useState<string | null>(null);

  // Study Progress State - Reorganized Clinical Curriculum
  const [studyModules, setStudyModules] = useState<StudyModule[]>(() => {
    const saved = localStorage.getItem('study-data-v2');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Basic check for schema compatibility
      if (parsed.length > 0 && parsed[0].subjects[0].sections[0].topics[0].hasOwnProperty('rev1')) {
         return parsed;
      }
    }

    const createTopic = (name: string): StudyTopic => ({
      id: Math.random().toString(36).substr(2, 9),
      name,
      completed: false,
      rev1: false,
      rev2: false,
      notes: false
    });

    const initialData: StudyModule[] = [
      {
        id: 'clinical-module',
        name: 'Clinical Curriculum',
        subjects: [
          {
            id: 'med-2',
            name: 'Medicine-2',
            sections: [
              {
                id: 'm2-cardio',
                name: 'Cardio Section',
                topics: [
                  'Ischemic heart disease', 'Acute coronary syndrome', 'Cardiomyopathy', 
                  'Acute heart failure', 'Hypertension', 'Pericardial disease', 
                  'Myocarditis', 'Atrial fibrillation', 'Aortic valve disease', 
                  'Rheumatic heart disease', 'MVDs', 'Clinical: X-ray, ECG, PFT, viral markers'
                ].map(createTopic)
              },
              {
                id: 'm2-chest',
                name: 'Chest Section',
                topics: [
                  'Pulmonary function tests', 'Craig asthma', 
                  'Diseases of airways (upper & lower) and bronchial asthma', 
                  'COPD – ACOS', 'URTI & LRTI', 'Symptoms and signs of the respiratory system'
                ].map(createTopic)
              }
            ]
          },
          {
            id: 'med-1',
            name: 'Medicine-1',
            sections: [
              {
                id: 'm1-git',
                name: 'GIT Section',
                topics: [
                  'Diseases of the esophagus', 'Diseases of stomach & duodenum', 'Small intestinal diseases',
                  'Celiac disease', 'Whipple’s disease', 'Colonic diseases: IBD, IBS & diverticular disease',
                  'Acute hepatitis', 'Chronic hepatitis', 'Autoimmune & metabolic liver diseases & DILI',
                  'Portal hypertension', 'Ascites', 'UGI bleeding', 'Lower GI bleeding', 'NAFLD',
                  'Hepatic abscess', 'Vascular liver disease: PVT, BCS', 'Pancreatic diseases', 'Hints on GIT tumors'
                ].map(createTopic)
              }
            ]
          },
          {
            id: 'surg-1',
            name: 'Surgery-1',
            sections: [
              {
                id: 's1-mid',
                name: 'Midterm Section',
                topics: [
                  'Gastric cancer, bariatric surgery', 'Peptic ulcer', 'Salivary gland', 
                  'Stomach introduction', 'Tongue', 'Ulcer surgery & complications'
                ].map(createTopic)
              },
              {
                id: 's1-final',
                name: 'Final Section',
                topics: [
                  'Anatomy of intestine', 'IBD', 'Intestinal ischemia', 
                  'Intestinal obstruction – volvulus', 'Intestinal tumors', 'Appendix', 'Anal canal'
                ].map(createTopic)
              }
            ]
          },
          {
            id: 'surg-2',
            name: 'Surgery-2',
            sections: [
              {
                id: 's2-main',
                name: 'Topics',
                topics: [
                  'Introduction to cardiac surgery', 'Cardiothoracic trauma', 'Empyema', 
                  'CABG', 'Management of VHD'
                ].map(createTopic)
              }
            ]
          },
          {
            id: 'oncology',
            name: 'Oncology Module',
            sections: [
              {
                id: 'onc-mid',
                name: 'Midterm Section',
                topics: ['Anemia', 'Disorders of hemostasis, thrombosis & antithrombotic therapy'].map(createTopic)
              },
              {
                id: 'onc-final',
                name: 'Final Section',
                topics: [
                  'Leukemia', 'Lymphoma', 'Blood transfusion & complications', 
                  'Myeloproliferative disorders', 'Multiple myeloma & amyloidosis', 
                  'Bleeding disorders', 'Polycythemia'
                ].map(createTopic)
              },
              {
                id: 'onc-extra',
                name: 'Extra',
                topics: ['COVID & monkeypox'].map(createTopic)
              }
            ]
          },
          {
            id: 'nutrition',
            name: 'Nutrition Module',
            sections: [
              {
                id: 'nut-topics',
                name: 'Topics',
                topics: [
                  'Typhoid fever', 'Iron deficiency anemia', 'Breastfeeding (converted)', 'Iodine',
                  'Nutritional assessment & obesity', 'Foodborne illnesses', 'Poliomyelitis',
                  'Introduction', 'Tetanus', 'Rabies', 'Yellow fever & plague', 'Malaria & STDs',
                  'Pinworm & STDs', 'Prevention of rheumatic fever', 'Droplet precautions',
                  'Coronavirus', 'Streptococcal infections'
                ].map(createTopic)
              }
            ]
          },
          {
            id: 'anesthesia',
            name: 'Anesthesia Module',
            sections: [
              {
                id: 'anes-mid',
                name: 'Midterm Section',
                topics: [
                  'Preoperative patient management', 'Monitoring & fluid therapy', 
                  'Local & regional anesthesia', 'General anesthesia', 'Airway management'
                ].map(createTopic)
              },
              {
                id: 'anes-final',
                name: 'Final Section',
                topics: [
                  'General anesthesia complications', 'Postoperative pain management', 
                  'CRP anesthesia', 'Criteria of ICU admission & discharge', 'Oxygen therapy'
                ].map(createTopic)
              }
            ]
          },
          {
            id: 'laboratory',
            name: 'Laboratory Module',
            sections: [
              {
                id: 'lab-mid',
                name: 'Midterm Section',
                topics: [
                  'Liver function tests', 'Diabetes', 'Lipid profile', 
                  'Kidney, Na by HB', 'Thyroid, PTH, calcium & phosphorus'
                ].map(createTopic)
              },
              {
                id: 'lab-final',
                name: 'Final Section',
                topics: [
                  'Clinical immunology', 'Applied bacteriology', 'RBCs & anemia', 
                  'WBCs and their abnormalities', 'Haemostasis'
                ].map(createTopic)
              }
            ]
          }
        ]
      }
    ];

    return initialData;
  });

  // Persistence Effects
  useEffect(() => localStorage.setItem('quran-progress', JSON.stringify(quranProgress)), [quranProgress]);
  useEffect(() => localStorage.setItem('habits-data', JSON.stringify(habits)), [habits]);
  useEffect(() => localStorage.setItem('habit-settings', JSON.stringify(habitSettings)), [habitSettings]);
  useEffect(() => localStorage.setItem('study-data-v2', JSON.stringify(studyModules)), [studyModules]);
  useEffect(() => {
    document.body.classList.toggle('dark', darkMode);
    localStorage.setItem('dark-mode', String(darkMode));
  }, [darkMode]);

  // --- Study Logic ---
  const toggleStudyTopicField = (moduleId: string, subjectId: string, sectionId: string, topicId: string, field: keyof StudyTopic) => {
    setStudyModules(prev => prev.map(mod => {
      if (mod.id !== moduleId) return mod;
      return {
        ...mod,
        subjects: mod.subjects.map(sub => {
          if (sub.id !== subjectId) return sub;
          return {
            ...sub,
            sections: sub.sections.map(sec => {
              if (sec.id !== sectionId) return sec;
              return {
                ...sec,
                topics: sec.topics.map(top => top.id === topicId ? { ...top, [field]: !top[field] } : top)
              };
            })
          };
        })
      };
    }));
  };

  // --- Quran Logic ---
  const toggleAyah = useCallback((surahNumber: number, ayahIndex: number) => {
    setQuranProgress(prev => {
      const current = prev[surahNumber] || [];
      const updated = current.includes(ayahIndex) ? current.filter(id => id !== ayahIndex) : [...current, ayahIndex];
      return { ...prev, [surahNumber]: updated };
    });
  }, []);

  const toggleSurahAll = useCallback((surah: Surah) => {
    setQuranProgress(prev => {
      const current = prev[surah.number] || [];
      const updated = current.length === surah.ayahCount ? [] : Array.from({ length: surah.ayahCount }, (_, i) => i + 1);
      return { ...prev, [surah.number]: updated };
    });
  }, []);

  const totalAyahs = useMemo(() => SURAHS.reduce((sum, s) => sum + s.ayahCount, 0), []);
  const memorizedTotal = useMemo(() => Object.values(quranProgress).reduce((sum, ayahs) => sum + ayahs.length, 0), [quranProgress]);
  const quranChartData = useMemo(() => [
    { name: 'Memorized', value: memorizedTotal, color: '#10b981' },
    { name: 'Remaining', value: Math.max(0, totalAyahs - memorizedTotal), color: '#ef4444' },
  ], [memorizedTotal, totalAyahs]);

  // --- Habit Tracker Logic ---
  const toggleHabitCell = (habitId: string, day: number) => {
    setHabits(prev => prev.map(h => h.id === habitId ? { ...h, completions: { ...h.completions, [day]: !h.completions[day] } } : h));
  };
  const addHabit = () => {
    const newHabit: Habit = { id: Date.now().toString(), name: 'New Habit', completions: {} };
    setHabits([...habits, newHabit]);
    setEditingHabitId(newHabit.id);
  };
  const deleteHabit = (id: string) => setHabits(habits.filter(h => h.id !== id));
  const updateHabitName = (id: string, name: string) => setHabits(habits.map(h => h.id === id ? { ...h, name } : h));

  const dailyStats = useMemo(() => {
    const stats = [];
    for (let day = 1; day <= habitSettings.days; day++) {
      const completed = habits.filter(h => h.completions[day]).length;
      const percentage = habits.length > 0 ? (completed / habits.length) * 100 : 0;
      stats.push({ day, completed, percentage: Math.round(percentage) });
    }
    return stats;
  }, [habits, habitSettings]);

  const monthlySummaryPerc = useMemo(() => {
    const totalCells = habits.length * habitSettings.days;
    if (totalCells === 0) return 0;
    const completedCells = habits.reduce((sum, h) => sum + Object.values(h.completions).filter(Boolean).length, 0);
    return Math.round((completedCells / totalCells) * 100);
  }, [habits, habitSettings]);

  const exportHabitsToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,Habit," + Array.from({ length: habitSettings.days }, (_, i) => i + 1).join(",") + ",Total\n";
    habits.forEach(h => {
      const rowData = Array.from({ length: habitSettings.days }, (_, i) => h.completions[i + 1] ? "1" : "0");
      csvContent += `${h.name},${rowData.join(",")},${Object.values(h.completions).filter(Boolean).length}\n`;
    });
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "habit_data.csv");
    link.click();
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark' : ''}`}>
      {/* Sidebar Navigation */}
      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 md:left-4 md:translate-x-0 md:top-1/2 md:-translate-y-1/2 z-50 flex md:flex-col gap-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md p-3 rounded-2xl shadow-2xl border border-emerald-50 dark:border-slate-700">
        <button onClick={() => setActiveSection('quran')} className={`p-3 rounded-xl transition-all ${activeSection === 'quran' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-emerald-50 dark:hover:bg-slate-700'}`} title="Qur'an">
          <BookOpen size={24} />
        </button>
        <button onClick={() => setActiveSection('habits')} className={`p-3 rounded-xl transition-all ${activeSection === 'habits' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-emerald-50 dark:hover:bg-slate-700'}`} title="Habits">
          <ListTodo size={24} />
        </button>
        <button onClick={() => setActiveSection('study')} className={`p-3 rounded-xl transition-all ${activeSection === 'study' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-emerald-50 dark:hover:bg-slate-700'}`} title="Study">
          <GraduationCap size={24} />
        </button>
        <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 md:w-6 md:h-px my-1 md:my-2" />
        <button onClick={() => setDarkMode(!darkMode)} className="p-3 rounded-xl text-slate-400 hover:bg-emerald-50 dark:hover:bg-slate-700 transition-all">
          {darkMode ? <Sun size={24} /> : <Moon size={24} />}
        </button>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 md:pl-24">
        {activeSection === 'quran' && (
          <section className="space-y-12">
            <header className="flex flex-col items-center space-y-6">
              <GoldenQuran />
              <div className="text-center space-y-2">
                <h1 className="text-4xl md:text-5xl font-black text-emerald-900 dark:text-emerald-400">Qur'an Progress</h1>
                <p className="text-emerald-700 dark:text-slate-400 text-lg font-medium opacity-80">Track your journey through the Divine Words</p>
              </div>
              <div className="w-full max-w-sm h-64 relative bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl border border-emerald-50 dark:border-slate-700">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={quranChartData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {quranChartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-black text-emerald-900 dark:text-emerald-400">{Math.round((memorizedTotal / totalAyahs) * 100)}%</span>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-widest">Completed</span>
                </div>
              </div>
            </header>
            <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {SURAHS.map((surah) => {
                const surahPerc = (quranProgress[surah.number]?.length || 0) / surah.ayahCount * 100;
                const isMemorized = (quranProgress[surah.number]?.length || 0) === surah.ayahCount;
                return (
                  <div key={surah.number} className="bg-white dark:bg-slate-800 rounded-2xl border border-emerald-50 dark:border-slate-700 shadow-sm hover:shadow-xl transition-all flex flex-col overflow-hidden group hover:-translate-y-1">
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 flex items-center justify-center bg-emerald-700 text-white rounded-xl font-bold text-lg shadow-md">{surah.number}</div>
                          <div>
                            <h4 className="font-bold text-emerald-900 dark:text-emerald-400 leading-tight">{surah.englishName}</h4>
                            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-tighter">Juz {surah.juz}</span>
                          </div>
                        </div>
                        <div className="quran-font text-2xl font-bold text-emerald-800 dark:text-emerald-400">{surah.name}</div>
                      </div>
                      <div className="flex items-center justify-between mb-4">
                        <button onClick={() => toggleSurahAll(surah)} className="p-1.5 hover:bg-emerald-50 dark:hover:bg-slate-700 rounded-lg transition-colors border border-transparent hover:border-emerald-200">
                          {isMemorized ? <CheckSquare className="text-emerald-600" size={24} /> : <Square className="text-gray-300 dark:text-slate-600" size={24} />}
                        </button>
                        <button onClick={() => setSelectedSurah(surah)} className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1.5 rounded-lg hover:bg-emerald-600 hover:text-white transition-all">View Ayahs</button>
                      </div>
                    </div>
                    <ProgressBar progress={surahPerc} />
                  </div>
                );
              })}
            </main>
          </section>
        )}

        {activeSection === 'habits' && (
          <section className="space-y-12">
            <header className="flex flex-col items-center space-y-8">
              <div className="text-center space-y-2">
                <h1 className="text-4xl md:text-5xl font-black text-emerald-900 dark:text-emerald-400">Habit Dashboard</h1>
                <p className="text-emerald-700 dark:text-slate-400 text-lg font-medium opacity-80">Build consistency and track your growth</p>
              </div>
              <div className="w-full bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl border border-emerald-50 dark:border-slate-700">
                <h3 className="text-lg font-bold text-emerald-900 dark:text-emerald-400 mb-6 text-center">Completion</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyStats}>
                      <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#334155' : '#f1f5f9'} />
                      <XAxis dataKey="day" stroke={darkMode ? '#94a3b8' : '#64748b'} />
                      <YAxis domain={[0, 100]} stroke={darkMode ? '#94a3b8' : '#64748b'} unit="%" />
                      <Tooltip contentStyle={{ backgroundColor: darkMode ? '#1e293b' : '#fff', borderRadius: '8px', border: 'none' }} />
                      <Line type="monotone" dataKey="percentage" name="Completion" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="flex flex-wrap justify-center gap-4 w-full">
                <div className="flex items-center gap-2 px-6 py-3 bg-emerald-600 rounded-2xl text-white font-black shadow-lg">
                  <span className="text-sm opacity-80 uppercase tracking-widest">Summary</span>
                  <span className="text-2xl">{monthlySummaryPerc}%</span>
                </div>
                <div className="flex bg-white dark:bg-slate-800 rounded-2xl shadow-md border border-slate-100 dark:border-slate-700 overflow-hidden">
                  {[21, 30, 31].map(d => (
                    <button key={d} onClick={() => setHabitSettings({ days: d })} className={`px-4 py-2 text-sm font-bold transition-all ${habitSettings.days === d ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/50' : 'text-slate-400'}`}>
                      {d} Days
                    </button>
                  ))}
                </div>
                <button onClick={exportHabitsToCSV} className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-800 rounded-2xl text-emerald-700 dark:text-emerald-400 font-bold border border-emerald-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
                  <Download size={20} /> Export CSV
                </button>
              </div>
            </header>
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-emerald-50 dark:border-slate-700 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-emerald-50 dark:bg-slate-900/50">
                    <th className="p-4 border-b dark:border-slate-700 w-64 sticky left-0 bg-emerald-50 dark:bg-slate-900/50 z-20">Habit Name</th>
                    {Array.from({ length: habitSettings.days }, (_, i) => i + 1).map(d => (
                      <th key={d} className="p-2 border-b dark:border-slate-700 text-center text-[10px] font-bold text-emerald-900 dark:text-emerald-400">{d}</th>
                    ))}
                    <th className="p-4 border-b dark:border-slate-700 text-center font-bold text-emerald-900 dark:text-emerald-400">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {habits.map(habit => (
                    <tr key={habit.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="p-4 border-b dark:border-slate-700 sticky left-0 bg-white dark:bg-slate-800 z-10 group">
                        <div className="flex items-center justify-between gap-2">
                          {editingHabitId === habit.id ? (
                            <input autoFocus className="w-full bg-slate-50 dark:bg-slate-900 border-none rounded p-1 text-sm font-bold text-emerald-900 dark:text-emerald-400 outline-none" value={habit.name} onChange={(e) => updateHabitName(habit.id, e.target.value)} onBlur={() => setEditingHabitId(null)} onKeyDown={(e) => e.key === 'Enter' && setEditingHabitId(null)} />
                          ) : (
                            <div className="flex items-center justify-between w-full">
                              <span className="font-bold text-emerald-900 dark:text-emerald-400 truncate">{habit.name}</span>
                              <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => setEditingHabitId(habit.id)} className="p-1 text-slate-400 hover:text-emerald-600"><Edit2 size={14}/></button>
                                <button onClick={() => deleteHabit(habit.id)} className="p-1 text-slate-400 hover:text-red-600"><Trash2 size={14}/></button>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                      {Array.from({ length: habitSettings.days }, (_, i) => i + 1).map(day => (
                        <td key={day} className="p-1 border-b dark:border-slate-700 text-center">
                          <button onClick={() => toggleHabitCell(habit.id, day)} className={`w-6 h-6 rounded flex items-center justify-center transition-all checkbox-bounce ${habit.completions[day] ? 'bg-emerald-500 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 text-transparent hover:bg-emerald-50'}`}><Check size={14} strokeWidth={4} /></button>
                        </td>
                      ))}
                      <td className="p-4 border-b dark:border-slate-700 text-center font-black text-emerald-600">{Object.values(habit.completions).filter(Boolean).length}</td>
                    </tr>
                  ))}
                  <tr className="bg-orange-50/30 dark:bg-orange-900/10">
                    <td className="p-4 font-bold text-orange-700 dark:text-orange-400 sticky left-0 bg-white dark:bg-slate-800 z-10 border-t dark:border-slate-700">Daily %</td>
                    {dailyStats.map(stat => (
                      <td key={stat.day} className="p-2 text-center text-[10px] font-black text-orange-600 border-t dark:border-slate-700">{stat.percentage}%</td>
                    ))}
                    <td className="p-4 text-center font-black text-orange-600 border-t dark:border-slate-700">{monthlySummaryPerc}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="flex justify-center"><button onClick={addHabit} className="flex items-center gap-2 px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-3xl font-black shadow-xl hover:shadow-2xl transition-all"><Plus size={24} /> Add New Habit</button></div>
          </section>
        )}

        {activeSection === 'study' && (
          <section className="space-y-12 pb-24">
            <header className="flex flex-col items-center space-y-4">
              <div className="text-center space-y-2">
                <h1 className="text-4xl md:text-5xl font-black text-emerald-900 dark:text-emerald-400">Study Dashboard</h1>
                <p className="text-emerald-700 dark:text-slate-400 text-lg font-medium opacity-80">Track academic progress across Clinical Modules</p>
              </div>
            </header>

            <div className="space-y-16">
              {studyModules.map(module => (
                <div key={module.id} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {module.subjects.map(subject => {
                      const totalTopicsCount = subject.sections.reduce((sum, sec) => sum + sec.topics.length, 0);
                      const completedTopicsCount = subject.sections.reduce((sum, sec) => sum + sec.topics.filter(t => t.completed).length, 0);
                      const overallPercentage = totalTopicsCount > 0 ? (completedTopicsCount / totalTopicsCount) * 100 : 0;

                      return (
                        <div key={subject.id} className="bg-white dark:bg-slate-800 rounded-3xl shadow-lg border border-emerald-50 dark:border-slate-700 flex flex-col overflow-hidden group hover:shadow-2xl transition-all duration-300">
                          <div className="p-6 flex-1 space-y-6">
                            <div className="flex items-center justify-between gap-2 border-b dark:border-slate-700 pb-4">
                              <h3 className="text-xl font-bold text-emerald-900 dark:text-emerald-400 truncate" title={subject.name}>{subject.name}</h3>
                            </div>

                            <div className="space-y-6">
                              {subject.sections.map(section => {
                                const secCompleted = section.topics.filter(t => t.completed).length;
                                const secTotal = section.topics.length;
                                const secPercentage = secTotal > 0 ? Math.round((secCompleted / secTotal) * 100) : 0;

                                return (
                                  <div key={section.id} className="space-y-3 group/section border-l-2 border-slate-100 dark:border-slate-700 pl-4">
                                    <div className="flex items-center justify-between mb-2">
                                      <div className="flex items-center gap-2">
                                        <h4 className="text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-500">{section.name}</h4>
                                        <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded">{secPercentage}%</span>
                                      </div>
                                    </div>

                                    <div className="space-y-1.5">
                                      {section.topics.map(topic => (
                                        <div 
                                          key={topic.id}
                                          className="group/topic flex flex-col p-2 rounded-lg border border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all"
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 flex-1">
                                              <TopicProgressCircle topic={topic} />
                                              <span className={`text-[13px] font-medium leading-tight ${topic.completed ? 'text-emerald-900 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>
                                                {topic.name}
                                              </span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                               {/* Icon 1: Primary Checkbox (Affects Progress) */}
                                               <button 
                                                onClick={() => toggleStudyTopicField(module.id, subject.id, section.id, topic.id, 'completed')}
                                                className={`p-1 rounded transition-colors ${topic.completed ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30' : 'text-slate-300 hover:text-emerald-400'}`}
                                                title="Complete (Primary)"
                                               >
                                                {topic.completed ? <CheckSquare size={16} /> : <Square size={16} />}
                                               </button>
                                               {/* Icon 2: Revision Pass 1 */}
                                               <button 
                                                onClick={() => toggleStudyTopicField(module.id, subject.id, section.id, topic.id, 'rev1')}
                                                className={`p-1 rounded transition-colors ${topic.rev1 ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/30' : 'text-slate-300 hover:text-blue-400'}`}
                                                title="Revision 1 Pass"
                                               >
                                                <RefreshCw size={16} />
                                               </button>
                                               {/* Icon 3: Revision Pass 2 */}
                                               <button 
                                                onClick={() => toggleStudyTopicField(module.id, subject.id, section.id, topic.id, 'rev2')}
                                                className={`p-1 rounded transition-colors ${topic.rev2 ? 'text-purple-600 bg-purple-50 dark:bg-purple-900/30' : 'text-slate-300 hover:text-purple-400'}`}
                                                title="Revision 2 Pass"
                                               >
                                                <RefreshCw size={16} />
                                               </button>
                                               {/* Icon 4: Notes Pass */}
                                               <button 
                                                onClick={() => toggleStudyTopicField(module.id, subject.id, section.id, topic.id, 'notes')}
                                                className={`p-1 rounded transition-colors ${topic.notes ? 'text-orange-600 bg-orange-50 dark:bg-orange-900/30' : 'text-slate-300 hover:text-orange-400'}`}
                                                title="Notes/Final Review Pass"
                                               >
                                                <ClipboardList size={16} />
                                               </button>
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="bg-emerald-50 dark:bg-slate-900/50 p-4 border-t dark:border-slate-700">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-[10px] font-black text-emerald-900 dark:text-emerald-400 uppercase tracking-widest">Subject Completion</span>
                              <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-500">{Math.round(overallPercentage)}%</span>
                            </div>
                            <ProgressBar progress={overallPercentage} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="mt-24 text-center text-emerald-700/40 dark:text-slate-500 text-sm font-medium pb-12">
          <p>© 1446 AH - Spiritual & Growth Dashboard. Balancing Knowledge and Faith.</p>
        </footer>
      </div>

      {selectedSurah && activeSection === 'quran' && (
        <AyahModal 
          surah={selectedSurah}
          memorized={quranProgress[selectedSurah.number] || []}
          onToggleAyah={(idx) => toggleAyah(selectedSurah.number, idx)}
          onSelectAll={() => toggleSurahAll(selectedSurah)}
          onClose={() => setSelectedSurah(null)}
        />
      )}
    </div>
  );
}
