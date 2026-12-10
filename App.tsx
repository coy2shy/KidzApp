// App.tsx
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppProvider } from '@/context/AppContext';
import AppNavigator from '@/navigation/AppNavigator';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 30, // 30 minutes
    },
  },
});

const paperTheme = {
  ...theme,
  colors: {
    ...theme.colors,
    primary: theme.colors.primary[500],
    secondary: theme.colors.secondary[500],
    tertiary: theme.colors.accent[500],
    background: theme.colors.background,
    surface: theme.colors.surface,
    error: theme.colors.error,
    onPrimary: theme.colors.surface,
    onSecondary: theme.colors.surface,
    onBackground: theme.colors.text,
    onSurface: theme.colors.text,
    onError: theme.colors.surface,
  },
};

// Simple error boundary for web
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={theme.colors.primary[500]} />
      <Text style={styles.loadingText}>Loading KidzMVP Learning...</Text>
    </View>
  );
}

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // On web, we don't need splash screen
    setIsReady(true);
  }, []);

  if (!isReady) {
    return <LoadingScreen />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={paperTheme}>
        <SafeAreaProvider>
          <NavigationContainer>
            <ErrorBoundary
              fallback={
                <View style={styles.errorContainer}>
                  <Text style={styles.errorTitle}>Something went wrong</Text>
                  <Text style={styles.errorText}>Please refresh the page</Text>
                </View>
              }
            >
              <AppProvider>
                <AppNavigator />
              </AppProvider>
            </ErrorBoundary>
          </NavigationContainer>
        </SafeAreaProvider>
      </PaperProvider>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: 16,
    ...globalStyles.textBody,
    color: theme.colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    padding: 20,
  },
  errorTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.error,
    marginBottom: 8,
  },
  errorText: {
    ...globalStyles.textBody,
    color: theme.colors.textSecondary,
  },
});