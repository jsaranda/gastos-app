import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ScrollView, ActivityIndicator
} from 'react-native';
import { criarGasto, atualizarGasto } from '../services/api';

const CATEGORIAS = [
  'Alimentação', 'Transporte', 'Saúde', 'Educação',
  'Lazer', 'Moradia', 'Roupas', 'Outros'
];

export default function FormGastoScreen({ navigation, route }) {
  const gastoExistente = route.params?.gasto;
  const editando = !!gastoExistente?.id;

  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [categoria, setCategoria] = useState('');
  const [data, setData] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editando) {
      setDescricao(gastoExistente.descricao);
      setValor(String(gastoExistente.valor));
      setCategoria(gastoExistente.categoria);
      setData(gastoExistente.data);
    } else {
      const hoje = new Date().toISOString().split('T')[0];
      setData(hoje);
    }

    navigation.setOptions({
      title: editando ? 'Editar Gasto' : 'Novo Gasto',
    });
  }, []);

  const validar = () => {
    if (!descricao.trim()) { Alert.alert('Atenção', 'Informe a descrição.'); return false; }
    if (!valor || isNaN(Number(valor))) { Alert.alert('Atenção', 'Informe um valor válido.'); return false; }
    if (!categoria) { Alert.alert('Atenção', 'Selecione uma categoria.'); return false; }
    if (!data.match(/^\d{4}-\d{2}-\d{2}$/)) { Alert.alert('Atenção', 'Data no formato AAAA-MM-DD.'); return false; }
    return true;
  };

  const handleSalvar = async () => {
    if (!validar()) return;

    const payload = {
      descricao: descricao.trim(),
      valor: Number(valor),
      categoria,
      data,
    };

    try {
      setLoading(true);
      if (editando) {
        await atualizarGasto(gastoExistente.id, payload);
      } else {
        await criarGasto(payload);
      }
      navigation.goBack();
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível salvar o gasto. Verifique o servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Descrição</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Almoço, Uber, Farmácia..."
        value={descricao}
        onChangeText={setDescricao}
      />

      <Text style={styles.label}>Valor (R$)</Text>
      <TextInput
        style={styles.input}
        placeholder="0.00"
        value={valor}
        onChangeText={setValor}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Data (AAAA-MM-DD)</Text>
      <TextInput
        style={styles.input}
        placeholder="2025-06-01"
        value={data}
        onChangeText={setData}
      />

      <Text style={styles.label}>Categoria</Text>
      <View style={styles.categorias}>
        {CATEGORIAS.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.catBtn, categoria === cat && styles.catBtnAtivo]}
            onPress={() => setCategoria(cat)}
          >
            <Text style={[styles.catTexto, categoria === cat && styles.catTextoAtivo]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.btnSalvar, loading && { opacity: 0.7 }]}
        onPress={handleSalvar}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.btnSalvarTexto}>{editando ? 'Salvar alterações' : 'Adicionar gasto'}</Text>
        }
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', padding: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#555', marginTop: 16, marginBottom: 6 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  categorias: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C0C0C0',
    backgroundColor: '#fff',
  },
  catBtnAtivo: { backgroundColor: '#6C63FF', borderColor: '#6C63FF' },
  catTexto: { fontSize: 13, color: '#555' },
  catTextoAtivo: { color: '#fff', fontWeight: '600' },
  btnSalvar: {
    backgroundColor: '#6C63FF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 40,
  },
  btnSalvarTexto: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});