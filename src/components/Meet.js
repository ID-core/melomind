"use client"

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
          className="bg-gradient-to-r from-blue-500 to-blue-700 text-white text-lg px-6 py-2 rounded-full shadow-lg relative font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-150"
          onClick={e => e.preventDefault()}
          onMouseEnter={() => setShowLoginAlert(true)}
          onMouseLeave={() => setShowLoginAlert(false)}
        >
          Meet
          {showLoginAlert && (
            <div className="absolute left-1/2 top-full mt-2 -translate-x-1/2 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg text-base whitespace-nowrap z-20 animate-fade-in">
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
        className="bg-gradient-to-r from-blue-500 to-blue-700 text-white text-lg px-6 py-2 rounded-full shadow-lg font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-150"
        onClick={meetclick}
      >
        Meet
      </button>
      {showPopup && (
        <>
          {/* Modal Backdrop */}
          <div className="fixed inset-0 bg-black bg-opacity-40 z-40 animate-fade-in" onClick={handleClose}></div>
          {/* Modal Content */}
          <div className="fixed top-1/2 left-1/2 z-50 min-w-[320px] max-w-[90vw] p-8 bg-gray-900 text-white rounded-2xl shadow-2xl flex flex-col items-center justify-center transform -translate-x-1/2 -translate-y-1/2 animate-fade-in">
            <div className="mb-4 break-all text-lg font-mono text-center">{meetUrl}</div>
            <div className="flex gap-3 mb-4">
              <button
                onClick={handleCopy}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-5 py-2 font-semibold shadow focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-150"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
              <button
                onClick={handleJoin}
                className="bg-green-500 hover:bg-green-600 text-white rounded-full px-5 py-2 font-semibold shadow focus:outline-none focus:ring-2 focus:ring-green-400 transition-all duration-150"
              >
                Join
              </button>
              <button
                onClick={handleClose}
                className="bg-red-500 hover:bg-red-600 text-white rounded-full px-5 py-2 font-semibold shadow focus:outline-none focus:ring-2 focus:ring-red-400 transition-all duration-150"
              >
                Close
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}

