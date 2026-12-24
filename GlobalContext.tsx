import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const GLOBAL_STATE_KEY = '@twogether/global-state-v1';

export interface Partner {
  name: string;
  avatarUri: string | null;
}

export interface Couple {
  partnerA: Partner;
  partnerB: Partner;
  coupleId: string;
}

export interface Session {
  sessionId: string;
  activityId: string;
  turn: 'A' | 'B';
  response: unknown;
  mediaUrls: string[];
  timestamp?: number;
  data?: unknown;
}

interface GlobalContextType {
  couple: Couple | null;
  setCouple: (c: Couple | null) => void;
  session: Session | null;
  setSession: (s: Session | null) => void;
  history: Session[];
  isHydrated: boolean;
  addSession: (s: Session) => void;
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const GlobalProvider = ({ children }: { children: ReactNode }) => {
  const [couple, setCouple] = useState<Couple | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [history, setHistory] = useState<Session[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    const restore = async () => {
      try {
        const stored = await AsyncStorage.getItem(GLOBAL_STATE_KEY);
        if (!stored) return;
        const saved = JSON.parse(stored) as { couple?: Couple | null; session?: Session | null; history?: Session[] };
        if (!mounted) return;
        setCouple(saved.couple ?? null);
        setSession(saved.session ?? null);
        setHistory(Array.isArray(saved.history) ? saved.history : []);
      } catch (error) {
        console.warn('Could not restore saved couple data.', error);
      } finally {
        if (mounted) setIsHydrated(true);
      }
    };
    void restore();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(GLOBAL_STATE_KEY, JSON.stringify({ couple, session, history }))
      .catch((error) => console.warn('Could not save couple data.', error));
  }, [couple, history, isHydrated, session]);

  const addSession = (s: Session) => setHistory((items) => {
    const existingIndex = items.findIndex((item) => item.sessionId === s.sessionId);
    if (existingIndex < 0) return [...items, s];
    return items.map((item, index) => index === existingIndex ? { ...item, ...s } : item);
  });

  return (
    <GlobalContext.Provider value={{ couple, setCouple, session, setSession, history, isHydrated, addSession }}>
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobal = (): GlobalContextType => {
  const ctx = useContext(GlobalContext);
  if (!ctx) throw new Error('useGlobal must be used within a GlobalProvider');
  return ctx;
};

export { GlobalContext };
