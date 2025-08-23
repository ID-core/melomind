"use client";
import React from "react";
import Timer from "./Timer";
import Meet from "./Meet";
// import { useRouter } from "next/navigation";

const BaseController = ({
  onEndCall = () => {},
  // onToggleMute and onToggleVideo are not used, so they have been removed to fix the error.
  onToggleChat = () => {},
  isChatOpen = false,
  unreadMessageCount = 0,
}) => {

  return (
    <>
      {/* Timer outside the controller box */}
      <div className="fixed bottom-10 left-2/7 z-40">
        <Timer />
      </div>
      <div
        className="fixed flex items-center gap-4 border border-white/30 bg-white/10 shadow-xl backdrop-blur-lg rounded-full px-8 py-3 bottom-8 left-1/2 transform -translate-x-1/2 transition-all duration-200"
        style={{ pointerEvents: "auto", width: "auto", maxWidth: "100vw" }}
        onClick={() => console.log("Controller box clicked")}
      >
        {/* End Call Button */}
        <button
          onClick={onEndCall}
          className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg mx-2 bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400 transition-all duration-150"
          title="End Call"
          aria-label="End Call"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 122.88 122.88"
            width="44"
            height="44"
          >
            <path
              fill="red"
              fillRule="evenodd"
              d="M104.89,104.89a61.47,61.47,0,1,1,18-43.45,61.21,61.21,0,0,1-18,43.45ZM74.59,55.72a49.79,49.79,0,0,0-12.38-2.07A41.52,41.52,0,0,0,48,55.8a1.16,1.16,0,0,0-.74.67,4.53,4.53,0,0,0-.27,1.7,16.14,16.14,0,0,0,.2,2c.42,3,.93,6.8-2.42,8l-.22.07-12,3.24-.12,0A4.85,4.85,0,0,1,28,70a11.44,11.44,0,0,1-2.68-4.92,11,11,0,0,1,.42-6.93A23.69,23.69,0,0,1,29,52.39,21.52,21.52,0,0,1,36.55,46a42.74,42.74,0,0,1,10.33-3.6l.29-.07C49,42,51,41.48,53.08,41.17a62.76,62.76,0,0,1,25.14,1.59c6.87,2,13,5.43,16.8,10.7a13.88,13.88,0,0,1,2.92,9.59,12.64,12.64,0,0,1-4.88,8.43,1.34,1.34,0,0,1-1.26.28L78.6,68.38A3.69,3.69,0,0,1,75.41,66a7.73,7.73,0,0,1-.22-4,15.21,15.21,0,0,1,.22-1.6c.3-1.89.63-4.06-.89-4.72Z"
            />
          </svg>
        </button>

        <div className="mx-2">
          <Meet />
        </div>
        {/* Chat Button */}
        <button
          onClick={onToggleChat}
          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg relative mx-2 transition-all duration-150 ${
            isChatOpen
              ? "bg-blue-600 hover:bg-blue-700 focus:ring-2 focus:ring-blue-400"
              : "bg-gray-600 hover:bg-gray-700 focus:ring-2 focus:ring-gray-400"
          }`}
          title="Toggle Chat"
        >
          <svg width="28" height="28" fill="white" viewBox="0 0 24 24">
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
    </>
  );
};

export default BaseController;
