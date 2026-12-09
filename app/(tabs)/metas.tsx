import { useFocusEffect } from 'expo-router';
import { Check, Plus, Target, Trash2 } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Alert, Animated, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ModalDeposito, ModalNovaMeta } from '../../components/MetasModais';
import type { Meta } from '../../types';
import { formatarMoeda } from '../../utils/formatacao';
import { atualizarProgressoDaMeta, buscarMetas, consultarValoresAtuaisDaMeta, criarMeta, excluirMeta as excluirMetaNoBanco } from '../../utils/requisicoes';
import { headersAutenticados, obterUsuarioDaSessao } from '../../utils/sessao';
import { estiloEntradaCascata, useAnimacaoCascata } from '../../utils/animacoes';
import { validarEntradaTexto } from '../../utils/validacaoSeguranca';

// Carrega, cria, exclui e atualiza o progresso das metas do usuário.
// Usa callbacks dos modais para executar as operações e atualizar a lista exibida.
export default function Metas() {
  const [metas, setMetas] = useState<Meta[]>([]);
  const [carregandoMetas, setCarregandoMetas] = useState(true);
  const [erroMetas, setErroMetas] = useState<string | null>(null);
  const [metaSelecionada, setMetaSelecionada] = useState<string | null>(null);
  const [valorDeposito, setValorDeposito] = useState('');
  const [modalAberto, setModalAberto] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [valorObjetivoTexto, setValorObjetivoTexto] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [depositando, setDepositando] = useState(false);
  const [excluindoMetaId, setExcluindoMetaId] = useState<string | null>(null);

  // Busca as metas atuais do usuário e atualiza os estados de carregamento/erro.
  async function carregarMetas() {
    // Atualizo as metas quando a tela abre para mostrar os valores atuais.
    setCarregandoMetas(true);
    try {
      const usuario = await obterUsuarioDaSessao();
      if (!usuario) throw new Error('Usuário não autenticado.');
      const metasRecebidas = await buscarMetas(usuario.id, await headersAutenticados());
      setMetas(metasRecebidas);
      setErroMetas(null);
    } catch (detalhesErro) {
      console.error('Erro ao carregar metas:', detalhesErro);
      setErroMetas('Não foi possível carregar as metas.');
    } finally {
      setCarregandoMetas(false);
    }
  }

  // Executa toda vez que a aba "Metas" entra em foco no Expo Router
  useFocusEffect(
    useCallback(() => {
      carregarMetas();
    }, [])
  );

  // Cria uma meta no banco e recarrega a lista apresentada na tela.
  async function adicionarMeta(tituloMeta: string, valorObjetivo: number) {
    const usuario = await obterUsuarioDaSessao();
    if (!usuario) return { sucesso: false, mensagem: 'Você precisa estar autenticado.' };
    await criarMeta(usuario.id, tituloMeta, valorObjetivo, await headersAutenticados());
    await carregarMetas();
    return { sucesso: true, mensagem: '' };
  }

  // Exclui a meta selecionada e atualiza os dados mostrados.
  async function excluirMeta(metaId: string) {
    const usuario = await obterUsuarioDaSessao();
    if (!usuario) return { sucesso: false, mensagem: 'Você precisa estar autenticado.' };
    await excluirMetaNoBanco(usuario.id, metaId, await headersAutenticados());
    await carregarMetas();
    return { sucesso: true, mensagem: '' };
  }

  // Soma um depósito ao progresso atual, protegendo contra atualização concorrente.
  async function depositar(metaId: string, valorDeposito: number) {
    const usuario = await obterUsuarioDaSessao();
    if (!usuario) return { sucesso: false, mensagem: 'Você precisa estar autenticado.' };
    const cabecalhosAutenticados = await headersAutenticados();
    const valoresAtuaisMeta = await consultarValoresAtuaisDaMeta(usuario.id, metaId, cabecalhosAutenticados);
    if (!valoresAtuaisMeta) return { sucesso: false, mensagem: 'Não foi possível consultar a meta.' };
    const valorAnterior = Number(valoresAtuaisMeta.valor_atual);
    // Busco o valor de novo para não apagar uma alteração feita em outro lugar.
    const novoValor = valorAnterior + valorDeposito;
    await atualizarProgressoDaMeta(usuario.id, metaId, valorAnterior, novoValor, cabecalhosAutenticados);
    await carregarMetas();
    return { sucesso: true, mensagem: '' };
  }

  const metasEmAndamento = (metas ?? []).filter(
    (metaAtual: Meta) => metaAtual.atual < metaAtual.total
  );

  const metasConcluidas = (metas ?? []).filter(
    (metaAtual: Meta) => metaAtual.atual >= metaAtual.total
  );
  const { animacoes: animacoesMetasAtivas } = useAnimacaoCascata(metasEmAndamento.length, 0, 80, carregandoMetas);
  const { animacoes: animacoesMetasConcluidas } = useAnimacaoCascata(metasConcluidas.length, 0, 80, carregandoMetas);

  // Valida os campos do formulário e solicita a criação da meta.
  const salvarNovaMeta = async () => {
    // Antes de mandar para o banco, confiro os campos e transformo a vírgula em ponto.
    if (salvando) return;

    const tituloLimpo = titulo.trim();
    if (!tituloLimpo) {
      Alert.alert('Título obrigatório', 'Informe um título para a meta.');
      return;
    }
    const validacaoTitulo = validarEntradaTexto(tituloLimpo, 80);
    if (!validacaoTitulo.valida) {
      Alert.alert('Dados inválidos', validacaoTitulo.mensagem);
      return;
    }

    if (!valorObjetivoTexto.trim()) {
      Alert.alert('Valor obrigatório', 'Informe o valor necessário para a meta.');
      return;
    }

    const valorObjetivo = Number(valorObjetivoTexto.trim().replace(',', '.'));
    if (!Number.isFinite(valorObjetivo) || valorObjetivo <= 0) {
      Alert.alert('Valor inválido', 'Informe um valor maior que zero.');
      return;
    }

    setSalvando(true);
    try {
      const resultadoOperacao = await adicionarMeta(tituloLimpo, valorObjetivo);

      if (!resultadoOperacao.sucesso) {
        Alert.alert('Erro ao criar meta', resultadoOperacao.mensagem);
        return;
      }

      Alert.alert('Sucesso', 'Meta criada com sucesso!');
      setTitulo('');
      setValorObjetivoTexto('');
      setModalAberto(false);
    } catch (detalhesErro) {
      console.error('Erro inesperado ao criar meta:', detalhesErro);
      Alert.alert('Erro ao criar meta', 'Não foi possível criar a meta. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExclusao = (metaId: string) => {
    if (excluindoMetaId === metaId) return;

    Alert.alert('Excluir meta', 'Deseja realmente excluir esta meta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          setExcluindoMetaId(metaId);
          try {
            const resultadoOperacao = await excluirMeta(metaId);
            if (!resultadoOperacao.sucesso) {
              Alert.alert('Erro ao excluir', resultadoOperacao.mensagem);
            }
          } catch (detalhesErro) {
            console.error('Erro inesperado ao excluir meta:', detalhesErro);
            Alert.alert('Erro ao excluir', 'Não foi possível excluir a meta. Tente novamente.');
          } finally {
            setExcluindoMetaId(null);
          }
        },
      },
    ]);
  };

  // Valida o valor e a meta antes de solicitar o depósito.
  const confirmarDeposito = async () => {
    if (depositando || !metaSelecionada) return;

    if (!valorDeposito.trim()) {
      Alert.alert('Valor obrigatório', 'Informe o valor do depósito.');
      return;
    }

    const valorDepositoNumerico = Number(valorDeposito.trim().replace(',', '.'));
    if (!Number.isFinite(valorDepositoNumerico) || valorDepositoNumerico <= 0) {
      Alert.alert('Valor inválido', 'Informe um valor maior que zero.');
      return;
    }

    const metaSelecionadaAtual = metas.find((metaAtual: Meta) => metaAtual.id === metaSelecionada);
    if (!metaSelecionadaAtual) {
      Alert.alert('Meta não encontrada', 'Não foi possível localizar a meta selecionada.');
      return;
    }

    const valorRestanteMeta = metaSelecionadaAtual.total - metaSelecionadaAtual.atual;
    // Não deixo depositar mais dinheiro do que falta para a meta.
    if (valorRestanteMeta <= 0) {
      Alert.alert('Meta concluída', 'Esta meta já foi concluída.');
      return;
    }

    if (valorDepositoNumerico > valorRestanteMeta) {
      Alert.alert(
        'Valor acima do necessário',
        `Faltam R$ ${formatarMoeda(valorRestanteMeta)} para concluir esta meta.`
      );
      return;
    }

    setDepositando(true);
    try {
      const resultadoOperacao = await depositar(metaSelecionada, valorDepositoNumerico);
      if (!resultadoOperacao.sucesso) {
        Alert.alert('Erro ao depositar', resultadoOperacao.mensagem);
        return;
      }

      Alert.alert('Sucesso', 'Depósito realizado!');
      setValorDeposito('');
      setMetaSelecionada(null);
    } catch (detalhesErro) {
      console.error('Erro inesperado ao depositar:', detalhesErro);
      Alert.alert('Erro ao depositar', 'Não foi possível realizar o depósito. Tente novamente.');
    } finally {
      setDepositando(false);
    }
  };

  if (carregandoMetas) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text>Carregando metas...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
    >

      {/* Cabeçalho */}
      <View style={styles.header}>
        <View>
          <Text style={styles.titulo}>Metas de Economia</Text>
          <Text style={styles.subtitulo}>Realize seus sonhos com planejamento</Text>
        </View>
        <TouchableOpacity style={styles.btnNova} onPress={() => setModalAberto(true)}>
          <Plus size={16} color="#fff" />
          <Text style={styles.btnNovaTexto}>Nova Meta</Text>
        </TouchableOpacity>
      </View>

      {erroMetas && (
        <View style={styles.erroCard}>
          <Text style={styles.erroTexto}>{erroMetas}</Text>
        </View>
      )}

      {/* Em andamento */}
      {metasEmAndamento.length > 0 && (
        <>
          <Text style={styles.secaoTitulo}>EM ANDAMENTO</Text>
          {metasEmAndamento.map((metaAtual: Meta, indiceMeta) => {
            const percentualConcluido =
              metaAtual.total > 0
                ? Math.min(Math.round((metaAtual.atual / metaAtual.total) * 100), 100)
                : 0;
            const animacao = animacoesMetasAtivas[indiceMeta];
            return (
              <Animated.View
                key={metaAtual.id}
                style={[styles.card, estiloEntradaCascata(animacao)]}
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.metaTitulo}>{metaAtual.titulo}</Text>
                  <TouchableOpacity
                    onPress={() => confirmarExclusao(metaAtual.id)}
                    disabled={excluindoMetaId === metaAtual.id}
                  >
                    <Trash2 size={18} color="#ccc" />
                  </TouchableOpacity>
                </View>

                <View style={styles.progressoBg}>
                  <View style={[styles.progressoFill, { width: `${percentualConcluido}%` }]} />
                </View>

                <View style={styles.cardFooter}>
                  <View>
                    <Text style={styles.valorAtual}>R$ {formatarMoeda(metaAtual.atual)}</Text>
                    <Text style={styles.valorTotal}>de R$ {formatarMoeda(metaAtual.total)}</Text>
                  </View>
                  <Text style={styles.pct}>{percentualConcluido}%</Text>
                </View>

                <TouchableOpacity style={styles.btnDepositar} onPress={() => setMetaSelecionada(metaAtual.id)}>
                  <Text style={styles.btnDepositarTexto}>+ Depositar</Text>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </>
      )}

      {/* Concluídas */}
      {metasConcluidas.length > 0 && (
        <>
          <Text style={styles.secaoTitulo}>CONCLUÍDAS</Text>
          {metasConcluidas.map((metaAtual: Meta, indiceMeta) => {
            const animacao = animacoesMetasConcluidas[indiceMeta];
            return (
            <Animated.View
              key={metaAtual.id}
              style={[styles.card, styles.cardConcluida, estiloEntradaCascata(animacao)]}
            >
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.metaTitulo}>{metaAtual.titulo}</Text>
                  <Text style={styles.concluidaTexto}>Concluída! R$ {formatarMoeda(metaAtual.total)}</Text>
                </View>
                <Check size={22} color="#1A9E75" />
              </View>
            </Animated.View>
          );})}
        </>
      )}

      {/* Vazio */}
      {!erroMetas && (metas ?? []).length === 0 && (
        <View style={styles.vazio}>
          <Target size={48} color="#1A9E75" />
          <Text style={styles.vazioTitulo}>Nenhuma meta ainda</Text>
          <Text style={styles.vazioSubtitulo}>Crie sua primeira meta e comece a economizar!</Text>
        </View>
      )}

      <ModalNovaMeta visivel={modalAberto} titulo={titulo} total={valorObjetivoTexto} salvando={salvando} setTitulo={setTitulo} setTotal={setValorObjetivoTexto} salvar={salvarNovaMeta} fechar={() => setModalAberto(false)} />
      <ModalDeposito visivel={metaSelecionada !== null} valor={valorDeposito} depositando={depositando} setValor={setValorDeposito} confirmar={confirmarDeposito} fechar={() => setMetaSelecionada(null)} />

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    paddingTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titulo: { fontSize: 22, fontWeight: 'bold' },
  subtitulo: { fontSize: 13, color: '#888', marginTop: 2 },
  btnNova: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A9E75',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  btnNovaTexto: { color: '#fff', fontWeight: '600', fontSize: 14 },
  erroCard: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
    borderWidth: 1,
    borderRadius: 10,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
  },
  erroTexto: { color: '#BE123C', fontSize: 13, textAlign: 'center' },
  secaoTitulo: {
    fontSize: 11,
    fontWeight: '700',
    color: '#888',
    letterSpacing: 1,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  cardConcluida: { opacity: 0.8 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  metaTitulo: { fontSize: 16, fontWeight: 'bold' },
  progressoBg: {
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    height: 8,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressoFill: { backgroundColor: '#1A9E75', height: 8 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  valorAtual: { fontSize: 15, fontWeight: 'bold' },
  valorTotal: { fontSize: 12, color: '#888' },
  pct: { fontSize: 20, fontWeight: 'bold', color: '#1A9E75' },
  btnDepositar: {
    borderWidth: 1.5,
    borderColor: '#1A9E75',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  btnDepositarTexto: { color: '#1A9E75', fontWeight: '600' },
  concluidaTexto: { fontSize: 13, color: '#1A9E75', marginTop: 2 },
  vazio: { alignItems: 'center', marginTop: 80, paddingHorizontal: 32 },
  vazioIcone: { fontSize: 48, marginBottom: 16 },
  vazioTitulo: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  vazioSubtitulo: { fontSize: 14, color: '#888', textAlign: 'center' },
});
