import React from 'react';
import { AuthProvider } from './AuthContext';
import { GlobalProvider } from './GlobalContext';
import AppNavigator from './AppNavigator';
import { ThemeProvider } from './ThemeContext';

export default function App() {
  return (
    <AuthProvider>
      <GlobalProvider>
        <ThemeProvider>
          <AppNavigator />
        </ThemeProvider>
      </GlobalProvider>
    </AuthProvider>
  );
}
