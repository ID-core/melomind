/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useState } from "react";
import Timer from "./Timer";
import Meet from "./Meet";

const BaseController = ({
  onEndCall = () => {},
  onToggleChat = () => {},
  isChatOpen = false,
  unreadMessageCount = 0,
}) => {
  const [showDialog, setShowDialog] = useState(false);

  const handleEndCallClick = () => {
    setShowDialog(true);
    // window.location.href = "/";
  };

  const confirmEndCall = () => {
    setShowDialog(false);
    onEndCall();
    window.location.href = "/";
  };

  const cancelEndCall = () => {
    setShowDialog(false);
  };

  return (
    <>
      <div className="fixed cursor-text bottom-8 left-1/2 -translate-x-1/2 z-40 flex flex-row items-center justify-center lg:px-[30px] md:px-[30px] lg:py-[12px] md:py-[12px] gap-4 border border-white/30 bg-white/10 shadow backdrop-blur-lg rounded-2xl px-5 w-[85vw] sm:w-auto transition-all duration-200 [@media(max-width:426px)]:flex-col [@media(max-width:426px)]:gap-1 [@media(max-width:426px)]:py-2">
        {/* Timer inside same box */}
        <div className="hidden [@media(min-width:426px)]:block text-white text-sm sm:text-base font-medium">
          <Timer />
        </div>
        <div className="hidden [@media(max-width:426px)]:block text-white text-xs sm:text-base font-medium">
          <Timer />
        </div>

        <div className="flex flex-row items-center justify-center gap-4 h-[50px] sm:h-auto md:h-auto lg:h-auto sm:w-auto">
          {/* End Call Button */}
          <button
            onClick={handleEndCallClick}
            title="End Call"
            aria-label="End Call"
            className="cursor-pointer"
          >
            <img
              src="/end-call-icon.svg"
              alt="End Call"
              className="w-10 h-10 sm:w-12 sm:h-12"
            />
          </button>

          {/* Meet Box */}
          <div className="mx-2 w-auto">
            <Meet />
          </div>

          {/* Chat Button */}
          <button
            onClick={onToggleChat}
            className={`w-10 h-10 cursor-pointer sm:w-12 sm:h-12 rounded-full flex items-center justify-center shadow-lg relative mx-2 transition-all duration-150 ${
              isChatOpen
                ? "bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-blue-400"
                : "bg-gray-600 hover:bg-gray-700 focus:ring-2 focus:ring-gray-400"
            }`}
            title="Chat"
          >
            <svg width="24" height="24" fill="white" viewBox="0 0 24 24">
              <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
            </svg>
            {/* Unread messages indicator */}
            {unreadMessageCount > 0 && !isChatOpen && (
              <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold px-1">
                  {unreadMessageCount > 99 ? "99+" : unreadMessageCount}
                </span>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showDialog && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-80 text-center">
            <h2 className="text-lg cursor-text font-semibold mb-4 text-gray-800">
              End Call?
            </h2>
            <p className="text-sm cursor-text text-gray-600 mb-6">
              Are you sure you want to end this call?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={confirmEndCall}
                className="px-4 py-2 cursor-pointer rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                End Call
              </button>
              <button
                onClick={cancelEndCall}
                className="px-4 py-2 cursor-pointer rounded-lg bg-gray-300 text-gray-800 hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BaseController;
