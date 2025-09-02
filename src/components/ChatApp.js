"use client";

import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

export default function ChatApp({
  onBack, // callback to close chatbox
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
  const [open, setOpen] = useState(true);

  // Reset open state when isVisible becomes true (chatbox is reopened)
  useEffect(() => {
    if (isVisible) setOpen(true);
  }, [isVisible]);



  useEffect(() => {
    const SOCKET_SERVER_URL =
      process.env.NEXT_PUBLIC_SOCKET_SERVER_URL ||
      (typeof window !== 'undefined' && window.location.hostname !== 'localhost'
        ? 'https://melomind-delta.vercel.app/'
        : 'http://localhost:3000');
    const socketIo = io(SOCKET_SERVER_URL, {
      transports: ["polling", "websocket"],
      upgrade: true,
      rememberUpgrade: false,
    });

    socketIo.on("connect", () => {
      setIsConnected(true);
      setCurrentUserId(socketIo.id);

      if (currentUser && roomId) {
        socketIo.emit("join-room", { roomId, user: currentUser });
      }
    });

    socketIo.on("disconnect", () => setIsConnected(false));
    socketIo.on("connect_error", (error) => console.error(error));
    socketIo.on("error", (error) => console.error(error));

    socketIo.on("chat message", (messageData) => {
      const newMessage = {
        id: Date.now().toString() + Math.random(),
        text: messageData.text,
        senderName: messageData.senderName,
        timestamp: messageData.timestamp,
        senderId: messageData.senderId,
        isOwnMessage: messageData.senderId === socketIo.id,
        isRead: isVisible,
      };
      setMessages((prev) => [...prev, newMessage]);

      if (!newMessage.isOwnMessage && !isVisible && onUnreadCountChange) {
        onUnreadCountChange((prev) => prev + 1);
      }
    });

    setSocket(socketIo);

    return () => {
      socketIo.close();
    };
  }, [currentUser, isVisible, onUnreadCountChange, roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isVisible && onUnreadCountChange) {
      onUnreadCountChange(0);
      setMessages((prev) => prev.map((msg) => ({ ...msg, isRead: true })));
    }
  }, [isVisible, onUnreadCountChange]);

  // Early return must come after all hooks
  if (!open || !isVisible) {
    return null;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputMessage.trim() !== "" && socket && currentUser && roomId) {
      socket.emit("join-room", { roomId, user: currentUser });
      socket.emit("chat message", { text: inputMessage });
      setInputMessage("");
    }
  };

  const handleClose = () => {
    console.log('Close button clicked!'); // Debug log
    setOpen(false); // Hide the chat UI
    if (onBack) {
      console.log('Calling onBack()'); // Debug log
      onBack(); // Call the parent's callback to close the chat
    } else {
      console.warn('onBack prop is not provided or is undefined');
    }
  };

  return (
    <div
      className="flex bg-white/40 flex-col border border-gray-200 shadow-lg rounded-lg min-w-[260px] w-full max-w-[400px] h-[98%] md:h-[85%] sm:h-[92%] lg:h-full "
    >
      {/* Header */}
      <div className="grid grid-cols-3 items-center px-4 py-2 border-b border-gray-200 bg-white">
        <span className="font-bold text-sm text-gray-700 justify-self-start md:text-sm sm:text-md lg:text-lg ">
          Messages
        </span>

        <span
          className={`text-xs lg:font-semibold md:font-normal md:ml-7 sm:font-normal font-normal px-2 py-1 rounded-full justify-self-center ${
            isConnected
              ? "bg-green-100 text-green-700 border border-green-200"
              : "bg-red-100 text-red-700 border border-red-200 animate-pulse"
          }`}
        >
          {isConnected ? "Connected" : "Disconnected"}
        </span>
        <div className="justify-self-end">
          <button
          onClick={handleClose}
          className="text-gray-600 border-2 border-gray-600 w-8 h-8 flex items-center justify-center hover:bg-gray-200 hover:rounded-full"
        >
          X
        </button>
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto px-2 py-3 space-y-2 bg-gray-300/10"
        // style={{ maxHeight: "calc(90vh - 110px)" }}
      >
        {messages.length === 0 && (
          <div className="text-center text-white italic mt-10 text-xs">
            No messages yet. Start the conversation!
          </div>
        )}
        <ul className="space-y-2">
          {messages.map((message) => (
            <li
              key={message.id}
              className={`px-3 py-2 rounded-lg text-sm max-w-[90%] break-words shadow-sm border ${
                message.isOwnMessage
                  ? "bg-blue-500 text-white ml-auto"
                  : "bg-gray-100 text-gray-800 mr-auto"
              }`}
            >
              <div className="font-semibold">{message.senderName}</div>
              <div className="mt-1">{message.text}</div>
              <div
                className={`text-[10px] mt-1 ${
                  message.isOwnMessage ? "text-blue-100" : "text-gray-500"
                }`}
              >
                {new Date(message.timestamp).toLocaleTimeString()}
              </div>
            </li>
          ))}
        </ul>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
  <form onSubmit={handleSubmit} className="w-full px-2 pt-1 mb-4">
        <div className="flex gap-2 items-center bg-white border border-gray-200 rounded-lg px-2 py-1 shadow-sm">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Type a message..."
            required
            className="flex-1 h-9 px-3 border-none focus:outline-none bg-transparent text-sm text-gray-800 placeholder-gray-400"
            disabled={!isConnected}
            maxLength={300}
          />
          <button
            type="submit"
            disabled={!isConnected || inputMessage.trim() === ""}
            title="Send message"
            aria-label="Send message"
            className="w-9 h-9 flex items-center justify-center rounded-md bg-blue-500 hover:bg-blue-600 text-white disabled:bg-gray-300 disabled:text-gray-400"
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