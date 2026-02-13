import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { RealmProvider } from '@realm/react';
import { store } from './src/store';
import { realmConfig } from './src/utils/realm';
import { RootNavigator } from './src/navigation/RootNavigator';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { NotificationService } from './src/utils/notifications';

const AppContent = () => {
  const { isDark } = useTheme();

  useEffect(() => {
    NotificationService.requestPermission();
  }, []);

  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <RootNavigator />
    </>
  );
};

function App(): React.JSX.Element {
  return (
    <Provider store={store}>
      <RealmProvider {...realmConfig}>
        <SafeAreaProvider>
          <ThemeProvider>
            <AppContent />
          </ThemeProvider>
        </SafeAreaProvider>
      </RealmProvider>
    </Provider>
  );
}

export default App;
