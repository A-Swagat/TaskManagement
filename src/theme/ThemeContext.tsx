import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

const Colors = {
    light: {
        background: '#F9F9F9',
        card: '#FFFFFF',
        text: '#1A1A1A',
        subtext: '#999999',
        primary: '#007AFF',
        error: '#FF3B30',
        border: '#CCCCCC',
    },
    dark: {
        background: '#121212',
        card: '#1E1E1E',
        text: '#FFFFFF',
        subtext: '#AAAAAA',
        primary: '#0A84FF',
        error: '#FF453A',
        border: '#333333',
    },
};

type ThemeContextType = {
    theme: typeof Colors.light;
    isDark: boolean;
    toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const systemScheme = useColorScheme();
    const [isDark, setIsDark] = useState(systemScheme === 'dark');

    useEffect(() => {
        setIsDark(systemScheme === 'dark');
    }, [systemScheme]);

    const toggleTheme = () => setIsDark(!isDark);

    const theme = isDark ? Colors.dark : Colors.light;

    return (
        <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within a ThemeProvider');
    return context;
};
