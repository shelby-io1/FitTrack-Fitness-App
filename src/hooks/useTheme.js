import React, { useContext, createContext } from 'react';
import { COLORS_DARK, COLORS_LIGHT, SIZES } from '../constants/theme';
import { AppContext } from '../context/AppContext';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const { settings } = useContext(AppContext);
  const isDark = settings?.darkMode !== false;

  return (
    <ThemeContext.Provider value={{ isDark }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    return { colors: COLORS_DARK, isDark: true, sizes: SIZES };
  }
  return {
    colors: context.isDark ? COLORS_DARK : COLORS_LIGHT,
    isDark: context.isDark,
    sizes: SIZES,
  };
};
