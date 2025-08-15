// components/Navbar.js
"use client"; // If using Next.js app directory

import { useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import Link from "next/link";

import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from '@clerk/nextjs'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-gray-400/30 dark:bg-gray-800/30 shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center"
        style={{ fontFamily: 'Kablammo' }}>
          <Link href="#" className="text-xl font-semibold text-gray-800 dark:text-gray-200">
            Melomind
          </Link>
          <div className="lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-800 dark:text-gray-200 focus:outline-none"
              aria-label="Toggle navigation"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
          <ul className="hidden lg:flex space-x-6 justify-end items-center">
            <li>
              <Link href="/" className="text-gray-800 hover:text-blue-600 dark:text-gray-200 dark:hover:text-blue-400 font-medium">
                Home
              </Link>
            </li>
            <li>
              <Link href="/features" className="text-gray-800 hover:text-blue-600 dark:text-gray-200 dark:hover:text-blue-400 font-medium">
                Features
              </Link>
            </li>
            <li>
              <Link href="/profile" className="text-gray-800 hover:text-blue-600 dark:text-gray-200 dark:hover:text-blue-400 font-medium">
                Profile
              </Link>
            </li>
            <li>
              <ThemeToggle />
            </li>
            <li>
              <header className="flex justify-end items-center p-4 gap-4 h-16">
            <SignedOut>
              <SignInButton />
              <SignUpButton>
                <button className="bg-[#6c47ff] text-white rounded-full font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 cursor-pointer">
                  Sign Up
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <UserButton />
            </SignedIn>
          </header>
            </li>
          </ul>
        </div>
        {isOpen && (
          <div className="lg:hidden mt-2">
            <ul className="space-y-2">
              <li>
                <Link href="#" className="block text-gray-800 hover:text-blue-600 dark:text-gray-200 dark:hover:text-blue-400 font-medium">
                  Home
                </Link>
              </li>
              <li>
                <Link href="#" className="block text-gray-800 hover:text-blue-600 dark:text-gray-200 dark:hover:text-blue-400 font-medium">
                  Features
                </Link>
              </li>
              <li>
                <Link href="#" className="block text-gray-800 hover:text-blue-600 dark:text-gray-200 dark:hover:text-blue-400 font-medium">
                  Pricing
                </Link>
              </li>
              <li>
                <span className="block text-gray-400 font-medium cursor-not-allowed">
                  Disabled
                </span>
              </li>
              <li>
                <div className="pt-2">
                  <ThemeToggle />
                </div>
              </li>
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
