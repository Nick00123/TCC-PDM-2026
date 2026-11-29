import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export const unstable_settings = {
  // A primeira tela que aparece quando o app abre.
  initialRouteName: 'index',
};

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error('Erro capturado no EduFinance:', error);
  }, [error]);

  return (
    <View style={styles.errorContainer}>
      <Text style={styles.errorTitle}>Não foi possível abrir esta tela</Text>
      <Text style={styles.errorDescription}>
        Ocorreu um erro ao carregar o EduFinance. Tente novamente.
      </Text>
      <Text selectable style={styles.errorMessage}>
        {error.message}
      </Text>
      <Pressable accessibilityRole="button" onPress={retry} style={styles.retryButton}>
        <Text style={styles.retryButtonText}>Tentar novamente</Text>
      </Pressable>
    </View>
  );
}

// Define a pilha de navegação inicial e as transições entre telas principais.
// Não recebe props nem retorna dados; registra as rotas do aplicativo.
export default function RootLayout() {
  // Aqui ficam as telas principais e as animações de troca.
  return (
    <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              animationDuration: 300,
            }}
          >
            <Stack.Screen name="index" options={{ animation: 'fade' }} />
            <Stack.Screen name="splash" options={{ animation: 'fade' }} />
            <Stack.Screen name="intro" options={{ animation: 'fade' }} />
            <Stack.Screen name="login" options={{ animation: 'fade' }} />
            <Stack.Screen name="reset" options={{ animation: 'fade' }} />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F4FAF7',
  },
  errorTitle: {
    color: '#102A56',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  errorDescription: {
    color: '#334155',
    fontSize: 16,
    marginBottom: 16,
  },
  errorMessage: {
    color: '#475569',
    fontSize: 13,
    marginBottom: 24,
  },
  retryButton: {
    alignItems: 'center',
    backgroundColor: '#087F5B',
    borderRadius: 10,
    padding: 14,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
