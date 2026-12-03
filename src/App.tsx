import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  focus: string;
}

interface DayRoutine {
  id: DayId;
  name: string;
  short: string;
  badge: string;
  title: string;
  isRest: boolean;
  note?: string;
  exercises?: Exercise[];
}

type DayId =
  | 'saturday'
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday';

type ProgressMap = Record<string, Record<string, boolean[]>>;

interface PersistedState {
  activeDay: DayId;
  progress: ProgressMap;
  sound: boolean;
}

const ROUTINE: Record<DayId, DayRoutine> = {
  saturday: {
    id: 'saturday',
    name: 'Saturday',
    short: 'Sat',
    badge: 'Push A',
    title: 'Chest & Triceps',
    isRest: false,
    exercises: [
      { id: 'sat_1', name: 'Incline DB Press', sets: 3, reps: '6-10', focus: 'Upper Chest' },
      { id: 'sat_2', name: 'Flat Machine Press', sets: 3, reps: '8-12', focus: 'Mid Chest' },
      { id: 'sat_3', name: 'Pec Deck', sets: 3, reps: '10-15', focus: 'Chest Isolation' },
      { id: 'sat_4', name: 'Cable Fly', sets: 2, reps: '12-15', focus: 'Chest Isolation' },
      { id: 'sat_5', name: 'Overhead Triceps Extension', sets: 3, reps: '10-12', focus: 'Triceps Long Head' },
      { id: 'sat_6', name: 'Rope Pushdown', sets: 3, reps: '10-15', focus: 'Triceps' },
    ],
  },
  sunday: {
    id: 'sunday',
    name: 'Sunday',
    short: 'Sun',
    badge: 'Pull',
    title: 'Back & Biceps',
    isRest: false,
    exercises: [
      { id: 'sun_1', name: 'Lat Pulldown/Pull-up', sets: 3, reps: '6-10', focus: 'Lat Width' },
      { id: 'sun_2', name: 'Seated Cable Row', sets: 3, reps: '8-12', focus: 'Back Thickness' },
      { id: 'sun_3', name: 'Chest-Supported Row', sets: 3, reps: '8-12', focus: 'Mid Back' },
      { id: 'sun_4', name: 'Straight-Arm Pulldown', sets: 2, reps: '12-15', focus: 'Lats' },
      { id: 'sun_5', name: 'Incline DB Curl', sets: 3, reps: '8-12', focus: 'Biceps Long Head' },
      { id: 'sun_6', name: 'Hammer Curl', sets: 3, reps: '10-12', focus: 'Brachialis & Forearms' },
    ],
  },
  monday: {
    id: 'monday',
    name: 'Monday',
    short: 'Mon',
    badge: 'Rest',
    title: 'Rest Day',
    isRest: true,
    note: 'High protein, 3L water, 8 hours sleep',
  },
  tuesday: {
    id: 'tuesday',
    name: 'Tuesday',
    short: 'Tue',
    badge: 'Shoulders & Abs',
    title: 'Shoulders & Abs',
    isRest: false,
    exercises: [
      { id: 'tue_1', name: 'DB Shoulder Press', sets: 3, reps: '6-10', focus: 'Front Delts & Power' },
      { id: 'tue_2', name: 'Lateral Raise', sets: 4, reps: '12-15', focus: 'Side Delts' },
      { id: 'tue_3', name: 'Rear Delt Fly', sets: 3, reps: '12-15', focus: 'Rear Delts' },
      { id: 'tue_4', name: 'Face Pull', sets: 2, reps: '12-15', focus: 'Rear Delts' },
      { id: 'tue_5', name: 'Hanging Leg Raise', sets: 3, reps: '10-15', focus: 'Lower Abs' },
      { id: 'tue_6', name: 'Cable Crunch', sets: 3, reps: '10-15', focus: 'Upper Abs' },
    ],
  },
  wednesday: {
    id: 'wednesday',
    name: 'Wednesday',
    short: 'Wed',
    badge: 'Legs',
    title: 'Quads, Hamstrings & Calves',
    isRest: false,
    exercises: [
      { id: 'wed_1', name: 'Hack Squat/Leg Press', sets: 4, reps: '6-10', focus: 'Quads & Glutes' },
      { id: 'wed_2', name: 'Romanian Deadlift', sets: 3, reps: '8-10', focus: 'Hamstrings & Glutes' },
      { id: 'wed_3', name: 'Leg Curl', sets: 3, reps: '10-12', focus: 'Hamstrings' },
      { id: 'wed_4', name: 'Leg Extension', sets: 3, reps: '12-15', focus: 'Quad Isolation' },
      { id: 'wed_5', name: 'Standing Calf Raise', sets: 4, reps: '10-15', focus: 'Calves' },
    ],
  },
  thursday: {
    id: 'thursday',
    name: 'Thursday',
    short: 'Thu',
    badge: 'Upper',
    title: 'Push & Pull',
    isRest: false,
    exercises: [
      { id: 'thu_1', name: 'Flat DB Press', sets: 3, reps: '8-10', focus: 'Chest Mass' },
      { id: 'thu_2', name: 'Incline Machine Press', sets: 2, reps: '8-12', focus: 'Upper Chest' },
      { id: 'thu_3', name: 'Lat Pulldown', sets: 3, reps: '8-12', focus: 'Lat Width' },
      { id: 'thu_4', name: 'Cable Row', sets: 3, reps: '8-12', focus: 'Back Thickness' },
      { id: 'thu_5', name: 'Lateral Raise', sets: 3, reps: '12-15', focus: 'Side Delts' },
      { id: 'thu_6', name: 'Triceps Pushdown', sets: 2, reps: '10-15', focus: 'Triceps' },
      { id: 'thu_7', name: 'DB/Preacher Curl', sets: 2, reps: '10-15', focus: 'Biceps' },
    ],
  },
  friday: {
    id: 'friday',
    name: 'Friday',
    short: 'Fri',
    badge: 'Rest',
    title: 'Rest Day',
    isRest: true,
    note: 'Eat in a calorie surplus, rest up for Saturday',
  },
};

const DAYS: DayId[] = [
  'saturday',
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
];

const STORAGE_KEY = 'irontrack_routine_v5';

function getTodayDayId(): DayId {
  const jsDay = new Date().getDay();
  const map: Record<number, DayId> = {
    6: 'saturday',
    0: 'sunday',
    1: 'monday',
    2: 'tuesday',
    3: 'wednesday',
    4: 'thursday',
    5: 'friday',
  };
  return map[jsDay] || 'saturday';
}

function buildInitialProgress(saved?: ProgressMap): ProgressMap {
  const progress: ProgressMap = {};
  DAYS.forEach((dayId) => {
    const day = ROUTINE[dayId];
    if (!day.isRest && day.exercises) {
      progress[dayId] = {};
      day.exercises.forEach((ex) => {
        const existing = saved?.[dayId]?.[ex.id];
        if (Array.isArray(existing) && existing.length === ex.sets) {
          progress[dayId][ex.id] = existing.map(Boolean);
        } else {
          progress[dayId][ex.id] = new Array(ex.sets).fill(false);
        }
      });
    }
  });
  return progress;
}

function loadInitialState(): PersistedState {
  const fallback: PersistedState = {
    activeDay: getTodayDayId(),
    progress: buildInitialProgress(),
    sound: true,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const activeDay =
      parsed.activeDay && ROUTINE[parsed.activeDay]
        ? parsed.activeDay
        : fallback.activeDay;
    const sound = typeof parsed.sound === 'boolean' ? parsed.sound : true;
    const progress = buildInitialProgress(parsed.progress);
    return { activeDay, progress, sound };
  } catch {
    return fallback;
  }
}

function playBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {
    // Ignore audio context autoplay errors
  }
}

export default function App() {
  const [appState, setAppState] = useState<PersistedState>(() => loadInitialState());
  const [showResetModal, setShowResetModal] = useState(false);

  // Rest timer state (hidden by default until triggered)
  const [timerVisible, setTimerVisible] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(90);

  const soundRef = useRef(appState.sound);
  soundRef.current = appState.sound;

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      // Ignore storage quota errors
    }
  }, [appState]);

  // Countdown interval
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (soundRef.current) {
            playBeep();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const startTimer = (seconds?: number) => {
    setTimerVisible(true);
    setTimerSeconds((prev) => {
      if (typeof seconds === 'number') return seconds;
      return prev <= 0 ? 90 : prev;
    });
    setTimerRunning(true);
  };

  const toggleTimer = () => {
    if (timerRunning) {
      setTimerRunning(false);
    } else {
      startTimer();
    }
  };

  const addTimerSeconds = (sec: number) => {
    setTimerSeconds((prev) => prev + sec);
  };

  const closeTimer = () => {
    setTimerRunning(false);
    setTimerSeconds(90);
    setTimerVisible(false);
  };

  const toggleSet = (dayId: DayId, exerciseId: string, setIndex: number) => {
    const current = appState.progress[dayId]?.[exerciseId]?.[setIndex] ?? false;
    const nextValue = !current;

    setAppState((prev) => {
      const dayProg = prev.progress[dayId] || {};
      const sets = [...(dayProg[exerciseId] || [])];
      sets[setIndex] = nextValue;
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [dayId]: {
            ...dayProg,
            [exerciseId]: sets,
          },
        },
      };
    });

    if (nextValue) {
      startTimer(90);
    }
  };

  const confirmResetDay = () => {
    const dayId = appState.activeDay;
    const day = ROUTINE[dayId];
    if (!day.isRest && day.exercises) {
      setAppState((prev) => {
        const resetDay: Record<string, boolean[]> = {};
        day.exercises!.forEach((ex) => {
          resetDay[ex.id] = new Array(ex.sets).fill(false);
        });
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [dayId]: resetDay,
          },
        };
      });
    }
    setShowResetModal(false);
  };

  const todayId = getTodayDayId();
  const activeDay = ROUTINE[appState.activeDay];
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  // Compute active day progress
  let activeCompleted = 0;
  let activeTotal = 0;
  if (!activeDay.isRest && activeDay.exercises) {
    const dayProg = appState.progress[activeDay.id] || {};
    activeDay.exercises.forEach((ex) => {
      const sets = dayProg[ex.id] || [];
      activeTotal += sets.length;
      activeCompleted += sets.filter(Boolean).length;
    });
  }
  const progressPct = activeTotal > 0 ? (activeCompleted / activeTotal) * 100 : 0;

  const timerMinutes = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const timerSecs = String(timerSeconds % 60).padStart(2, '0');

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-28">
      {/* ==================== MINIMAL APP HEADER ==================== */}
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-900">
        <OfflineIndicator />
        <div className="px-4 py-3">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-zinc-800 flex items-center justify-center text-cyan-400 font-bold text-xs shrink-0">
                IT
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-bold tracking-wide text-white uppercase truncate">
                  IronTrack
                </h1>
                <p className="text-[11px] text-zinc-400">{formattedDate}</p>
              </div>
            </div>

            <div className="flex items-center space-x-1.5 shrink-0">
              <PWAInstallButton />

              {/* Sound Toggle */}
              <button
                type="button"
                onClick={() => setAppState((prev) => ({ ...prev, sound: !prev.sound }))}
                title="Toggle sound"
                aria-label="Toggle timer sound"
                className="w-8 h-8 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
              >
                {appState.sound ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4 text-zinc-600" />
                )}
              </button>

              {/* Reset Day Progress */}
              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                title="Reset this day"
                aria-label="Reset this day"
                className="w-8 h-8 rounded-lg bg-zinc-900 text-zinc-400 hover:text-rose-400 flex items-center justify-center transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ==================== SLEEK DAY SELECTOR ==================== */}
      <nav className="sticky top-[53px] z-30 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-900 px-3 py-2">
        <div className="max-w-xl mx-auto">
          <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-0.5">
            {DAYS.map((dayId) => {
              const d = ROUTINE[dayId];
              const isActive = dayId === appState.activeDay;
              const isToday = dayId === todayId;

              let completed = 0;
              let total = 0;
              if (!d.isRest && appState.progress[dayId]) {
                Object.values<boolean[]>(appState.progress[dayId]).forEach((sets) => {
                  total += sets.length;
                  completed += sets.filter(Boolean).length;
                });
              }
              const allDone = total > 0 && completed === total;

              return (
                <button
                  key={dayId}
                  type="button"
                  onClick={() => setAppState((prev) => ({ ...prev, activeDay: dayId }))}
                  className={`flex-1 min-w-[50px] py-1.5 px-2 rounded-lg text-xs font-semibold transition-all relative text-center ${
                    isActive
                      ? 'bg-zinc-800 text-white border border-zinc-700'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
                  }`}
                >
                  <div>{d.short}</div>
                  <div
                    className={`text-[9px] font-normal truncate mt-0.5 ${
                      allDone ? 'text-emerald-400' : isActive ? 'text-cyan-400' : 'text-zinc-500'
                    }`}
                  >
                    {allDone ? '✓' : d.badge}
                  </div>
                  {isToday && (
                    <span className="absolute top-1 right-1 w-1 h-1 rounded-full bg-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* ==================== MAIN WORKOUT CONTENT ==================== */}
      <main className="max-w-xl mx-auto px-4 pt-4">
        {/* Compact Day Title & Progress */}
        <div className="mb-4">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-[11px] font-semibold text-cyan-400 tracking-wide uppercase">
                {activeDay.badge}
              </span>
              <h2 className="text-xl font-bold text-white tracking-tight">
                {activeDay.title}
              </h2>
            </div>
            {!activeDay.isRest && (
              <div className="text-right">
                <span className="text-xs font-mono font-medium text-zinc-400">
                  {activeCompleted} / {activeTotal} sets
                </span>
              </div>
            )}
          </div>

          {/* Minimal 2px Progress Bar */}
          <div className="w-full bg-zinc-850 rounded-full h-1 mt-2.5 overflow-hidden">
            <div
              className="bg-cyan-400 h-1 rounded-full transition-all duration-300"
              style={{ width: `${activeDay.isRest ? 0 : progressPct}%` }}
            />
          </div>
        </div>

        {/* Exercises List or Rest Day View */}
        {!activeDay.isRest && activeDay.exercises ? (
          <div className="space-y-3">
            {activeDay.exercises.map((ex) => {
              const setsCompleted = appState.progress[activeDay.id]?.[ex.id] || [];
              const isComplete = setsCompleted.length > 0 && setsCompleted.every(Boolean);

              return (
                <div
                  key={ex.id}
                  className={`p-3.5 rounded-xl bg-zinc-900/90 border transition-all ${
                    isComplete ? 'border-emerald-500/30' : 'border-zinc-850'
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                        {ex.name}
                        {isComplete && (
                          <span className="text-emerald-400 text-xs font-semibold">✓</span>
                        )}
                      </h3>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        {ex.sets} sets × {ex.reps} reps •{' '}
                        <span className="text-zinc-500">{ex.focus}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    {setsCompleted.map((isDone, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => toggleSet(activeDay.id, ex.id, index)}
                        className={`flex-1 py-2 px-1 rounded-lg text-xs font-mono font-medium transition-all flex items-center justify-center gap-1.5 ${
                          isDone
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-xs'
                            : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-750 hover:text-white border border-transparent active:scale-95'
                        }`}
                      >
                        <span>Set {index + 1}</span>
                        <span className="text-[11px]">{isDone ? '✓' : '○'}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 space-y-4">
            <div>
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                Recovery Day
              </span>
              <h3 className="text-lg font-bold text-white mt-0.5">Rest &amp; Rebuild</h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                {activeDay.note ||
                  'Muscles rebuild and grow during rest periods. Prioritize recovery today.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-zinc-800 text-xs">
              <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-850">
                <span className="text-zinc-500 block text-[10px] uppercase font-semibold">
                  Hydration
                </span>
                <span className="text-zinc-200 font-medium">3 - 4 Liters</span>
              </div>
              <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-850">
                <span className="text-zinc-500 block text-[10px] uppercase font-semibold">
                  Sleep
                </span>
                <span className="text-zinc-200 font-medium">7 - 9 Hours</span>
              </div>
              <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-850">
                <span className="text-zinc-500 block text-[10px] uppercase font-semibold">
                  Protein
                </span>
                <span className="text-zinc-200 font-medium">1.6 - 2.2 g/kg</span>
              </div>
              <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-850">
                <span className="text-zinc-500 block text-[10px] uppercase font-semibold">
                  Mobility
                </span>
                <span className="text-zinc-200 font-medium">Light stretching</span>
              </div>
            </div>

            {/* Weekly Summary */}
            <div className="pt-2 border-t border-zinc-800">
              <span className="text-[11px] text-zinc-400 block mb-2 font-medium">
                Weekly Status:
              </span>
              <div className="grid grid-cols-7 gap-1 text-center">
                {DAYS.map((dId) => {
                  const d = ROUTINE[dId];
                  let done = false;
                  if (!d.isRest && appState.progress[dId]) {
                    const sets = Object.values<boolean[]>(appState.progress[dId]).flat();
                    if (sets.length > 0 && sets.every(Boolean)) done = true;
                  }

                  return (
                    <div
                      key={dId}
                      className={`py-1.5 rounded text-[10px] font-mono border ${
                        d.isRest
                          ? 'bg-zinc-950 border-zinc-800 text-zinc-600'
                          : done
                            ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400 font-bold'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                      }`}
                    >
                      <div>{d.short}</div>
                      <div className="text-[9px] mt-0.5">
                        {d.isRest ? 'Rest' : done ? '✓' : '—'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ==================== MINIMAL REST TIMER BAR ==================== */}
      {timerVisible && (
        <aside className="fixed bottom-4 inset-x-4 max-w-sm mx-auto z-50 transition-all duration-200">
          <div className="bg-zinc-900/95 backdrop-blur-md border border-zinc-700/80 rounded-full shadow-2xl px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  timerRunning ? 'bg-cyan-400 animate-pulse' : 'bg-zinc-600'
                }`}
              />
              <span className="text-[11px] text-zinc-400 uppercase font-medium">Rest</span>
              <span className="font-mono text-sm font-bold text-white tabular-nums">
                {timerMinutes}:{timerSecs}
              </span>
            </div>

            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={() => addTimerSeconds(30)}
                className="px-2 py-0.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[11px] font-mono font-medium transition-colors"
              >
                +30s
              </button>

              <button
                type="button"
                onClick={toggleTimer}
                aria-label={timerRunning ? 'Pause rest timer' : 'Resume rest timer'}
                className="w-7 h-7 rounded-full bg-cyan-500 hover:bg-cyan-400 text-zinc-950 flex items-center justify-center transition-colors"
              >
                {timerRunning ? (
                  <Pause className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={closeTimer}
                aria-label="Close rest timer"
                className="w-7 h-7 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* ==================== CONFIRM RESET MODAL ==================== */}
      {showResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setShowResetModal(false)}
        >
          <div
            className="bg-zinc-900 border border-zinc-800 rounded-xl max-w-xs w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-sm font-bold text-white">Reset this workout?</h3>
            <p className="text-xs text-zinc-400">
              All completed checkmarks for {activeDay.name} will be cleared.
            </p>
            <div className="flex justify-end space-x-2 pt-1">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-medium hover:bg-zinc-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmResetDay}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-500"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
