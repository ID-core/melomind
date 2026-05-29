"use client";
import React, { useState, useEffect } from "react";
import { getApiUrl } from "../../../lib/apiClient";

const AdminNotesPage = () => {
  const [allNotes, setAllNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState("all");

  useEffect(() => {
    fetchAllNotes();
  }, []);

  const fetchAllNotes = async () => {
    try {
      const response = await fetch(getApiUrl("/api/admin/keep-notes"));
      if (response.ok) {
        const data = await response.json();
        setAllNotes(data.notes || []);
      }
    } catch (error) {
      console.error("Error fetching admin notes:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteNote = async (noteId, roomId) => {
    try {
      const response = await fetch(
        `${getApiUrl(`/api/keep-notes/${roomId}`)}?noteId=${noteId}&isAdmin=true`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        setAllNotes((prev) => prev.filter((note) => note.id !== noteId));
      }
    } catch (error) {
      console.error("Error deleting note:", error);
    }
  };

  const filteredNotes =
    selectedRoom === "all"
      ? allNotes
      : allNotes.filter((note) => note.roomId === selectedRoom);

  const uniqueRooms = [...new Set(allNotes.map((note) => note.roomId))];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading admin notes...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">
          Admin Notes Dashboard
        </h1>

        {/* Room Filter */}
        <div className="mb-6">
          <label className="text-white text-sm font-medium mb-2 block">
            Filter by Room:
          </label>
          <select
            value={selectedRoom}
            onChange={(e) => setSelectedRoom(e.target.value)}
            className="bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Rooms</option>
            {uniqueRooms.map((roomId) => (
              <option key={roomId} value={roomId}>
                Room: {roomId}
              </option>
            ))}
          </select>
        </div>

        {/* Notes Grid */}
        <div className="grid gap-4">
          {filteredNotes.length === 0 ? (
            <div className="bg-gray-800 rounded-lg p-6 text-center">
              <p className="text-gray-400">No notes found</p>
            </div>
          ) : (
            filteredNotes.map((note) => (
              <div
                key={note.id}
                className="bg-gray-800 rounded-lg p-6 border border-gray-700"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-white font-semibold">
                      Room: {note.roomId}
                    </h3>
                    <p className="text-gray-400 text-sm">
                      By: {note.author} •{" "}
                      {new Date(note.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteNote(note.id, note.roomId)}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    Archive
                  </button>
                </div>
                <div className="bg-gray-700 rounded p-4">
                  <p className="text-white">{note.content}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-800 rounded-lg p-4 text-center">
            <h3 className="text-white font-semibold mb-2">Total Notes</h3>
            <p className="text-2xl font-bold text-blue-400">
              {allNotes.length}
            </p>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 text-center">
            <h3 className="text-white font-semibold mb-2">Active Rooms</h3>
            <p className="text-2xl font-bold text-green-400">
              {uniqueRooms.length}
            </p>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 text-center">
            <h3 className="text-white font-semibold mb-2">Filtered Notes</h3>
            <p className="text-2xl font-bold text-purple-400">
              {filteredNotes.length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminNotesPage;
