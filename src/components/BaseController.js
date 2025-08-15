"use client";
import React from 'react';
import Timer from "@/components/Timer.js";

const BaseController = ({ 
  onEndCall = () => {}, 
  onToggleMute = () => {}, 
  onToggleVideo = () => {}, 
  onToggleChat = () => {},
  isMuted = false,
  isVideoOff = false,
  isChatOpen = false,
  unreadMessageCount = 0
}) => {
  return (
    <div className="absolute bottom-8 left-1/2 flex justify-between items-center transform -translate-x-1/2 z-20">
      <Timer />
      <div className="flex items-center space-x-4 bg-black bg-opacity-80 backdrop-blur-xl rounded-full p-4 border border-gray-400 border-opacity-50 shadow-2xl">

        {/* End Call Button */}
        <button
          onClick={onEndCall}
          className="w-12 h-12 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg group"
          title="End Call"
          style={{ pointerEvents: "auto" }}
        >
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.68.28-.26 0-.51-.1-.7-.28L.29 13.08c-.18-.17-.29-.42-.29-.7 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.7l-2.51 2.49c-.19.18-.44.28-.7.28-.25 0-.5-.1-.68-.28-.79-.73-1.68-1.36-2.66-1.85-.33-.16-.56-.51-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z"/>
          </svg>
        </button>

        {/* Mute/Unmute Button */}
        <button
          onClick={onToggleMute}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg ${
            isMuted 
              ? 'bg-red-600 hover:bg-red-700' 
              : 'bg-gray-600 hover:bg-gray-700'
          }`}
          title={isMuted ? "Unmute" : "Mute"}
          style={{ pointerEvents: "auto" }}
        >
          {isMuted ? (
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 11c0 3.87-3.13 7-7 7-1.93 0-3.68-.79-4.95-2.05L3.5 19.5 2 18l3.5-3.5L2 11l3.5-3.5L9 4l3.5-3.5L14 2l2 2 2 2 2 2 1.5 1.5L22 11l-.5.5c0 .67-.33 1.29-.83 1.66l-1.5-1.5c.11-.23.18-.49.18-.76zM12 5c-1.66 0-3 1.34-3 3v1.5c0 .55-.45 1-1 1s-1 .45-1 1v3c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-3c0-.55-.45-1-1-1s-1-.45-1-1V8c0-1.66-1.34-3-3-3z"/>
            </svg>
          ) : (
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
            </svg>
          )}
        </button>

        {/* Video On/Off Button */}
        <button
          onClick={async () => {
            // Easy video toggle logic
            try {
              if (isVideoOff) {
                // Turn video ON
                if (window.webRTCManagerInstance) {
                  await window.webRTCManagerInstance.startVideoTracks();
                }
              } else {
                // Turn video OFF
                if (window.webRTCManagerInstance) {
                  window.webRTCManagerInstance.stopVideoTracks();
                }
              }
              // Call parent callback to update isVideoOff state!
              onToggleVideo();
            } catch (err) {
              console.error("Video toggle error:", err);
            }
          }}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg ${
            isVideoOff 
              ? 'bg-red-600 hover:bg-red-700' 
              : 'bg-gray-600 hover:bg-gray-700'
          }`}
          title={isVideoOff ? "Turn On Video" : "Turn Off Video"}
          style={{ pointerEvents: "auto" }}
        >
          {isVideoOff ? (
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 11v6.97c0 1.61-1.28 2.94-2.87 2.99l-.13.01H7.99C6.38 21 5 19.72 5 18.13V18h10.99v-7H5V4.01C5 2.4 6.28 1.07 7.87 1.01L8 1h8.01C17.62 1 19 2.28 19 3.87V11zM17 11V4H7v7h10z"/>
            </svg>
          ) : (
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
            </svg>
          )}
        </button>

        {/* Chat Button */}
        <button
          onClick={onToggleChat}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg relative ${
            isChatOpen 
              ? 'bg-blue-600 hover:bg-blue-700' 
              : 'bg-gray-600 hover:bg-gray-700'
          }`}
          title="Toggle Chat"
          style={{ pointerEvents: "auto" }}
        >
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
          </svg>
          
          {/* Unread messages indicator */}
          {unreadMessageCount > 0 && !isChatOpen && (
            <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold px-1">
                {unreadMessageCount > 99 ? '99+' : unreadMessageCount}
              </span>
            </div>
          )}
        </button>

      </div>
    </div>
  );
};

export default BaseController;
