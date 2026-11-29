import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { obterSessaoValida } from '../utils/sessao';

const PALAVRAS_SLOGAN = ['Aprenda.', 'Planeje.', 'Conquiste.'];
const DURACAO_FADE = 700;
const DURACAO_ESPERA_BOAS_VINDAS = 1400;
const DURACAO_FADE_SAIDA = 500;
const DURACAO_MOVIMENTO_PALAVRA = 450;
const DURACAO_ENTRADA_LOGO = 800;
const DURACAO_ESPERA_LOGO = 2500;
const ESCALA_CIRCULO_BOAS_VINDAS = 1.52;
const FONTE_ELEGANTE = Platform.select({
  ios: 'Palatino',
  android: 'serif',
  web: '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, serif',
  default: 'serif',
});
const DURACAO_ABERTURA =
  DURACAO_FADE +
  DURACAO_ESPERA_BOAS_VINDAS +
  DURACAO_FADE_SAIDA +
  PALAVRAS_SLOGAN.length * DURACAO_MOVIMENTO_PALAVRA * 2 +
  DURACAO_ENTRADA_LOGO +
  DURACAO_ESPERA_LOGO;

export default function Splash() {
  const router = useRouter();
  const [opacidadeBoasVindas] = useState(() => new Animated.Value(0));
  const [escalaCirculo] = useState(() => new Animated.Value(1));
  const [opacidadeMarca] = useState(() => new Animated.Value(0));
  const [escalaMarca] = useState(() => new Animated.Value(0.82));
  const [opacidadeTitulo] = useState(() => new Animated.Value(0));
  const [opacidadesPalavras] = useState(() => PALAVRAS_SLOGAN.map(() => new Animated.Value(0)));
  const [posicoesPalavras] = useState(() => PALAVRAS_SLOGAN.map(() => new Animated.Value(0)));
  const [progresso] = useState(() => new Animated.Value(0));

  const navegarAposAbertura = useCallback(async () => {
    try {
      const sessaoAtiva = await obterSessaoValida();
      router.replace(sessaoAtiva ? '/(tabs)' : '/intro');
    } catch (erro) {
      console.error('Não foi possível verificar a sessão durante a abertura:', erro);
      router.replace('/intro');
    }
  }, [router]);

  useEffect(() => {
    const animacoesPalavras = opacidadesPalavras.map((opacidade, indice) =>
      Animated.sequence([
        Animated.parallel([
          Animated.timing(opacidade, {
            toValue: 1,
            duration: DURACAO_MOVIMENTO_PALAVRA,
            useNativeDriver: true,
          }),
          Animated.timing(posicoesPalavras[indice], {
            toValue: -30,
            duration: DURACAO_MOVIMENTO_PALAVRA,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(posicoesPalavras[indice], {
          toValue: 0,
          duration: DURACAO_MOVIMENTO_PALAVRA,
          useNativeDriver: true,
        }),
      ])
    );

    const animacaoMarca = Animated.parallel([
      Animated.timing(opacidadeMarca, {
        toValue: 1,
        duration: DURACAO_ENTRADA_LOGO,
        useNativeDriver: true,
      }),
      Animated.spring(escalaMarca, {
        toValue: 1,
        damping: 14,
        stiffness: 80,
        useNativeDriver: true,
      }),
      Animated.timing(opacidadeTitulo, {
        toValue: 1,
        duration: DURACAO_ENTRADA_LOGO,
        useNativeDriver: true,
      }),
    ]);

    const sequenciaAbertura = Animated.sequence([
      Animated.parallel([
        Animated.timing(opacidadeBoasVindas, {
          toValue: 1,
          duration: DURACAO_FADE,
          useNativeDriver: true,
        }),
        Animated.timing(escalaCirculo, {
          toValue: ESCALA_CIRCULO_BOAS_VINDAS,
          duration: DURACAO_FADE,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(DURACAO_ESPERA_BOAS_VINDAS),
      Animated.parallel([
        Animated.timing(opacidadeBoasVindas, {
          toValue: 0,
          duration: DURACAO_FADE_SAIDA,
          useNativeDriver: true,
        }),
        Animated.timing(escalaCirculo, {
          toValue: 1,
          duration: DURACAO_FADE_SAIDA,
          useNativeDriver: true,
        }),
      ]),
      ...animacoesPalavras,
      animacaoMarca,
      Animated.delay(DURACAO_ESPERA_LOGO),
    ]);

    sequenciaAbertura.start(({ finished }) => {
      if (finished) {
        void navegarAposAbertura();
      }
    });
    Animated.timing(progresso, {
      toValue: 1,
      duration: DURACAO_ABERTURA,
      useNativeDriver: true,
    }).start();

    return () => {
      sequenciaAbertura.stop();
      progresso.stopAnimation();
    };
  }, [
    opacidadeBoasVindas,
    escalaCirculo,
    opacidadeMarca,
    escalaMarca,
    opacidadeTitulo,
    opacidadesPalavras,
    posicoesPalavras,
    progresso,
    router,
    navegarAposAbertura,
  ]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.decoracaoSuperior} />
      <View style={styles.decoracaoInferior} />

      <View style={styles.conteudo}>
        <Animated.View
          style={[
            styles.marcaContainer,
            {
              transform: [{ scale: escalaCirculo }],
            },
          ]}
        >
          <View style={styles.marcaHalo} />
          <Animated.View style={[styles.boasVindas, { opacity: opacidadeBoasVindas }]}>
            <Text style={styles.boasVindasTexto}>Bem-vindo ao</Text>
            <Text style={styles.boasVindasMarca}>EduFinance</Text>
          </Animated.View>
          <Animated.Image
            source={require('../assets/images/fundoTransparante.png')}
            style={[
              styles.logo,
              {
                opacity: opacidadeMarca,
                transform: [{ scale: escalaMarca }],
              },
            ]}
            resizeMode="contain"
            accessibilityLabel="Símbolo do EduFinance"
          />
        </Animated.View>

        <Animated.View style={[styles.textos, { opacity: opacidadeTitulo }]}>
          <Text style={styles.titulo}>EduFinance</Text>
        </Animated.View>

        <View style={styles.sloganContainer}>
          <View style={styles.palavrasSlogan}>
            {PALAVRAS_SLOGAN.map((palavra, indice) => (
              <Animated.Text
                key={palavra}
                style={[
                  styles.subtitulo,
                  styles.palavraSlogan,
                  {
                    opacity: opacidadesPalavras[indice],
                    transform: [{ translateY: posicoesPalavras[indice] }],
                  },
                ]}
              >
                {palavra}
              </Animated.Text>
            ))}
          </View>
        </View>

        <View style={styles.progressoTrilho}>
          <Animated.View
            style={[
              styles.progresso,
              {
                transform: [
                  {
                    scaleX: progresso,
                  },
                ],
              },
            ]}
          />
        </View>
      </View>

      <Text style={styles.rodape}>Sua jornada financeira começa aqui</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#F4FAF7',
  },
  decoracaoSuperior: {
    position: 'absolute',
    top: -150,
    right: -120,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: '#E4F3EC',
  },
  decoracaoInferior: {
    position: 'absolute',
    bottom: -190,
    left: -130,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: '#EAF3F8',
  },
  conteudo: {
    alignItems: 'center',
    marginTop: -24,
  },
  marcaContainer: {
    width: 176,
    height: 176,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 48,
  },
  marcaHalo: {
    position: 'absolute',
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: '#E5F4ED',
  },
  boasVindas: {
    position: 'absolute',
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  boasVindasTexto: {
    color: '#102E56',
    fontFamily: FONTE_ELEGANTE,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  boasVindasMarca: {
    marginTop: 4,
    color: '#17835E',
    fontFamily: FONTE_ELEGANTE,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  logo: {
    width: 132,
    height: 132,
    position: 'absolute',
  },
  textos: {
    alignItems: 'center',
    minHeight: 41,
  },
  titulo: {
    color: '#102E56',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1,
  },
  subtitulo: {
    marginTop: 8,
    color: '#17835E',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  sloganContainer: {
    minHeight: 24,
    alignItems: 'center',
  },
  palavrasSlogan: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  palavraSlogan: {
    marginTop: 8,
  },
  progressoTrilho: {
    width: 96,
    height: 4,
    overflow: 'hidden',
    borderRadius: 2,
    marginTop: 38,
    backgroundColor: '#DCEBE3',
  },
  progresso: {
    width: '100%',
    height: '100%',
    borderRadius: 2,
    backgroundColor: '#15956A',
  },
  rodape: {
    position: 'absolute',
    bottom: 24,
    color: '#71867D',
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
});
