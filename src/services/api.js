import axios from 'axios';

const BASE_URL = 'http://192.168.1.8:3000';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const listarGastos = async () => {
  const response = await api.get('/gastos');
  return response.data;
};

export const buscarGasto = async (id) => {
  const response = await api.get(`/gastos/${id}`);
  return response.data;
};

export const criarGasto = async (gasto) => {
  const response = await api.post('/gastos', gasto);
  return response.data;
};

export const atualizarGasto = async (id, gasto) => {
  const response = await api.put(`/gastos/${id}`, gasto);
  return response.data;
};

export const deletarGasto = async (id) => {
  const response = await api.delete(`/gastos/${id}`);
  return response.data;
};