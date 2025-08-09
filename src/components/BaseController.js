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
  isChatOpen = false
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
              <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
            </svg>
          ) : (
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2c1.1 0 2 .9 2 2v6c0 1.1-.9 2-2 2s-2-.9-2-2V4c0-1.1.9-2 2-2zm5.3 4.65c-.16 0-.3.06-.43.18-.13.12-.19.26-.19.43v2.49c0 2.18-1.21 4.07-3 5.02v1.48c2.76-1.07 4.5-3.72 4.5-6.5V7.26c0-.17-.06-.31-.19-.43-.12-.12-.27-.18-.43-.18zm-10.6 0c-.16 0-.3.06-.43.18-.13.12-.19.26-.19.43v2.49c0 2.78 1.74 5.43 4.5 6.5v-1.48c-1.79-.95-3-2.84-3-5.02V7.26c0-.17-.06-.31-.19-.43-.12-.12-.27-.18-.43-.18z"/>
            </svg>
          )}
        </button>

        {/* Video On/Off Button */}
        <button
          onClick={onToggleVideo}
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
              <path d="M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82l-2-2H16c1.1 0 2 .9 2 2v1.5l4-4v13zm-1.5-2.5L3.5 20l1.41 1.41 1.59-1.59V18c0 .55.45 1 1 1h8c.55 0 1-.45 1-1v-1.59l4.59-4.59L21 10.5V4z"/>
              <path d="M2.81 2.81L1.39 4.22 5.17 8H4c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h12c.05 0 .1-.01.15-.02L19.78 22.61 21.19 21.2 2.81 2.81z"/>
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
          
          {/* Chat notification indicator (optional) */}
          {/* You can uncomment this if you want to show unread messages
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
          */}
        </button>

      </div>
    </div>
  );
};

export default BaseController;
