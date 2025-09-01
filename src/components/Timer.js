"use client";

import React, { useState, useEffect } from "react";

export default function TimeOnScreen() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const startTime = Date.now();

    const timer = setInterval(() => {
      setSeconds(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(timer); // cleanup when leaving page
  }, []);

  const formatTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0"
    )}:${String(seconds).padStart(2, "0")}`;
  };

  return (
    <div className="p-4 text-lg font-bold text-white dark:text-gray-200 font-mono [@media(max-width:426px)]:p-1">
      <span className="font-bold">{formatTime(seconds)}</span>
    </div>
  );
}
