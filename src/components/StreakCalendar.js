'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
  import { useCallback } from 'react';

export default function StreakCalendar() {
  const { user, isLoaded } = useUser();
  const [streakData, setStreakData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStreakData = useCallback(async () => {
    try {
      setLoading(true);
      // Include user ID as query parameter
      const response = await fetch(`/api/streak?userId=${user.id}`, {
        credentials: 'include' // Include credentials for authentication
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch streak data');
      }
      
      const data = await response.json();
      setStreakData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (isLoaded && user) {
      fetchStreakData();
    }
  }, [isLoaded, user, fetchStreakData]);

  // Function to generate calendar days
  const generateCalendarDays = () => {
    const today = new Date();
    const days = [];
    
    // Generate last 30 days
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      days.push(date);
    }
    
    return days;
  };

  // Function to check if a date is in active dates
  const isDateActive = (date) => {
    if (!streakData || !streakData.activeDates) return false;
    
    const dateString = date.toLocaleDateString('en-CA', { timeZone: 'Asia/Calcutta' });
    return streakData.activeDates.includes(dateString);
  };

  // Function to format date for display
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Function to calculate streak count (reset to 0 if any day is missed)
  function calculateStreak(activeDates) {
    if (!activeDates || activeDates.length === 0) return 0;
    const today = new Date();
    let streak = 0;
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const dateString = date.toLocaleDateString('en-CA', { timeZone: 'Asia/Calcutta' });
      if (activeDates.includes(dateString)) {
        streak++;
      } else {
        // If a day is missed, streak breaks
        break;
      }
    }
    return streak;
  }

  if (!isLoaded) {
    return <div className="text-center py-4">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-6 text-center">
        <h3 className="text-xl font-bold mb-2 text-gray-800 dark:text-gray-200">Study Streak</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4">Sign in to track your study streak!</p>
        <div className="grid grid-cols-7 gap-1 mb-4">
          {[...Array(30)].map((_, i) => (
            <div key={i} className="w-6 h-6 bg-gray-300 dark:bg-gray-700 rounded opacity-50"></div>
          ))}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">🔒 Sign in to unlock streak tracking</p>
      </div>
    );
  }

  if (loading) {
    return <div className="text-center py-4 text-gray-800 dark:text-gray-200">Loading streak data...</div>;
  }

  if (error) {
    return <div className="text-center py-4 text-red-500">Error: {error}</div>;
  }

  const calendarDays = generateCalendarDays();
  // Use strict streak calculation
  const currentStreak = calculateStreak(streakData?.activeDates);

  return (
    <div className=" p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">Study Streak</h3>
        <div className="text-right">
          <div className="text-2xl font-bold text-green-600">{currentStreak}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400">day streak</div>
        </div>
      </div>
      
      <div className="mb-4">
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((date, index) => {
            const isActive = isDateActive(date);
            const isToday = date.toDateString() === new Date().toDateString();
            
            return (
              <div
                key={index}
                className={`
                  w-6 h-6 rounded text-xs flex items-center justify-center
                  ${isActive ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}
                  ${isToday ? 'ring-2 ring-blue-500' : ''}
                `}
                title={formatDate(date)}
              >
                {date.getDate()}
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="text-sm text-gray-500 dark:text-gray-400">
        <div className="flex justify-between">
          <span>Green = Study day</span>
          <span>Today = Blue border</span>
        </div>
      </div>
    </div>
  );
}