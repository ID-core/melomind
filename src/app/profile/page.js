"use client";
import React from "react";
import { useState, useEffect } from "react";
import {
  useUser,
  UserButton,
  SignInButton,
  SignedIn,
  SignedOut,
} from "@clerk/nextjs";
import StreakCalendar from "@/components/StreakCalendar";

export const metadata = {
  title: "Melomind | Your Profile",
  description: "A track of your learning in Melomind",
};

const Profile = () => {
  const { user, isLoaded } = useUser();
  const [darkMode, setDarkMode] = useState(false);
  useEffect(() => {
    // Check initial theme state
    const isDark = document.documentElement.classList.contains("dark");
    setDarkMode(isDark);

    // Listen for theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (
          mutation.type === "attributes" &&
          mutation.attributeName === "class"
        ) {
          const isDark = document.documentElement.classList.contains("dark");
          setDarkMode(isDark);
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => observer.disconnect();
  }, []); // control dark/light manually

  if (!isLoaded) {
    return (
      <div className="three-body-wrapper">
        <div className="three-body">
          <div className="three-body__dot"></div>
          <div className="three-body__dot"></div>
          <div className="three-body__dot"></div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen p-8 ${
        darkMode
          ? "bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950"
          : "bg-gradient-to-br from-blue-100/70 via-purple-100/60 to-pink-100/70"
      }`}
    >
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1
            className={`text-3xl font-bold  ${
              darkMode ? "text-gray-200" : "text-gray-900"
            }`}
          >
            Profile
          </h1>

          <SignedIn>
            <div className="flex items-center space-x-4">
              <span
                className={`${darkMode ? "text-gray-200" : "text-gray-900"}`}
              >
                Welcome, {user?.firstName || user?.username}!
              </span>
              <UserButton afterSignOutUrl="/" />
            </div>
          </SignedIn>

          <SignedOut>
            <SignInButton mode="modal">
              <button className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded transition-colors">
                Sign In
              </button>
            </SignInButton>
          </SignedOut>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SignedIn>
            <div
              className={`backdrop-blur-lg border shadow-lg rounded-2xl p-6 ${
                darkMode
                  ? "bg-gray-800/30 border-gray-700/30 text-gray-200"
                  : "bg-gray-300/40 border-gray-200 text-gray-800"
              }`}
            >
              <h2 className="text-xl font-semibold mb-4">Your Profile</h2>
              <div className="space-y-2">
                <p>
                  <strong>Name:</strong> {user?.fullName || "Not provided"}
                </p>
                <p>
                  <strong>Email:</strong>{" "}
                  {user?.primaryEmailAddress?.emailAddress}
                </p>
                <p>
                  <strong>Username:</strong> {user?.username || "Not set"}
                </p>
                <p>
                  <strong>User ID:</strong> {user?.id}
                </p>
              </div>
            </div>
          </SignedIn>

          <div className="  rounded-xl">
            <StreakCalendar />
          </div>
        </div>

        <SignedOut>
          <div className="text-center py-12">
            <h2 className="text-xl mb-4 text-gray-800 dark:text-gray-200">
              Please sign in to access your profile and track your study streak
            </h2>
            <SignInButton mode="modal"></SignInButton>
          </div>
        </SignedOut>
      </div>
    </div>
  );
};

export default Profile;
