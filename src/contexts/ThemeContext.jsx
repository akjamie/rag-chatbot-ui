import { createContext, useContext, useState, useEffect } from 'react';
import { ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material';
import CssBaseline from '@mui/material/CssBaseline';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme === 'dark';
  });

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const theme = createTheme({
    typography: {
      fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      h6: { fontWeight: 700, letterSpacing: '-0.02em' },
      body1: { fontSize: '0.9375rem', lineHeight: 1.65 },
      body2: { fontSize: '0.875rem', lineHeight: 1.55 },
      button: { textTransform: 'none', fontWeight: 600 }
    },
    shape: { borderRadius: 10 },
    palette: {
      mode: isDarkMode ? 'dark' : 'light',
      primary: {
        main: isDarkMode ? '#14b8a6' : '#0E7C66',
        dark: '#0B6654',
        light: '#5eead4'
      },
      background: {
        default: isDarkMode ? '#0b1120' : '#FAFAFA',
        paper: isDarkMode ? '#111827' : '#FFFFFF',
        chat: isDarkMode ? '#0f172a' : '#FFFFFF',
        message: {
          user: '#0E7C66',
          ai: isDarkMode ? 'rgba(30, 41, 59, 0.7)' : '#F3F4F6'
        }
      },
      divider: isDarkMode ? 'rgba(148, 163, 184, 0.14)' : '#E5E7EB',
      text: {
        primary: isDarkMode ? '#f1f5f9' : '#111827',
        secondary: isDarkMode ? '#94a3b8' : '#6B7280'
      }
    },
    components: {
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            backgroundImage: 'none'
          }
        }
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: '8px',
            padding: '7px 14px',
            fontSize: '0.875rem',
            boxShadow: 'none',
            '&:hover': { boxShadow: 'none' }
          }
        },
        variants: [
          {
            props: { variant: 'newChat' },
            style: {
              backgroundColor: isDarkMode ? '#14b8a6' : '#0E7C66',
              color: '#ffffff',
              '&:hover': {
                backgroundColor: isDarkMode ? '#0d9488' : '#0B6654'
              }
            }
          }
        ]
      },
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarWidth: 'thin',
            '&::-webkit-scrollbar': { width: '6px', height: '6px' },
            '&::-webkit-scrollbar-track': { background: 'transparent' },
            '&::-webkit-scrollbar-thumb': {
              background: isDarkMode ? '#334155' : '#cbd5e1',
              borderRadius: '3px'
            }
          }
        }
      }
    }
  });

  const toggleTheme = () => setIsDarkMode((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
