/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";

const meetServiceUrl = "https://meet.jit.si/"; // You can change to Google Meet or other if you have API

export default function Home() {
  const { user, isLoaded } = useUser();
  const [meetUrl, setMeetUrl] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [copied, setCopied] = useState(false);

  const meetclick = () => {
    const roomName = "myapp-" + Math.random().toString(36).substring(2, 10);
    setMeetUrl(`${meetServiceUrl}${roomName}`);
    setShowPopup(true);
    setCopied(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(meetUrl);
    setCopied(true);
  };

  const handleJoin = () => {
    window.open(meetUrl, "_blank");
    setShowPopup(false);
  };

  const handleClose = () => {
    setShowPopup(false);
  };

  const [showLoginAlert, setShowLoginAlert] = useState(false);

  if (!isLoaded) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <button
          className="border-2 border-black font-bold p-0 sm:p-2 md:p-1 lg:p-1 rounded-full invert cursor-pointer opacity-80 hover:bg-gray-100/50"
          onClick={(e) => e.preventDefault()}
          title="For audio/video"
          aria-label="For audio/video"
          onMouseEnter={() => setShowLoginAlert(true)}
          onMouseLeave={() => setShowLoginAlert(false)}
        >
        <img src="/info-icon.svg" alt="meet-icon" className="w-7 sm:w-9 h-7 sm:h-auto" />
          {showLoginAlert && (
            <div className="absolute left-1/2 top-full mt-2 -translate-x-1/2 bg-gray-600 text-white px-3 py-2 rounded-lg text-xs whitespace-nowrap z-20 animate-fade-in">
              Please sign in to create a meeting link.
            </div>
          )}
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        className="border-2 border-black cursor-pointer font-bold p-0 sm:p-2 md:p-1 lg:p-1 rounded-full invert opacity-80 hover:bg-gray-100/50"
        onClick={meetclick}
        title="For audio/video"
        aria-label="For audio/video"
      >
        <img src="/info-icon.svg" alt="meet-icon" className="w-7 sm:w-9 h-7 sm:h-auto" />
      </button>
      {showPopup && (
        <>
          <div className="fixed top-[-8%] left-1/2 z-50 min-w-[370px] max-w-[90vw] p-8 bg-black/80 backdrop-blur-2xl border border-white/30 rounded-2xl  flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2 animate-fade-in">
            <div className="mb-4 break-all text-lg font-mono text-center text-white drop-shadow-md">
              {meetUrl}
            </div>

            <div className="flex gap-3 mb-2">
              <button
                onClick={handleCopy}
                className="px-5 py-2 rounded-full cursor-pointer font-semibold text-white bg-gradient-to-r from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 shadow-lg shadow-blue-500/30 transition-all duration-200"
              >
                {copied ? "Copied!" : "Copy"}
              </button>

              <button
                onClick={handleJoin}
                className="px-5 py-2 rounded-full cursor-pointer font-semibold text-white bg-gradient-to-r from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 shadow-lg shadow-green-500/30 transition-all duration-200"
              >
                Join
              </button>

              <button
                onClick={handleClose}
                className="px-5 py-2 rounded-full cursor-pointer font-semibold text-white bg-gradient-to-r from-red-400 to-red-600 hover:from-red-500 hover:to-red-700 shadow-lg shadow-red-500/30 transition-all duration-200"
              >
                Close
              </button>
            </div>

            {/* Soft glow underline effect */}
            <div className="mt-2 w-24 h-1 rounded-full bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 opacity-70"></div>
          </div>
        </>
      )}
    </>
  );
}
