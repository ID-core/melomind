/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useCallback } from "react";
import { useUser } from "@clerk/nextjs";

export default function StreakCalendar() {
  const { user, isLoaded } = useUser();
  const [streakData, setStreakData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setDarkMode(isDark);

    const observer = new MutationObserver(() => {
      setDarkMode(document.documentElement.classList.contains("dark"));
    });

    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  const fetchStreakData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/streak?userId=${user.id}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch streak data");
      }
      setStreakData(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (isLoaded && user) fetchStreakData();
  }, [isLoaded, user, fetchStreakData]);

  const generateCalendarDays = () => {
    const today = new Date();
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      days.push(date);
    }
    return days;
  };

  const isDateActive = (date) => {
    if (!streakData?.activeDates) return false;
    const dateString = date.toLocaleDateString("en-CA", {
      timeZone: "Asia/Calcutta",
    });
    return streakData.activeDates.includes(dateString);
  };

  const calculateStreak = (activeDates) => {
    if (!activeDates?.length) return 0;
    const today = new Date();
    let streak = 0;
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const dateString = date.toLocaleDateString("en-CA", {
        timeZone: "Asia/Calcutta",
      });
      if (activeDates.includes(dateString)) streak++;
      else break;
    }
    return streak;
  };

  if (!isLoaded)
    return (
      <div className="three-body-wrapper">
        <div className="three-body">
          <div className="three-body__dot"></div>
          <div className="three-body__dot"></div>
          <div className="three-body__dot"></div>
        </div>
      </div>
    );

  const calendarDays = generateCalendarDays();
  const currentStreak = calculateStreak(streakData?.activeDates);

  return (
    <>
      <div>
        <div>
          {/* Main Glassmorphic Card */}
          <div
            className={`p-8 rounded-3xl shadow-2xl backdrop-blur-xl border transition-colors duration-500 ${
              darkMode
                ? "bg-gray-800/30 border-gray-700/30 text-gray-200"
      : "bg-white/40 border-gray-500 text-gray-800"
            }`}
          >
            {/* Streak Header */}
            <div className="flex justify-between cursor-text items-center mb-6">
              <h3 className="text-2xl font-extrabold">Study Streak</h3>
              <div className="text-right">
                <div className="text-3xl cursor-text font-bold text-emerald-500">
                  {currentStreak}
                </div>
                <div className="text-sm opacity-70">Day streak</div>
              </div>
            </div>

            {/* Calendar */}
            <div className="grid grid-cols-7 gap-2 mb-6">
              {calendarDays.map((date, index) => {
                const active = isDateActive(date);
                const today = date.toDateString() === new Date().toDateString();

                return (
                  <div
                    key={index}
                    title={date.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                    className={`relative flex items-center justify-center w-10 h-10 rounded-xl border backdrop-blur-md transition-all duration-300
                  ${
                    darkMode
                      ? "border-gray-700 bg-gray-800/40"
                      : "border-gray-300 bg-white/40"
                  }
                  ${today ? "ring-2 ring-blue-500 shadow-lg" : ""}
                  hover:scale-105`}
                  >
                    {active ? (
                      <img
                        src="https://img.icons8.com/?size=100&id=zSH66jP4NK8n&format=png&color=000000"
                        alt="✓"
                        className="w-6 h-6"
                      />
                    ) : (
                      <span
                        className={`text-xs ${
                          darkMode ? "text-gray-300" : "text-gray-700"
                        }`}
                      >
                        {date.getDate()}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div
              className={`text-sm flex justify-between ${
                darkMode ? "text-gray-400" : "text-gray-600"
              }`}
            >
              <span className="flex"><img
                        src="https://img.icons8.com/?size=100&id=zSH66jP4NK8n&format=png&color=000000"
                        alt="✓"
                        className="w-5 h-5"
                      /> = Study day</span>
              <span  className="text-blue-500">Blue Border
                <span className={`${darkMode ? "text-gray-200" : "text-gray-800"}`}>
                &nbsp;= Today</span></span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
