import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
// Use an environment variable so the backend URL can be configured for
// development and production. When deploying with Expo, variables prefixed
// with EXPO_PUBLIC_ are automatically embedded at build time.
const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '') ?? '';
const getApiUrl = () => {
  if (!API_URL) throw new Error('Set EXPO_PUBLIC_API_URL to the address of the Twogether API.');
  return API_URL;
};
interface PartnerPayload { name: string; avatarUrl?: string }
interface AuthContextType {
token: string | null;
coupleId: string | null;
isLoading: boolean;
signup: (email: string, password: string, partnerA: PartnerPayload, partnerB: PartnerPayload) => Promise<string>;
login: (email: string, password: string) => Promise<void>;
logout: () => Promise<void>;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export const AuthProvider = ({ children }: { children: ReactNode }) => {
const [token, setToken] = useState<string | null>(null);
const [coupleId, setCoupleId] = useState<string | null>(null);
const [isLoading, setIsLoading] = useState(true);
useEffect(() => {
 const loadAuth = async () => {
   try {
     const storedToken = await AsyncStorage.getItem('token');
     const storedId = await AsyncStorage.getItem('coupleId');
     if (storedToken && storedId) {
       setToken(storedToken);
       setCoupleId(storedId);
       if (API_URL) axios.defaults.baseURL = API_URL;
       axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
     }
   } catch (e) {
     console.warn('Failed to load auth from storage', e);
   } finally {
     setIsLoading(false);
   }
 };
 loadAuth();
}, []);
const signup = async (email: string, password: string, partnerA: PartnerPayload, partnerB: PartnerPayload): Promise<string> => {
 const resp = await axios.post(`${getApiUrl()}/auth/signup`, { email, password, partnerA, partnerB });
 const { token: jwt, coupleId: id } = resp.data;
 await AsyncStorage.setItem('token', jwt);
 await AsyncStorage.setItem('coupleId', id);
 axios.defaults.baseURL = API_URL;
 axios.defaults.headers.common['Authorization'] = `Bearer ${jwt}`;
 setToken(jwt);
 setCoupleId(id);
 return id;
};
const login = async (email: string, password: string) => {
 const resp = await axios.post(`${getApiUrl()}/auth/login`, { email, password });
 const { token: jwt, coupleId: id } = resp.data;
 await AsyncStorage.setItem('token', jwt);
 await AsyncStorage.setItem('coupleId', id);
 axios.defaults.baseURL = API_URL;
 axios.defaults.headers.common['Authorization'] = `Bearer ${jwt}`;
 setToken(jwt);
 setCoupleId(id);
};
const logout = async () => {
 await AsyncStorage.removeItem('token');
 await AsyncStorage.removeItem('coupleId');
 delete axios.defaults.headers.common['Authorization'];
 setToken(null);
 setCoupleId(null);
};
return (
 <AuthContext.Provider value={{ token, coupleId, isLoading, signup, login, logout }}>
   {children}
 </AuthContext.Provider>
);
};
export const useAuth = (): AuthContextType => {
const ctx = useContext(AuthContext);
if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
return ctx;
};
