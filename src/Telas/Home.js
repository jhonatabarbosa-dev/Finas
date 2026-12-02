import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import globalStyles from '../styles/globalStyles';
import { Database } from '../database/bancodedados';

function formatarMoeda(valor) {
  const valorNumerico = Number(valor);

  if (!Number.isFinite(valorNumerico)) {
    return '';
  }

  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(valorNumerico);
}

function converterNumeroParaCalculo(texto) {
  const apenasNumeros = String(texto).replace(/\D/g, '');

  if (apenasNumeros === '') {
    return 0;
  }

  const valorComCentavos = apenasNumeros.padStart(3, '0');
  const parteInteira = valorComCentavos.slice(0, -2);
  const parteDecimal = valorComCentavos.slice(-2);

  return Number(`${parteInteira}.${parteDecimal}`);
}

function Home() {
  const [limiteEstipulado, setLimiteEstipulado] = useState(0);
  const [totalGasto, setTotalGasto] = useState(0);
  const [transacoes, setTransacoes] = useState([]);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [modalLixeiraVisivel, setModalLixeiraVisivel] = useState(false);
  const [confirmacaoLixeira, setConfirmacaoLixeira] = useState(null);
  
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState(0);
  const [idTransacaoEditando, setIdTransacaoEditando] = useState(null);
  const [editandoNaLixeira, setEditandoNaLixeira] = useState(false);

  useEffect(function() {
    Database.configurarBanco(); 
    
    const dadosSalvos = Database.buscarTransacoes();
    recalcularTotais(dadosSalvos);

    const limiteSalvo = Database.buscarLimite();
    setLimiteEstipulado(limiteSalvo);
  }, []);

  function atualizarLimiteNoBanco(novoLimite) {
    setLimiteEstipulado(novoLimite);
    Database.salvarLimite(novoLimite);
  }

  function abrirModal() {
    setIdTransacaoEditando(null);
    setEditandoNaLixeira(false);
    setNome('');
    setValor(0);
    setModalVisivel(true);
  }

  function fecharModal() {
    setModalVisivel(false);
    setNome('');
    setValor(0);
    setIdTransacaoEditando(null);
    setEditandoNaLixeira(false);
  }

  function iniciarEdicao(transacao, daLixeira = false) {
    setIdTransacaoEditando(transacao.id);
    setEditandoNaLixeira(daLixeira);
    setNome(transacao.nome);
    setValor(transacao.valor);
    setModalVisivel(true);
  }

  function moverParaLixeira(id) {
    const transacaoAlvo = transacoes.find(item => item.id === id);
    if (transacaoAlvo) {
      Database.atualizarTransacao(id, transacaoAlvo.nome, transacaoAlvo.valor, true);
    }

    const transacoesAtualizadas = transacoes.map(function(item) {
      if (item.id === id) {
        return { ...item, deletado: true };
      }
      return item;
    });

    recalcularTotais(transacoesAtualizadas);
  }

  function restaurarTransacao(id) {
    const nomeFinal = nome.trim() || 'Gasto registrado';
    Database.atualizarTransacao(id, nomeFinal, valor, false);

    const transacoesAtualizadas = transacoes.map(function(item) {
      if (item.id === id) {
        return { 
          ...item, 
          nome: nomeFinal,
          valor: valor,
          deletado: false 
        };
      }
      return item;
    });

    recalcularTotais(transacoesAtualizadas);
    fecharModal();
  }

  function excluirDefinitivamente(id) {
    const excluirDaLixeira = editandoNaLixeira;
    Database.excluirDefinitivamente(id);
    const transacoesFiltradas = transacoes.filter(function(item) {
      return item.id !== id;
    });
    recalcularTotais(transacoesFiltradas);
    setConfirmacaoLixeira(null);
    fecharModal();
    if (excluirDaLixeira) {
      setModalLixeiraVisivel(true);
    }
  }
  
  function esvaziarLixeiraCompleta() {
    if (transacoesExcluidas.length === 0) return;

    Database.esvaziarLixeira();
    const transacoesRestantes = transacoes.filter(item => !item.deletado);
    recalcularTotais(transacoesRestantes);
    setConfirmacaoLixeira(null);
  }

  function recalcularTotais(lista) {
    const novoTotalGasto = lista
      .filter(item => !item.deletado)
      .reduce(function(total, item) {
        return total + item.valor;
      }, 0);

    setTotalGasto(novoTotalGasto);
    setTransacoes(lista);
  }

  const inputLimiteRef = useRef(null);
  const inputValorRef = useRef(null);

  function salvarTransacao() {
    const valorConvertido = valor;
    if (valorConvertido <= 0) {
      return;
    }

    const nomeFinal = nome.trim() || 'Gasto registrado';
    let transacoesAtualizadas = [];

    if (idTransacaoEditando) {
      Database.atualizarTransacao(idTransacaoEditando, nomeFinal, valorConvertido, false);

      transacoesAtualizadas = transacoes.map(function(item) {
        if (item.id === idTransacaoEditando) {
          return {
            ...item,
            nome: nomeFinal,
            valor: valorConvertido,
          };
        }
        return item;
      });
    } else {
      const novoId = String(Date.now());
      Database.inserirTransacao(novoId, nomeFinal, valorConvertido);

      transacoesAtualizadas = [{
        id: novoId,
        nome: nomeFinal,
        valor: valorConvertido,
        deletado: false,
      }].concat(transacoes);
    }

    recalcularTotais(transacoesAtualizadas);
    fecharModal();
  }

  const porcentagemConsumida = limiteEstipulado > 0
    ? (totalGasto / limiteEstipulado) * 100
    : 0;
  const limiteUltrapassado = limiteEstipulado > 0 && totalGasto >= limiteEstipulado;
  const pertoDoLimite = limiteEstipulado > 0
    && porcentagemConsumida >= 80
    && !limiteUltrapassado;
  const valorAcimaDoLimite = totalGasto - limiteEstipulado;

  const transacoesAtivas = transacoes.filter(item => !item.deletado);
  const transacoesExcluidas = transacoes.filter(item => item.deletado);

  return (
    <ScrollView 
      style={globalStyles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={true}
    >
     
      <View style={[globalStyles.card, globalStyles.headerCard]}>
        <Text style={globalStyles.balanceLabel}>Limite do Mês</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[globalStyles.balanceValue, { marginRight: 6 }]}>R$ </Text>
          <TextInput
            ref={inputLimiteRef}
            style={[globalStyles.balanceValue, { flex: 1, padding: 0 }]}
            value={formatarMoeda(limiteEstipulado)}
            keyboardType="decimal-pad"
            onChangeText={function(texto) {
              const valorNumerico = converterNumeroParaCalculo(texto);
              atualizarLimiteNoBanco(valorNumerico);

              if (inputLimiteRef.current) {
                inputLimiteRef.current.setNativeProps({
                  selection: { start: texto.length, end: texto.length },
                });
              }
            }}
          />
        </View>

        <View style={{ marginTop: 18 }}>
          <Text style={{ color: '#d1fae5', fontSize: 14, marginBottom: 4 }}>Total Gasto</Text>
          <Text style={{ color: '#ffffff', fontSize: 24, fontWeight: '700' }}>
            R$ {formatarMoeda(totalGasto)}
          </Text>
        </View>

        <View style={{ marginTop: 16 }}>
          <Text style={{ color: '#d1fae5', fontSize: 14, marginBottom: 4 }}>Porcentagem consumida</Text>
          <Text style={{ color: '#ffffff', fontSize: 24, fontWeight: '700' }}>
            {new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(porcentagemConsumida)}%
          </Text>
        </View>
      </View>

      {limiteUltrapassado ? (
        <View style={{
          backgroundColor: '#fee2e2',
          borderColor: '#fca5a5',
          borderWidth: 1,
          borderRadius: 12,
          padding: 14,
          marginBottom: 8,
        }}>
          <Text style={{ color: '#b91c1c', fontSize: 15, fontWeight: '700' }}>
            {valorAcimaDoLimite > 0 ? 'Limite ultrapassado' : 'Limite mensal atingido'}
          </Text>
          <Text style={{ color: '#991b1b', fontSize: 14, marginTop: 4 }}>
            {valorAcimaDoLimite > 0
              ? `Você ultrapassou seu teto em R$ ${formatarMoeda(valorAcimaDoLimite)} (${Math.round(porcentagemConsumida - 100)}% acima do limite).`
              : 'Seus gastos chegaram ao limite mensal.'}
          </Text>
        </View>
      ) : pertoDoLimite ? (
        <View style={{
          backgroundColor: '#fef3c7',
          borderColor: '#fcd34d',
          borderWidth: 1,
          borderRadius: 12,
          padding: 14,
          marginBottom: 8,
        }}>
          <Text style={{ color: '#92400e', fontSize: 15, fontWeight: '700' }}>
            Você está perto de atingir o limite
          </Text>
          <Text style={{ color: '#78350f', fontSize: 14, marginTop: 4 }}>
            Já utilizou {Math.round(porcentagemConsumida)}% do limite mensal.
          </Text>
        </View>
      ) : null}

      <TouchableOpacity
        style={[globalStyles.actionButton, globalStyles.successButton, {
          flex: 0,
          flexShrink: 0,
          width: '100%',
          alignSelf: 'stretch',
          minHeight: 48,
          paddingVertical: 14,
          paddingHorizontal: 24,
          marginHorizontal: 0,
          marginVertical: 8,
        }]}
        onPress={abrirModal}
      >
        <Text
          style={[globalStyles.actionButtonText, {
            color: '#ffffff',
            fontWeight: '700',
            textAlign: 'center',
            flexShrink: 0,
          }]}
          numberOfLines={1}
        >
          Adicionar gasto
        </Text>
      </TouchableOpacity>

      <View style={globalStyles.card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Text style={[globalStyles.sectionHeader, { marginBottom: 0 }]}>Gastos registrados</Text>
          <TouchableOpacity 
            onPress={() => setModalLixeiraVisivel(true)}
            style={{ padding: 6, backgroundColor: '#f3f4f6', borderRadius: 8 }}
          >
            <Text style={{ fontSize: 14, fontWeight: '600', color: '#374151' }}>🗑️ Lixeira ({transacoesExcluidas.length})</Text>
          </TouchableOpacity>
        </View>

        {transacoesAtivas.length === 0 ? (
          <View style={globalStyles.placeholderBox}>
            <Text style={globalStyles.placeholderText}>
              Nenhum gasto registrado ainda. Comece adicionando seu primeiro item.
            </Text>
          </View>
        ) : (
          transacoesAtivas.map(function(item) {
            return (
              <TouchableOpacity
                key={item.id}
                onPress={function() {
                  iniciarEdicao(item, false);
                }}
              >
                <View style={[globalStyles.transactionItem, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}> 
                  <View style={{ flex: 1, marginRight: 12 }}>
                    <Text style={globalStyles.transactionName}>{item.nome}</Text>
                    <Text style={[globalStyles.transactionValue, { color: '#ef4444' }]}>
                      -R$ {formatarMoeda(item.valor)}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={function(event) {
                      if (event && event.stopPropagation) {
                        event.stopPropagation();
                      }
                      moverParaLixeira(item.id);
                    }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={{ padding: 4 }}
                  >
                    <Text style={{ fontSize: 18 }}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      <Modal visible={modalVisivel} transparent animationType="slide">
        <View style={globalStyles.modalOverlay}>
          <View style={globalStyles.modalContent}>
            <Text style={globalStyles.modalTitle}>
              {editandoNaLixeira ? 'Gasto Arquivado' : (idTransacaoEditando !== null ? 'Editar Gasto' : 'Registrar Gasto')}
            </Text>

            <TextInput
              style={globalStyles.input}
              placeholder="Nome do Gasto"
              placeholderTextColor="#9ca3af"
              value={nome}
              onChangeText={setNome}
            />

            <TextInput
              ref={inputValorRef}
              style={globalStyles.input}
              placeholder="Valor"
              placeholderTextColor="#9ca3af"
              keyboardType="decimal-pad"
              value={formatarMoeda(valor)}
              onChangeText={function(texto) {
                const valorNumerico = converterNumeroParaCalculo(texto);
                setValor(valorNumerico);
                if (inputValorRef.current) {
                  inputValorRef.current.setNativeProps({
                    selection: { start: texto.length, end: texto.length },
                  });
                }
              }}
            />

            <View style={{ width: '100%', marginTop: 16 }}>
              {!editandoNaLixeira ? (
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <TouchableOpacity
                    style={[globalStyles.actionButton, globalStyles.successButton, { flex: 1, marginRight: 8 }]}
                    onPress={salvarTransacao}
                  >
                    <Text style={globalStyles.actionButtonText}>Salvar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[globalStyles.actionButton, globalStyles.modalCancelButton, { flex: 1 }]}
                    onPress={fecharModal}
                  >
                    <Text style={[globalStyles.actionButtonText, { color: '#111827' }]}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
                  <TouchableOpacity
                    style={[globalStyles.actionButton, { backgroundColor: '#3b82f6', flex: 1, marginRight: 6 }]}
                    onPress={() => restaurarTransacao(idTransacaoEditando)}
                  >
                    <Text style={[globalStyles.actionButtonText, { fontSize: 13 }]}>Restaurar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[globalStyles.actionButton, { backgroundColor: '#ef4444', flex: 1, marginRight: 6 }]}
                    onPress={() => setConfirmacaoLixeira({
                      tipo: 'excluir',
                      id: idTransacaoEditando,
                    })}
                  >
                    <Text style={[globalStyles.actionButtonText, { fontSize: 13 }]} numberOfLines={1}>
                      Excluir
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[globalStyles.actionButton, globalStyles.modalCancelButton, { flex: 1 }]}
                    onPress={function() {
                      setModalVisivel(false);
                      if (editandoNaLixeira) {
                        setModalLixeiraVisivel(true);
                      }
                    }}
                  >
                    <Text style={[globalStyles.actionButtonText, { fontSize: 13, color: '#111827' }]}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

          </View>
        </View>
      </Modal>

      <Modal visible={modalLixeiraVisivel} transparent animationType="fade">
  
  <View style={globalStyles.modalOverlay}>
    <View style={[globalStyles.modalContent, { maxHeight: '80%', width: '90%' }]}>
    
      <View style={{ 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        width: '100%', 
        marginBottom: 16,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6'
      }}>
        <Text style={[globalStyles.modalTitle, { marginBottom: 0, flex: 1, marginRight: 8 }]}>
          🗑️ Itens Excluídos
        </Text>
        
        {transacoes.filter(item => item.deletado).length > 0 ? (
          <TouchableOpacity 
            onPress={() => setConfirmacaoLixeira({ tipo: 'esvaziar' })}
            style={{ 
              backgroundColor: '#fee2e2', 
              paddingVertical: 8, 
              paddingHorizontal: 14, 
              borderRadius: 6,
              borderWidth: 1,
              borderColor: '#fca5a5'
            }}
          >
            <Text style={{ color: '#ef4444', fontWeight: 'bold', fontSize: 13 }} numberOfLines={1}>
              Esvaziar
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

            <ScrollView style={{ width: '100%', maxHeight: 300 }}>
        {transacoesExcluidas.length === 0 ? (
          <Text style={[globalStyles.placeholderText, { textAlign: 'center', marginVertical: 20 }]}>
            Sua lixeira está vazia.
          </Text>
        ) : (
          transacoesExcluidas.map(function(item) {
            return (
              <TouchableOpacity
                key={item.id}
                style={{ padding: 14, borderBottomWidth: 1, borderBottomColor: '#e5e7eb', width: '100%' }}
                onPress={function() {
                  setModalLixeiraVisivel(false);
                  iniciarEdicao(item, true);
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontWeight: '600', color: '#374151', fontSize: 16 }}>{item.nome}</Text>
                  <Text style={{ color: '#9ca3af', textDecorationLine: 'line-through', fontSize: 15 }}>
                    R$ {formatarMoeda(item.valor)}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <TouchableOpacity
        style={{ 
          marginTop: 16, 
          width: '100%', 
          height: 50,          
          backgroundColor: '#e5e7eb', 
          borderRadius: 8,            
          justifyContent: 'center',   
          alignItems: 'center',
          borderWidth: 1,
          borderColor: '#d1d5db'      
        }}
        onPress={() => setModalLixeiraVisivel(false)}
      >
        <Text style={{ color: '#111827', fontWeight: 'bold', fontSize: 16 }}>
          Fechar Lixeira
        </Text>
      </TouchableOpacity>

    </View>
  </View>
</Modal>

      <Modal visible={confirmacaoLixeira !== null} transparent animationType="fade">
        <View style={globalStyles.modalOverlay}>
          <View style={[globalStyles.modalContent, { maxWidth: 440 }]}>
            <Text style={globalStyles.modalTitle}>
              {confirmacaoLixeira?.tipo === 'excluir' ? 'Excluir permanentemente?' : 'Esvaziar lixeira?'}
            </Text>
            <Text style={{ color: '#4b5563', fontSize: 15, marginBottom: 20 }}>
              {confirmacaoLixeira?.tipo === 'excluir'
                ? 'Este gasto será excluído para sempre. Esta ação não pode ser desfeita.'
                : 'Todos os itens da lixeira serão excluídos para sempre. Esta ação não pode ser desfeita.'}
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <TouchableOpacity
                style={[globalStyles.actionButton, globalStyles.modalCancelButton, { flex: 0, minWidth: 100 }]}
                onPress={() => setConfirmacaoLixeira(null)}
              >
                <Text style={[globalStyles.actionButtonText, { color: '#111827' }]} numberOfLines={1}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[globalStyles.actionButton, globalStyles.dangerButton, { flex: 0, minWidth: 100 }]}
                onPress={() => {
                  if (confirmacaoLixeira?.tipo === 'excluir') {
                    excluirDefinitivamente(confirmacaoLixeira.id);
                  } else if (confirmacaoLixeira?.tipo === 'esvaziar') {
                    esvaziarLixeiraCompleta();
                  }
                }}
              >
                <Text style={globalStyles.actionButtonText} numberOfLines={1}>
                  {confirmacaoLixeira?.tipo === 'esvaziar' ? 'Esvaziar' : 'Excluir'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

</ScrollView>
  );
}

export default Home;