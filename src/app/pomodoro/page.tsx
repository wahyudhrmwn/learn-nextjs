'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Timer, Play, Pause, RotateCcw, Settings } from 'lucide-react';

export default function PomodoroPage() {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [workDuration, setWorkDuration] = useState(25);
  const [shortBreak, setShortBreak] = useState(5);
  const [longBreak, setLongBreak] = useState(15);
  const [sessionType, setSessionType] = useState<'work' | 'shortBreak' | 'longBreak'>('work');
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasCompletedRef = useRef(false);
  const endTimeRef = useRef<number | null>(null);
  const wasRunningRef = useRef(false);
  const minutesRef = useRef(minutes);
  const secondsRef = useRef(seconds);

  const startSession = useCallback((type: 'work' | 'shortBreak' | 'longBreak') => {
    setSessionType(type);
    setIsRunning(false);
    endTimeRef.current = null;
    if (type === 'work') {
      setMinutes(workDuration);
    } else if (type === 'shortBreak') {
      setMinutes(shortBreak);
    } else {
      setMinutes(longBreak);
    }
    setSeconds(0);
  }, [workDuration, shortBreak, longBreak]);

  const handleTimerComplete = useCallback(() => {
    setIsRunning(false);
    if (sessionType === 'work') {
      setCompletedPomodoros((prev) => {
        const newCompleted = prev + 1;
        // Every 4 pomodoros, take a long break
        if (newCompleted % 4 === 0) {
          startSession('longBreak');
        } else {
          startSession('shortBreak');
        }
        return newCompleted;
      });
    } else {
      startSession('work');
    }
  }, [sessionType, startSession]);

  // Update refs when minutes/seconds change
  useEffect(() => {
    minutesRef.current = minutes;
    secondsRef.current = seconds;
  }, [minutes, seconds]);

  useEffect(() => {
    // Only set end time when timer starts (transitions from not running to running)
    if (isRunning && !wasRunningRef.current) {
      hasCompletedRef.current = false;
      // Clear any existing interval first
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      // Calculate end time based on current minutes and seconds from refs
      const totalSeconds = minutesRef.current * 60 + secondsRef.current;
      endTimeRef.current = Date.now() + totalSeconds * 1000;
    }
    
    wasRunningRef.current = isRunning;

    if (isRunning) {
      // Start interval if not already running
      if (!intervalRef.current) {
        intervalRef.current = setInterval(() => {
          if (endTimeRef.current === null) return;
          
          const now = Date.now();
          const remaining = Math.max(0, Math.floor((endTimeRef.current - now) / 1000));
          
          if (remaining <= 0) {
            // Timer finished
            if (!hasCompletedRef.current) {
              hasCompletedRef.current = true;
              setIsRunning(false);
              setMinutes(0);
              setSeconds(0);
              endTimeRef.current = null;
              // Use setTimeout to ensure state updates are complete
              setTimeout(() => {
                handleTimerComplete();
              }, 0);
            }
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
          } else {
            const newMinutes = Math.floor(remaining / 60);
            const newSeconds = remaining % 60;
            setMinutes(newMinutes);
            setSeconds(newSeconds);
          }
        }, 100);
      }
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      endTimeRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, handleTimerComplete]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    endTimeRef.current = null;
    if (sessionType === 'work') {
      setMinutes(workDuration);
    } else if (sessionType === 'shortBreak') {
      setMinutes(shortBreak);
    } else {
      setMinutes(longBreak);
    }
    setSeconds(0);
  };

  const formatTime = (mins: number, secs: number) => {
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const progress = () => {
    let totalSeconds = 0;
    if (sessionType === 'work') {
      totalSeconds = workDuration * 60;
    } else if (sessionType === 'shortBreak') {
      totalSeconds = shortBreak * 60;
    } else {
      totalSeconds = longBreak * 60;
    }
    const currentSeconds = minutes * 60 + seconds;
    return ((totalSeconds - currentSeconds) / totalSeconds) * 100;
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold mb-2 flex items-center justify-center gap-2">
            <Timer className="h-8 w-8" />
            Pomodoro Timer
          </h1>
          <p className="text-muted-foreground">
            Teknik manajemen waktu untuk meningkatkan produktivitas
          </p>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {sessionType === 'work' ? 'Waktu Fokus' : sessionType === 'shortBreak' ? 'Istirahat Pendek' : 'Istirahat Panjang'}
            </CardTitle>
            <CardDescription>
              {sessionType === 'work' && `${completedPomodoros} pomodoro selesai`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center space-y-8">
              {/* Timer Circle */}
              <div className="relative w-64 h-64">
                <svg className="transform -rotate-90 w-64 h-64">
                  <circle
                    cx="128"
                    cy="128"
                    r="120"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-muted"
                  />
                  <circle
                    cx="128"
                    cy="128"
                    r="120"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 120}`}
                    strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress() / 100)}`}
                    className="text-primary transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl font-bold">{formatTime(minutes, seconds)}</div>
                    <div className="text-sm text-muted-foreground mt-2">
                      {sessionType === 'work' ? 'Fokus' : 'Istirahat'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex gap-4">
                <Button
                  onClick={toggleTimer}
                  size="lg"
                  className="gap-2"
                >
                  {isRunning ? (
                    <>
                      <Pause className="h-5 w-5" />
                      Jeda
                    </>
                  ) : (
                    <>
                      <Play className="h-5 w-5" />
                      Mulai
                    </>
                  )}
                </Button>
                <Button
                  onClick={resetTimer}
                  variant="outline"
                  size="lg"
                  className="gap-2"
                >
                  <RotateCcw className="h-5 w-5" />
                  Reset
                </Button>
                <Button
                  onClick={() => setShowSettings(!showSettings)}
                  variant="outline"
                  size="lg"
                  className="gap-2"
                >
                  <Settings className="h-5 w-5" />
                  Settings
                </Button>
              </div>

              {/* Session Buttons */}
              <div className="flex gap-2">
                <Button
                  variant={sessionType === 'work' ? 'default' : 'outline'}
                  onClick={() => startSession('work')}
                  disabled={isRunning}
                >
                  Fokus
                </Button>
                <Button
                  variant={sessionType === 'shortBreak' ? 'default' : 'outline'}
                  onClick={() => startSession('shortBreak')}
                  disabled={isRunning}
                >
                  Istirahat Pendek
                </Button>
                <Button
                  variant={sessionType === 'longBreak' ? 'default' : 'outline'}
                  onClick={() => startSession('longBreak')}
                  disabled={isRunning}
                >
                  Istirahat Panjang
                </Button>
              </div>

              {/* Settings */}
              {showSettings && (
                <Card className="w-full">
                  <CardHeader>
                    <CardTitle>Pengaturan</CardTitle>
                    <CardDescription>Atur durasi timer</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Durasi Fokus (menit)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={workDuration === 0 ? '' : workDuration}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '' || /^\d+$/.test(value)) {
                            const val = value === '' ? 0 : parseInt(value) || 25;
                            const clampedVal = Math.max(1, Math.min(60, val || 25));
                            setWorkDuration(clampedVal);
                            if (sessionType === 'work' && !isRunning) {
                              setMinutes(clampedVal);
                              setSeconds(0);
                            }
                          }
                        }}
                        placeholder="25"
                        className="w-full h-10 px-3 rounded-md border border-input bg-background"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Istirahat Pendek (menit)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={shortBreak === 0 ? '' : shortBreak}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '' || /^\d+$/.test(value)) {
                            const val = value === '' ? 0 : parseInt(value) || 5;
                            const clampedVal = Math.max(1, Math.min(30, val || 5));
                            setShortBreak(clampedVal);
                            if (sessionType === 'shortBreak' && !isRunning) {
                              setMinutes(clampedVal);
                              setSeconds(0);
                            }
                          }
                        }}
                        placeholder="5"
                        className="w-full h-10 px-3 rounded-md border border-input bg-background"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Istirahat Panjang (menit)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={longBreak === 0 ? '' : longBreak}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '' || /^\d+$/.test(value)) {
                            const val = value === '' ? 0 : parseInt(value) || 15;
                            const clampedVal = Math.max(1, Math.min(60, val || 15));
                            setLongBreak(clampedVal);
                            if (sessionType === 'longBreak' && !isRunning) {
                              setMinutes(clampedVal);
                              setSeconds(0);
                            }
                          }
                        }}
                        placeholder="15"
                        className="w-full h-10 px-3 rounded-md border border-input bg-background"
                      />
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

