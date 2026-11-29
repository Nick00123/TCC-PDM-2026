import { Stack } from 'expo-router';


export const unstable_settings = {
  // A primeira tela que aparece quando o app abre.
  initialRouteName: 'splash',
};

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
            <Stack.Screen name="splash" options={{ animation: 'fade' }} />
            <Stack.Screen name="intro" options={{ animation: 'fade' }} />
            <Stack.Screen name="login" options={{ animation: 'fade' }} />
            <Stack.Screen name="reset" options={{ animation: 'fade' }} />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
    </Stack>
  );
}
