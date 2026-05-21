import React, { createContext, useState, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

const lightColors = {
  background: '#FAFAFA',
  card: '#FFFFFF',
  text: '#333333',
  subtext: '#888888',
  primary: '#FF6B6B',
  border: '#EEEEEE',
  inputBg: '#F5F5F5',
  cardShadow: '#000000',
};

const darkColors = {
  background: '#121212',
  card: '#1E1E1E',
  text: '#FFFFFF',
  subtext: '#AAAAAA',
  primary: '#FF6B6B',
  border: '#333333',
  inputBg: '#2C2C2C',
  cardShadow: '#000000',
};

export const ThemeProvider = ({ children }) => {
  const systemScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(systemScheme === 'dark');

  // Listen for system theme changes
  useEffect(() => {
    setIsDarkMode(systemScheme === 'dark');
  }, [systemScheme]);

  const toggleTheme = () => setIsDarkMode(prev => !prev);
  
  const colors = isDarkMode ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};
