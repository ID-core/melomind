"use client";

import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

export default function ChatApp({
  onBack,
  onUnreadCountChange,
  isVisible = true,
  currentUser,
  roomId,
}) {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Initialize socket connection
    const socketIo = io("http://localhost:3000", {
      transports: ["polling", "websocket"],
      upgrade: true,
      rememberUpgrade: false,
    });

    socketIo.on("connect", () => {
      console.log("Connected to server");
      setIsConnected(true);
      setCurrentUserId(socketIo.id);
      // Emit join-room with user info if available
      if (currentUser && roomId) {
        socketIo.emit("join-room", { roomId, user: currentUser });
        console.log("ChatApp emitted join-room", { roomId, user: currentUser });
      }
    });

    socketIo.on("disconnect", () => {
      console.log("Disconnected from server");
      setIsConnected(false);
    });

    socketIo.on("connect_error", (error) => {
      console.error("Socket.io connection error:", error);
    });

    socketIo.on("error", (error) => {
      console.error("Socket.io error:", error);
    });

    socketIo.on("chat message", (messageData) => {
      console.log("Client: New Message:", messageData);
      const newMessage = {
        id: Date.now().toString() + Math.random(),
        text: messageData.text,
        senderName: messageData.senderName,
        timestamp: messageData.timestamp,
        senderId: messageData.senderId,
        isOwnMessage: messageData.senderId === socketIo.id,
        isRead: isVisible, // Mark as read if chat is currently visible
      };
      setMessages((prev) => [...prev, newMessage]);

      // If it's not our own message and chat is not visible, increment unread count
      if (!newMessage.isOwnMessage && !isVisible && onUnreadCountChange) {
        onUnreadCountChange((prev) => prev + 1);
      }
    });

    setSocket(socketIo);

    // Cleanup on unmount
    return () => {
      socketIo.close();
    };
  }, []);

  useEffect(() => {
    // Auto scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Clear unread count when chat becomes visible
  useEffect(() => {
    if (isVisible && onUnreadCountChange) {
      onUnreadCountChange(0);
      // Mark all messages as read
      setMessages((prev) => prev.map((msg) => ({ ...msg, isRead: true })));
    }
  }, [isVisible, onUnreadCountChange]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (inputMessage.trim() !== "" && socket && currentUser && roomId) {
      // Ensure user is registered in the room before sending message
      socket.emit("join-room", { roomId, user: currentUser });
      socket.emit("chat message", { text: inputMessage });
      setInputMessage("");
    }
  };

  return (
    <div
      className="h-full w-full flex flex-col bg-white/90 dark:bg-gray-800/90"
      style={{ minWidth: 260, width: "100%", height: "100%" }}
    >
      {/* Header */}
      <div className="grid grid-cols-3 items-center px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-white/95 dark:bg-gray-800/95">
        {/* Title on the left */}
        <span className="font-bold text-lg text-blue-700 dark:text-blue-400 tracking-wide justify-self-start">
          Messages
        </span>
        {/* Connection status in the center */}
        <span
          className={`text-xs font-semibold px-2 py-1 rounded-full shadow transition-all duration-300 justify-self-center ${
            isConnected
              ? "bg-green-100 text-green-700 border border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800"
              : "bg-red-100 text-red-700 border border-red-200 animate-pulse dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"
          }`}
        >
          {isConnected ? "Connected" : "Disconnected"}
        </span>
        {/* Close button on the right */}
        <span className="justify-self-end">
          {onBack && (
            <button
              onClick={onBack}
              className="text-black hover:text-blue-600 dark:text-white dark:hover:text-blue-400 transition-colors text-lg font-bold"
            >
              ✕
            </button>
          )}
        </span>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto px-2 py-3 space-y-2 scrollbar-thin scrollbar-thumb-blue-200"
        style={{ maxHeight: "calc(100vh - 110px)" }}
      >
        {messages.length === 0 && (
          <div className="text-center text-gray-400 dark:text-gray-500 italic mt-10 text-xs">
            No messages yet. Start the conversation! 💬
          </div>
        )}
        <ul className="space-y-2">
          {messages.map((message) => {
            console.log('Rendering message:', message);
            return (
              <li
                key={message.id}
                className={`px-3 py-2 rounded-lg text-sm max-w-[90%] break-words shadow-sm border transition-all duration-200
                  ${
                    message.isOwnMessage
                      ? "bg-blue-500 text-white ml-auto mr-0 border-blue-400"
                      : "bg-gray-100 text-gray-800 ml-0 mr-auto border-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
                  }`}
              >
                <div className="font-semibold">{message.senderName}</div>
                <div className="mt-1">{message.text || <span className="italic text-red-500">[no text]</span>}</div>
                <div
                  className={`text-[10px] mt-1 ${
                    message.isOwnMessage
                      ? "text-blue-100"
                      : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  {new Date(message.timestamp).toLocaleTimeString()}
                </div>
              </li>
            );
          })}
        </ul>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="w-full px-2 pb-2 pt-1">
        <div className="flex gap-2 items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1 shadow-sm">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type a message..."
            required
            className="flex-1 h-9 px-3 border-none focus:outline-none bg-transparent text-sm text-gray-800 placeholder-gray-400 dark:text-gray-200 dark:placeholder-gray-500"
            disabled={!isConnected}
            maxLength={300}
          />
          <button
            type="submit"
            disabled={!isConnected || inputMessage.trim() === ""}
            title="Send message"
            aria-label="Send message"
            className="w-9 h-9 flex items-center justify-center rounded-md bg-blue-500 hover:bg-blue-600 text-white disabled:bg-gray-300 disabled:text-gray-400 transition-all dark:disabled:bg-gray-700 dark:disabled:text-gray-500"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
