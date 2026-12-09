import api from './api';

export async function getInvoices() {
  try {
    const response = await api.get('/invoices');
    return response.data;
  } catch (error) {
    return 'Error fetching invoices';
  }
}

export async function getInvoice(id) {
  try {
    const response = await api.get(`/invoices/${id}`);
    return response.data;
  } catch (error) {
    return 'Error fetching invoice';
  }
}

export async function createInvoice(formData) {
  try {
    const response = await api.post('/invoices', formData);
    return response.data;
  } catch (error) {
    return 'Error creating invoice';
  }
}