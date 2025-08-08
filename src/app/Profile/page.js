'use client'
import React from 'react'
import { useUser, UserButton, SignInButton, SignedIn, SignedOut } from '@clerk/nextjs'

const Profile = () => {
  const { user, isLoaded } = useUser()

  if (!isLoaded) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Room Page</h1>
          
          <SignedIn>
            <div className="flex items-center space-x-4">
              <span>Welcome, {user?.firstName || user?.username}!</span>
              <UserButton afterSignOutUrl="/" />
            </div>
          </SignedIn>
          
          <SignedOut>
            <SignInButton mode="modal">
              <button className="bg-blue-500 text-white px-4 py-2 rounded">
                Sign In
              </button>
            </SignInButton>
          </SignedOut>
        </div>

        <SignedIn>
          <div className="bg-white shadow-lg rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Your Profile</h2>
            <div className="space-y-2">
              <p><strong>Name:</strong> {user?.fullName || 'Not provided'}</p>
              <p><strong>Email:</strong> {user?.primaryEmailAddress?.emailAddress}</p>
              <p><strong>Username:</strong> {user?.username || 'Not set'}</p>
              <p><strong>User ID:</strong> {user?.id}</p>
            </div>
          </div>
        </SignedIn>

        <SignedOut>
          <div className="text-center py-12">
            <h2 className="text-xl mb-4">Please sign in to access the room</h2>
            <SignInButton mode="modal">
              <button className="bg-purple-500 text-white px-6 py-3 rounded-lg">
                Sign In Now
              </button>
            </SignInButton>
          </div>
        </SignedOut>
      </div>
    </div>
  )
}

export default Profile