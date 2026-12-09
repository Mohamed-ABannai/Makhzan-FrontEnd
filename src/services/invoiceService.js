import api from './api';

async function getInvoices() {
  const response = await api.get('/invoices');
  return response.data;
}

async function getInvoice(id) {
  const response = await api.get(`/invoices/${id}`);
  return response.data;
}

async function createInvoice(formData) {
  const response = await api.post('/invoices', formData);
  return response.data;
}

export {
  getInvoices,
  getInvoice,
  createInvoice,
};