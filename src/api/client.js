import sareesImg from '../assets/collection-sarees.jpg';
import kurtisImg from '../assets/collection-kurtis.jpg';
import westernImg from '../assets/collection-western.jpg';
import accessoriesImg from '../assets/collection-accessories.jpg';
import ethnicImg from '../assets/collection-ethnic.jpg';
import newArrivalsImg from '../assets/collection-newarrivals.jpg';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'nfk_admin_token';
const CUSTOMER_TOKEN_KEY = 'nfk_customer_token';

const BUNDLED_IMAGE_MAP = {
  '/assets/collection-sarees.jpg': sareesImg,
  '/assets/collection-kurtis.jpg': kurtisImg,
  '/assets/collection-western.jpg': westernImg,
  '/assets/collection-accessories.jpg': accessoriesImg,
  '/assets/collection-ethnic.jpg': ethnicImg,
  '/assets/collection-newarrivals.jpg': newArrivalsImg,
};

/**
 * Resolves seeded backend image paths (e.g. /assets/collection-sarees.jpg)
 * to Vite-bundled static assets, while preserving external URLs and data URIs.
 */
export const resolveProductImage = (img) => {
  if (!img) return kurtisImg;
  return BUNDLED_IMAGE_MAP[img] || img;
};

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setStoredToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
};

export const getStoredCustomerToken = () => {
  try {
    return localStorage.getItem(CUSTOMER_TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setStoredCustomerToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
};

/**
 * Core HTTP helper wrapping fetch with JSON handling and Bearer JWT injection.
 */
async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth === 'customer') {
    const token = getStoredCustomerToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } else if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    const err = new Error('Backend server is unreachable.');
    err.isNetworkError = true;
    throw err;
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      (typeof data === 'object' && data?.message) ||
      `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    if (
      response.status >= 502 ||
      (response.status === 500 && !contentType.includes('application/json'))
    ) {
      err.isNetworkError = true;
    }
    throw err;
  }

  return data;
}

export const api = {
  health: () => request('/health'),

  // Auth
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: { email, password } }),
  getMe: () => request('/auth/me', { auth: true }),
  updatePassword: (currentPassword, newPassword) =>
    request('/auth/password', {
      method: 'PUT',
      body: { currentPassword, newPassword },
      auth: true,
    }),

  // Products
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  createProduct: (product) =>
    request('/products', { method: 'POST', body: product, auth: true }),
  updateProduct: (id, product) =>
    request(`/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: product,
      auth: true,
    }),
  deleteProduct: (id) =>
    request(`/products/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),

  // Orders & Invoices
  createOrder: (orderPayload, authRole = 'customer') =>
    request('/orders', {
      method: 'POST',
      body: orderPayload,
      auth: authRole === 'admin' ? true : 'customer',
    }),
  getOrders: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/orders${qs ? `?${qs}` : ''}`, { auth: true });
  },
  getOrderInvoice: (id) =>
    request(`/orders/${encodeURIComponent(id)}/invoice`, { auth: true }),
  updateOrderStatus: (id, statusPayload) =>
    request(`/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: statusPayload,
      auth: true,
    }),
  deleteOrder: (id) =>
    request(`/orders/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),

  // Discounts
  validateCoupon: (code, subtotal) =>
    request('/discounts/validate', { method: 'POST', body: { code, subtotal } }),
  getDiscounts: () => request('/discounts', { auth: true }),
  createDiscount: (discount) =>
    request('/discounts', { method: 'POST', body: discount, auth: true }),
  toggleDiscount: (id) =>
    request(`/discounts/${encodeURIComponent(id)}/toggle`, {
      method: 'PATCH',
      auth: true,
    }),
  deleteDiscount: (id) =>
    request(`/discounts/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),

  // Customers CRM
  getCustomers: () => request('/customers', { auth: true }),

  // Reports
  getOverview: () => request('/reports/overview', { auth: true }),
  getSalesReport: (period = 'monthly') =>
    request(`/reports/sales?period=${encodeURIComponent(period)}`, { auth: true }),
  exportOrdersCsv: () => request('/reports/export/csv', { auth: true }),

  // Settings
  getSettings: () => request('/settings'),
  updateSettings: (settings) =>
    request('/settings', { method: 'PUT', body: settings, auth: true }),

  // Customer Account & Order Tracking
  customerRegister: (payload) =>
    request('/customer-auth/register', { method: 'POST', body: payload }),
  customerLogin: (identifier, password) =>
    request('/customer-auth/login', { method: 'POST', body: { identifier, password } }),
  customerGetMe: () => request('/customer-auth/me', { auth: 'customer' }),
  customerUpdateProfile: (payload) =>
    request('/customer-auth/profile', { method: 'PUT', body: payload, auth: 'customer' }),
  customerGetOrders: () => request('/customer-auth/orders', { auth: 'customer' }),
  customerGetOrderDetails: (id) =>
    request(`/customer-auth/orders/${encodeURIComponent(id)}`, { auth: 'customer' }),
  customerCancelOrder: (id) =>
    request(`/customer-auth/orders/${encodeURIComponent(id)}/cancel`, {
      method: 'PATCH',
      auth: 'customer',
    }),
};
