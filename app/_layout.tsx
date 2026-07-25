import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { PaperProvider } from 'react-native-paper';
import { store } from '@/store';
import { Provider } from 'react-redux';
import { useEffect } from 'react';
import { getAllCategories } from '@/store/categorySlice';
import { registerTranslation, en } from 'react-native-paper-dates';
import { getAllTasks, getPendingTasks } from '@/store/taskSlice';
import { runSync } from '@/sync/index'

registerTranslation('en', en);

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    runSync()
  }, []);

  useEffect(() => {
    store.dispatch(getAllCategories());
    store.dispatch(getAllTasks({}));
    store.dispatch(getPendingTasks());
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Provider store={store}>
        <PaperProvider>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="task/details/[id]" options={{ headerShown: false }} />
          </Stack>
          <StatusBar style="auto" />
        </PaperProvider>
      </Provider>
    </ThemeProvider>
  );
}
