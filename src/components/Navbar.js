// components/Navbar.js
"use client"; // If using Next.js app directory

import { useState, useEffect } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import Link from "next/link";

import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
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
  }, []);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-sm transition-all duration-300 ${
          darkMode
            ? "bg-gray-900/70 text-white border-b border-gray-700/30"
            : "bg-white/70 text-black border-b border-gray-200/30"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo with hover animation and theme-aware styling */}
            <Link
              href="/"
              className={`text-lg sm:text-xl md:text-2xl lg:text-2xl font-extrabold transition-all duration-300 ease-in-out transform hover:scale-105 hover:drop-shadow-lg ${
                darkMode
                  ? "text-white hover:text-blue-400"
                  : "text-black hover:text-blue-600"
              }`}
              style={{
                WebkitTextStroke: darkMode
                  ? "0.4px rgba(255,255,255,0.3)"
                  : "0.4px rgba(0,0,0,0.2)",
              }}
            >
              Melomind
            </Link>

            {/* Mobile menu button with animation */}
            <div className="lg:hidden flex justify-center items-center">
              <span className="mr-8 max-[270px]:hidden"><ThemeToggle /></span>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className={`focus:outline-none transition-all duration-300 ease-in-out transform hover:scale-110 hover:rotate-6 rounded-lg p-2 ${
                  darkMode
                    ? "text-white hover:bg-white/10"
                    : "text-black hover:bg-black/10"
                }`}
                aria-label="Toggle navigation"
              >
                <svg
                  className="h-6 w-6 transition-transform duration-300"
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

            {/* Desktop Navigation with theme-aware styling */}
            <ul
              className={`hidden font-medium lg:flex space-x-4 xl:space-x-6 justify-end items-center ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              <li>
                <Link
                  href="/"
                  className={`transition-all duration-300 ease-in-out transform hover:scale-110 hover:drop-shadow-md px-3 py-2 rounded-lg ${
                    darkMode
                      ? "hover:text-blue-400 hover:bg-white/10"
                      : "hover:text-blue-600 hover:bg-black/10"
                  }`}
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/features"
                  className={`transition-all duration-300 ease-in-out transform hover:scale-110 hover:drop-shadow-md px-3 py-2 rounded-lg ${
                    darkMode
                      ? "hover:text-blue-400 hover:bg-white/10"
                      : "hover:text-blue-600 hover:bg-black/10"
                  }`}
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  href="/profile"
                  className={`transition-all duration-300 ease-in-out transform hover:scale-110 hover:drop-shadow-lg px-3 py-2 rounded-lg ${
                    darkMode
                      ? "hover:text-blue-400 hover:bg-white/10"
                      : "hover:text-blue-600 hover:bg-black/10"
                  }`}
                >
                  Profile
                </Link>
              </li>
              <li className="ml-2">
                <ThemeToggle />
              </li>
              <li>
                <div className="flex justify-end items-center gap-2 sm:gap-4">
                  <SignedOut>
                    {/* Sign In Button with theme-aware gradient */}
                    <SignInButton>
                      <button
                        className={`text-white rounded-full font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-6 cursor-pointer transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg active:scale-95 ${
                          darkMode
                            ? " bg-gradient-to-r from-cyan-500 to-blue-500 hover:bg-gradient-to-bl"
                            : "bg-gradient-to-br from-purple-600 to-blue-500 hover:bg-gradient-to-bl"
                        }`}
                      >
                        Sign In
                      </button>
                    </SignInButton>

                    {/* Sign Up Button with theme-aware gradient */}
                    <SignUpButton>
                      <button
                        className={`text-white rounded-full font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-6 cursor-pointer transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-xl active:scale-95 ${
                          darkMode
                            ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 hover:from-emerald-700 hover:via-teal-700 hover:to-cyan-800 "
                            : "bg-gradient-to-br from-green-400 to-blue-600 hover:bg-gradient-to-bl"
                        }`}
                      >
                        Sign Up
                      </button>
                    </SignUpButton>
                  </SignedOut>

                  {/* User Button with hover animation */}
                  <SignedIn>
                    <div className="transition-all duration-300 ease-in-out transform hover:scale-110">
                      <UserButton />
                    </div>
                  </SignedIn>
                </div>
              </li>
            </ul>
          </div>

          {/* Mobile Menu - Matching Desktop Layout with Theme Support */}
          {isOpen && (
            <div
              className={`lg:hidden mt-2 pb-1 animate-in slide-in-from-top duration-300 rounded-lg mx-2  right-0 absolute 
          ${
            darkMode
              ? "bg-gray-800/90 backdrop-blur-sm border border-gray-700/50"
              : "bg-white/90 backdrop-blur-sm border border-gray-200/50"
          }`}
            >
              <div className="ham-open flex flex-col items-center space-y-4 py-4 ">
                {/* Navigation Links */}
                <span className="min-[270px]:hidden"><ThemeToggle /></span>
                <div className="flex flex-col space-y-3 w-full px-4">
                  <Link
                    href="/"
                    className={`text-center font-medium transition-all duration-300 ease-in-out transform hover:scale-110 hover:drop-shadow-md py-1  px-4 rounded-lg ${
                      darkMode
                        ? "text-white hover:text-blue-400 hover:bg-white/10"
                        : "text-black hover:text-blue-600 hover:bg-black/10"
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    Home
                  </Link>
                  <Link
                    href="/features"
                    className={`text-center font-medium transition-all duration-300 ease-in-out transform hover:scale-110 hover:drop-shadow-md py-1  px-4 rounded-lg ${
                      darkMode
                        ? "text-white hover:text-blue-400 hover:bg-white/10"
                        : "text-black hover:text-blue-600 hover:bg-black/10"
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    Features
                  </Link>
                  <Link
                    href="/profile"
                    className={`text-center font-medium transition-all duration-300 ease-in-out transform hover:scale-110 hover:drop-shadow-lg py-1  px-4 rounded-lg ${
                      darkMode
                        ? "text-white hover:text-blue-400 hover:bg-white/10"
                        : "text-black hover:text-blue-600 hover:bg-black/10"
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    Profile
                  </Link>
                </div>

                {/* Auth Buttons - Horizontal Layout with Theme Support */}
                <div className="flex justify-center flex-col items-center gap-3 px-4">
                  <SignedOut>
                    <SignInButton>
                      <button
                        className={`text-white rounded-full font-medium text-sm h-10 px-5 cursor-pointer transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg active:scale-95 ${
                          darkMode
                            ? "bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 hover:from-blue-700 hover:via-purple-700 hover:to-indigo-800"
                            : "bg-gradient-to-r from-purple-500 via-blue-500 to-indigo-600 hover:from-purple-600 hover:via-blue-600 hover:to-indigo-700"
                        }`}
                      >
                        Sign In
                      </button>
                    </SignInButton>
                    <SignUpButton>
                      <button
                        className={`text-white rounded-full font-medium text-sm h-10 px-5 cursor-pointer transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-xl active:scale-95 ${
                          darkMode
                            ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 hover:from-emerald-700 hover:via-teal-700 hover:to-cyan-800 hover:shadow-emerald-500/25"
                            : "bg-gradient-to-r from-pink-500 via-rose-500 to-orange-500 hover:from-pink-600 hover:via-rose-600 hover:to-orange-600 hover:shadow-pink-500/25"
                        }`}
                      >
                        Sign Up
                      </button>
                    </SignUpButton>
                  </SignedOut>
                  <SignedIn>
                    <div className="transition-all duration-300 ease-in-out transform hover:scale-110">
                      <UserButton />
                    </div>
                  </SignedIn>
                </div>
              </div>
            </div>
          )}
        </div>

        <style jsx>{`
          @media (max-width: 640px) {
            .navbar-logo {
              font-size: 1.25rem;
            }
          }

          @media (min-width: 641px) and (max-width: 1024px) {
            .navbar-spacing {
              gap: 1rem;
            }
          }

          @media (min-width: 1280px) {
            .navbar-container {
              padding-left: 2rem;
              padding-right: 2rem;
            }
          }

          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .animate-in {
            animation: slideIn 0.3s ease-out;
          }
        `}</style>
      </nav>
    </>
  );
};

export default Navbar;
