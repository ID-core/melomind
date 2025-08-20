"use client";
import React from "react";
import Timer from "./Timer";
// import { useRouter } from "next/navigation";

const BaseController = ({
  onEndCall = () => {},
  onToggleMute = () => {
     console.log("video icon clicked");
    router.replace("/webrtc-video");
    console.log("Reloaded WebRTC Video");
  },
  onToggleVideo = () => {},
  onToggleChat = () => {},
  isMuted = false,
  isVideoOff = false,
  isChatOpen = false,
  unreadMessageCount = 0,
}) => {
  // const router = useRouter();

  // Handler for starting webrtc video
  // const handleStartWebRTCVideo = () => {
  //   console.log("video icon clicked");
  //   router.replace("/webrtc-video"); // Use replace to reload the route
  //   // Optionally, force reload after navigation:
  //   // setTimeout(() => window.location.reload(), 100); // Uncomment if you want a full reload
  //   console.log("Reloaded WebRTC Video");
  // };

  console.log("BaseController rendered"); // Debug: confirm render

  return (
    <>
      {/* Timer outside the controller box */}
      <div className="fixed bottom-10 left-2/7">
        <Timer />
      </div>
      <div
        className="fixed border-2 flex border-white/50 backdrop-blur-sm rounded-full px-13 py-3 bottom-8 left-1/2 transform -translate-x-1/2"
        style={{ pointerEvents: "auto", width: "auto", maxWidth: "100vw" }}
        onClick={() => console.log("Controller box clicked")} // Debug: parent click
      >
        {/* End Call Button */}
        <button
          onClick={onEndCall}
          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg mx-2`}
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

        {/* Mute/Unmute Button */}
        <button
          onClick={onToggleMute}
          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg mx-2 ${
            isMuted ? "bg-gray-600" : "bg-blue-600"
          }`}
          title={isMuted ? "Unmute" : "Mute"}
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? (
            // Audio Off (Muted)
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 419 512.5"
              width="28"
              height="28"
              fill="white"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M302.29 90.86v137.26c0 5.01-.32 9.78-.89 14.36L143.48 54.63c29.13-83.38 158.81-71.32 158.81 36.23zM6.28 58.21c-9.51-11.31-8.05-28.19 3.26-37.7 11.31-9.51 28.19-8.05 37.7 3.26l90.46 107.6 138.05 164.22 40.39 48.05 26.35 31.34 70.44 83.79c9.51 11.31 8.05 28.2-3.26 37.71-11.31 9.51-28.19 8.05-37.7-3.26l-73.73-87.71-3.25 1.55a177.5 177.0 0 0 1-54.36 15.29v69.98c0 5.63-2.3 10.75-5.99 14.44a20.4 20.4 0 0 1-14.44 5.99c-5.63 0-10.74-2.3-14.43-5.99a20.4 20.4 0 0 1-5.99-14.44v-69.98a177 177 0 0 1-54.33-15.31c-19.31-8.94-36.77-21.22-51.61-36.06-16.37-16.45-29.58-36.04-38.61-57.73a177.45 177.45 0 0 1-13.61-68.25c0-5.6 2.3-10.72 6-14.42 3.68-3.7 8.79-6 14.42-6 5.64 0 10.75 2.3 14.44 5.99 3.46 3.65 5.58 8.59 5.58 13.98 0 18.62 3.74 36.4 10.49 52.62 7.03 16.89 17.33 32.13 30.09 44.89 12.78 12.76 28.02 23.08 44.88 30.09a136.93 136.93 0 0 0 52.62 10.49c17.89 0 35.01-3.45 50.71-9.71l-47.35-56.32c-42.23 1.66-85.65-27.78-85.65-88.3V84.45L6.28 58.21zm341.19 239.07c6.75-16.22 10.49-34 10.49-52.62 0-5.63 2.3-10.75 5.99-14.44 3.69-3.69 8.8-5.98 14.43-5.98 5.63 0 10.75 2.29 14.44 5.98 3.45 3.66 5.58 8.59 5.58 13.99a177.7 177.7 0 0 1-22.75 87.08l-28.71-34.16z"
              />
            </svg>
          ) : (
            // Audio On (Mic)
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 82.05 122.88"
              width="28"
              height="28"
              fill="white"
            >
              <path d="M59.89 20.83V52.3c0 27-37.73 27-37.73 0V20.83c0-27.77 37.73-27.77 37.73 0zm-14.18 76V118.2a4.69 4.69 0 0 1-9.37 0V96.78a40.71 40.71 0 0 1-12.45-3.51A41.63 41.63 0 0 1 12.05 85 41.31 41.31 0 0 1 3.12 71.68 40.73 40.73 0 0 1 0 56a4.67 4.67 0 0 1 8-3.31 4.68 4.68 0 0 1 1.37 3.31 31.27 31.27 0 0 0 2.4 12.06A32 32 0 0 0 29 85.28a31.41 31.41 0 0 0 24.13 0 31.89 31.89 0 0 0 10.29-6.9 32 32 0 0 0 6.82-10.22A31.27 31.27 0 0 0 72.68 56a4.69 4.69 0 0 1 9.37 0 40.65 40.65 0 0 1-3.12 15.65A41.45 41.45 0 0 1 70 85a41.34 41.34 0 0 1-11.75 8.18 40.86 40.86 0 0 1-12.46 3.51z" />
            </svg>
          )}
        </button>

        {/* Video On/Off Button */}
        <button
          onClick={onToggleVideo}
          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg mx-2 ${
            isVideoOff ? "bg-gray-600" : "bg-green-600"
          }`}
          title={isVideoOff ? "Turn Video On" : "Turn Video Off"}
        >
          {isVideoOff ? (
            <svg width="28" height="28" fill="white" viewBox="0 0 24 24">
              <path d="M17 10.5V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3.5l4 4v-11l-4 4z" />
            </svg>
          ) : (
            <svg width="28" height="28" fill="white" viewBox="0 0 24 24">
              <path d="M17 10.5V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3.5l4 4v-11l-4 4z" />
            </svg>
          )}
        </button>
        {/* Chat Button */}
        <button
          onClick={onToggleChat}
          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg relative mx-2 ${
            isChatOpen
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-gray-600 hover:bg-gray-700"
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
