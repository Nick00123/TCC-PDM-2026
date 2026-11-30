import { Tabs } from 'expo-router';
import { ArrowLeftRight, BarChart2, Home, Lightbulb, Target, User } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

function IconeAbaAnimado({ focused, children }: { focused: boolean; children: React.ReactNode }) {
  const [progresso] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animacao = Animated.spring(progresso, {
      toValue: focused ? 1 : 0,
      damping: 12,
      stiffness: 160,
      mass: 0.8,
      useNativeDriver: true,
    });
    animacao.start();

    return () => animacao.stop();
  }, [focused, progresso]);

  const deslocamentoY = progresso.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });
  const escalaIcone = progresso.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.15],
  });
  const opacidadeFundo = progresso.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });
  const escalaFundo = progresso.interpolate({
    inputRange: [0, 1],
    outputRange: [0.75, 1],
  });

  return (
    <Animated.View style={[styles.iconeAba, { transform: [{ translateY: deslocamentoY }] }]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.fundoIconeSelecionado,
          { opacity: opacidadeFundo, transform: [{ scale: escalaFundo }] },
        ]}
      />
      <Animated.View style={{ transform: [{ scale: escalaIcone }] }}>{children}</Animated.View>
    </Animated.View>
  );
}

// Registra as telas que aparecem na barra de navegação inferior.
// Não recebe props nem retorna dados; configura as rotas da área autenticada.
export default function TabsLayout() {
  // Cada Tabs.Screen vira uma opção na barra inferior do app.
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarButton: ({
          onPress,
          onLongPress,
          style,
          children,
          testID,
          'aria-label': accessibilityLabel,
          'aria-selected': selecionada,
        }) => (
          <Pressable
            style={style}
            onPress={(event) => onPress?.(event)}
            onLongPress={onLongPress}
            accessibilityRole="tab"
            accessibilityLabel={accessibilityLabel}
            accessibilityState={{ selected: selecionada }}
            testID={testID}
            android_ripple={{
              borderless: false,
              radius: 20,
              color: 'rgba(26, 158, 117, 0.12)',
            }}
          >
            {children}
          </Pressable>
        ),
        tabBarActiveTintColor: '#1A9E75',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#F0F0F0',
          height: 100,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        animation: 'fade',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarIcon: ({ color, focused }) => (
            <IconeAbaAnimado focused={focused}>
              <Home size={22} color={focused ? '#145F48' : color} strokeWidth={focused ? 2.5 : 2} />
            </IconeAbaAnimado>
          ),
        }}
      />
      <Tabs.Screen
        name="transacoes"
        options={{
          title: 'Transações',
          tabBarIcon: ({ color, focused }) => (
            <IconeAbaAnimado focused={focused}>
              <ArrowLeftRight size={22} color={focused ? '#145F48' : color} strokeWidth={focused ? 2.5 : 2} />
            </IconeAbaAnimado>
          ),
        }}
      />
      <Tabs.Screen
        name="relatorios"
        options={{
          title: 'Relatórios',
          tabBarIcon: ({ color, focused }) => (
            <IconeAbaAnimado focused={focused}>
              <BarChart2 size={22} color={focused ? '#145F48' : color} strokeWidth={focused ? 2.5 : 2} />
            </IconeAbaAnimado>
          ),
        }}
      />
      <Tabs.Screen
        name="dicas"
        options={{
          title: 'Dicas',
          tabBarIcon: ({ color, focused }) => (
            <IconeAbaAnimado focused={focused}>
              <Lightbulb size={22} color={focused ? '#145F48' : color} strokeWidth={focused ? 2.5 : 2} />
            </IconeAbaAnimado>
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, focused }) => (
            <IconeAbaAnimado focused={focused}>
              <User size={22} color={focused ? '#145F48' : color} strokeWidth={focused ? 2.5 : 2} />
            </IconeAbaAnimado>
          ),
        }}
      />
      <Tabs.Screen
        name="metas"
        options={{
          title: 'Metas',
          tabBarIcon: ({ color, focused }) => (
            <IconeAbaAnimado focused={focused}>
              <Target size={22} color={focused ? '#145F48' : color} strokeWidth={focused ? 2.5 : 2} />
            </IconeAbaAnimado>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconeAba: {
    width: 48,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fundoIconeSelecionado: {
    position: 'absolute',
    width: 36,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#DDEFE6',
  },
});
