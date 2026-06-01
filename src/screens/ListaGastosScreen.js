import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { listarGastos, deletarGasto } from '../services/api';

export default function ListaGastosScreen({ navigation }) {
  const [gastos, setGastos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const carregarGastos = async () => {
    try {
      setLoading(true);
      const dados = await listarGastos();
      setGastos(dados);
      const soma = dados.reduce((acc, g) => acc + g.valor, 0);
      setTotal(soma);
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível carregar os gastos. Verifique o servidor.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregarGastos();
    }, [])
  );

  const confirmarDelete = (id) => {
    Alert.alert(
      'Remover gasto',
      'Tem certeza que deseja remover este gasto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Remover', style: 'destructive', onPress: () => handleDelete(id) },
      ]
    );
  };

  const handleDelete = async (id) => {
    try {
      await deletarGasto(id);
      carregarGastos();
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível remover o gasto.');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardInfo}
        onPress={() => navigation.navigate('FormGasto', { gasto: item })}
      >
        <Text style={styles.descricao}>{item.descricao}</Text>
        <Text style={styles.categoria}>{item.categoria}</Text>
        <Text style={styles.data}>{item.data}</Text>
      </TouchableOpacity>
      <View style={styles.cardDireita}>
        <Text style={styles.valor}>R$ {Number(item.valor).toFixed(2)}</Text>
        <TouchableOpacity onPress={() => confirmarDelete(item.id)}>
          <Text style={styles.btnDelete}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>Total do mês</Text>
        <Text style={styles.totalValor}>R$ {total.toFixed(2)}</Text>
      </View>

      <FlatList
        data={gastos}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.vazio}>Nenhum gasto cadastrado ainda.</Text>
        }
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('FormGasto', {})}
      >
        <Text style={styles.fabText}>+ Novo Gasto</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  totalBox: {
    backgroundColor: '#6C63FF',
    padding: 24,
    alignItems: 'center',
  },
  totalLabel: { color: '#fff', fontSize: 14, opacity: 0.85 },
  totalValor: { color: '#fff', fontSize: 32, fontWeight: 'bold', marginTop: 4 },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 10,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
  },
  cardInfo: { flex: 1 },
  descricao: { fontSize: 16, fontWeight: '600', color: '#333' },
  categoria: { fontSize: 13, color: '#888', marginTop: 2 },
  data: { fontSize: 12, color: '#aaa', marginTop: 2 },
  cardDireita: { alignItems: 'flex-end', gap: 8 },
  valor: { fontSize: 16, fontWeight: 'bold', color: '#6C63FF' },
  btnDelete: { fontSize: 20 },
  vazio: { textAlign: 'center', marginTop: 60, color: '#aaa', fontSize: 16 },
  fab: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
    backgroundColor: '#6C63FF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});