'use client'

import React, { createContext, ReactNode, useContext, useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

/**
 * Interface defining the shape of user context data and methods
 * Provides type safety for user authentication state and profile information
 */
interface UserContextProps {
  username: string;           // User's display name
  usernameSlug: string;       // URL-friendly version of username
  userImage: string;          // User's profile image URL
  userRole?: string;          // User's role (USER/ADMIN)
  isAuthenticated: boolean;   // Authentication status flag
  /** The session request has not answered yet: show neither the account nor a sign-in prompt. */
  isLoading: boolean;
  setUsername: (username: string) => void;
  setUserImage: (userImage: string) => void;
  setUsernameSlug: (usernameSlug: string) => void;
  setUserRole: (userRole: string) => void;
  updateUserData: (data: { username?: string; usernameSlug?: string; userImage?: string; userRole?: string }) => void;
  logout: () => void;
}

/**
 * Default context values for user state
 * Used as fallback when context is not properly initialized
 */
const UserContext = createContext<UserContextProps>({
  username: '',
  usernameSlug: '',
  userImage: '',
  userRole: '',
  isAuthenticated: false,
  isLoading: false,
  setUsername: () => {},
  setUserImage: () => {},
  setUsernameSlug: () => {},
  setUserRole: () => {},
  updateUserData: () => {},
  logout: () => {},
});

/**
 * Global user state, filled from the session once the page is on screen.
 *
 * Pages are the same for everybody and come from the cache, so the server does
 * not know who is looking. `SessionProvider` asks for the session in parallel
 * with everything else; until it answers `isLoading` is true.
 */
export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { data: session, status } = useSession();
  const [username, setUsername] = useState('');
  const [usernameSlug, setUsernameSlug] = useState('');
  const [userImage, setUserImage] = useState('');
  const [userRole, setUserRole] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'loading') return;
    const user = session?.user;
    // A session without a profile address is an incomplete account: treat it as
    // signed out. A missing name (a Zalo account that shares none) falls back to
    // the profile address, so a real sign-in never looks signed out.
    const valid = Boolean(user?.username);
    setUsername(valid ? (user?.name || user?.username || '') : '');
    setUsernameSlug(valid ? (user?.username ?? '') : '');
    setUserImage(valid ? (user?.image ?? '') : '');
    setUserRole(valid ? (user?.role ?? '') : '');
    setIsAuthenticated(valid);
    setIsLoading(false);
  }, [session, status]);

  /**
   * Updates multiple user data fields at once
   * Useful for bulk updates when user profile changes
   * 
   * @param data - Object containing user data fields to update
   */
  const updateUserData = (data: { username?: string; usernameSlug?: string; userImage?: string; userRole?: string }) => {
    if (data.username) setUsername(data.username);
    if (data.usernameSlug) setUsernameSlug(data.usernameSlug);
    if (data.userImage) setUserImage(data.userImage);
    if (data.userRole) setUserRole(data.userRole);
  };

  /**
   * Logs out the user by clearing all authentication state
   * Called when user signs out or session expires
   */
  const logout = () => {
    console.log('Executing logout in context');
    setUsername('');
    setUserImage('');
    setUsernameSlug('');
    setUserRole('');
    setIsAuthenticated(false);
  };

  return (
    <UserContext.Provider value={{ username, usernameSlug, userImage, userRole, isAuthenticated, isLoading, setUsernameSlug, setUsername, setUserImage, setUserRole, updateUserData, logout }}>
      {children}
    </UserContext.Provider>
  );
};

/**
 * Custom hook to access user context
 * Provides easy access to user state and methods throughout the application
 * 
 * @returns UserContextProps object with current user state and methods
 */
export const useUser = () => useContext(UserContext);