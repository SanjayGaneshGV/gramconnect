'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { subscribeToAuthChanges, signOutUser } from '@/lib/firebase';

const UserContext = createContext();

const LS_KEYS = {
  USER: 'gc_user',
  ROLE: 'gc_role',
  PROFILE: 'gc_profile',
  LANGUAGE: 'gc_lang',
  SAVED: 'gc_saved',
};

const safeGet = (key) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }
  catch { return null; }
};

const safeSet = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
};

const safeRemove = (key) => {
  try { localStorage.removeItem(key); } catch {}
};

export function UserProvider({ children }) {
  const [user, setUserState] = useState(null);
  const [role, setRoleState] = useState(null);
  const [profile, setProfileState] = useState(null);
  const [language, setLanguageState] = useState('en');
  const [savedItems, setSavedItemsState] = useState({});
  const [authLoading, setAuthLoading] = useState(true);

  const [notifications] = useState([
    { id: 1, title: 'New PM Kisan Scheme', desc: 'New installment of ₹2000 released', time: '2 min ago', read: false, type: 'scheme' },
    { id: 2, title: '5 New Jobs in Your Area', desc: 'MGNREGA jobs available in Tamil Nadu', time: '1 hr ago', read: false, type: 'job' },
    { id: 3, title: 'Training Program Alert', desc: 'Free digital literacy training starts Monday', time: '3 hr ago', read: true, type: 'training' },
    { id: 4, title: 'Scholarship Deadline', desc: 'NSP scholarship deadline: 30 April 2026', time: '1 day ago', read: true, type: 'scheme' },
  ]);
  const [notifState, setNotifState] = useState(notifications);

  // ── Restore from localStorage on mount ──
  useEffect(() => {
    const savedRole = safeGet(LS_KEYS.ROLE);
    const savedProfile = safeGet(LS_KEYS.PROFILE);
    const savedLang = safeGet(LS_KEYS.LANGUAGE) || 'en';
    const savedSaved = safeGet(LS_KEYS.SAVED) || {};

    if (savedRole) setRoleState(savedRole);
    if (savedProfile) setProfileState(savedProfile);
    setLanguageState(savedLang);
    setSavedItemsState(savedSaved);
  }, []);

  // ── Firebase Auth Listener ──
  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((firebaseUser) => {
      if (firebaseUser) {
        const userData = {
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || 'User',
          email: firebaseUser.email || '',
          photo: firebaseUser.photoURL ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(firebaseUser.displayName || 'User')}&background=6c63ff&color=fff&size=64`,
          isReal: true,
        };
        safeSet(LS_KEYS.USER, userData);
        setUserState(userData);
      } else {
        // Try to restore from localStorage (for demo mode or page refresh)
        const storedUser = safeGet(LS_KEYS.USER);
        if (storedUser) setUserState(storedUser);
        else setUserState(null);
      }
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // ── Setters with localStorage ──
  const setUser = useCallback((userData) => {
    if (userData) safeSet(LS_KEYS.USER, userData);
    else safeRemove(LS_KEYS.USER);
    setUserState(userData);
  }, []);

  const setRole = useCallback((r) => {
    if (r) safeSet(LS_KEYS.ROLE, r);
    else safeRemove(LS_KEYS.ROLE);
    setRoleState(r);
  }, []);

  const setProfile = useCallback((p) => {
    if (p) safeSet(LS_KEYS.PROFILE, p);
    else safeRemove(LS_KEYS.PROFILE);
    setProfileState(p);
  }, []);

  const setLanguage = useCallback((l) => {
    safeSet(LS_KEYS.LANGUAGE, l);
    setLanguageState(l);
  }, []);

  const toggleSave = useCallback((id, type) => {
    setSavedItemsState(prev => {
      const key = `${type}-${id}`;
      const next = { ...prev, [key]: !prev[key] };
      safeSet(LS_KEYS.SAVED, next);
      return next;
    });
  }, []);

  const isSaved = useCallback((id, type) => !!savedItems[`${type}-${id}`], [savedItems]);
  const savedCount = Object.values(savedItems).filter(Boolean).length;

  const logout = useCallback(async () => {
    await signOutUser();
    [LS_KEYS.USER, LS_KEYS.ROLE, LS_KEYS.PROFILE, LS_KEYS.SAVED].forEach(safeRemove);
    setUserState(null);
    setRoleState(null);
    setProfileState(null);
    setSavedItemsState({});
  }, []);

  const markAllRead = () => setNotifState(n => n.map(x => ({ ...x, read: true })));
  const unreadCount = notifState.filter(n => !n.read).length;

  return (
    <UserContext.Provider value={{
      user, setUser,
      role, setRole,
      profile, setProfile,
      language, setLanguage,
      savedItems, toggleSave, isSaved, savedCount,
      notifications: notifState, markAllRead, unreadCount,
      logout,
      authLoading,
    }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
