"use client";
import React from "react";
import {
  useUser,
  UserButton,
  SignInButton,
  SignedIn,
  SignedOut,
} from "@clerk/nextjs";
import StreakCalendar from "@/components/StreakCalendar";

const Profile = () => {
  const { user, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">
            Profile
          </h1>

          <SignedIn>
            <div className="flex items-center space-x-4">
              <span className="text-gray-800 dark:text-gray-200">
                Welcome, {user?.firstName || user?.username}!
              </span>
              <UserButton afterSignOutUrl="/" />
            </div>
          </SignedIn>

          <SignedOut>
            <SignInButton mode="modal">
              <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors">
                Sign In
              </button>
            </SignInButton>
          </SignedOut>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SignedIn>
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
                Your Profile
              </h2>
              <div className="space-y-2">
                <p className="text-gray-800 dark:text-gray-200">
                  <strong>Name:</strong> {user?.fullName || "Not provided"}
                </p>
                <p className="text-gray-800 dark:text-gray-200">
                  <strong>Email:</strong>{" "}
                  {user?.primaryEmailAddress?.emailAddress}
                </p>
                <p className="text-gray-800 dark:text-gray-200">
                  <strong>Username:</strong> {user?.username || "Not set"}
                </p>
                <p className="text-gray-800 dark:text-gray-200">
                  <strong>User ID:</strong> {user?.id}
                </p>
              </div>
            </div>
          </SignedIn>

          <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6">
            <StreakCalendar />
          </div>
        </div>

        <SignedOut>
          <div className="text-center py-12">
            <h2 className="text-xl mb-4 text-gray-800 dark:text-gray-200">
              Please sign in to access your profile and track your study streak
            </h2>
            <SignInButton mode="modal">
              <button className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-lg transition-colors">
                Sign In Now
              </button>
            </SignInButton>
          </div>
        </SignedOut>
      </div>
    </div>
  );
};

export default Profile;
