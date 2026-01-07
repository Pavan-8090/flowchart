const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// API request helper
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...options,
  };

  const response = await fetch(`${API_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

// Auth API
export const authAPI = {
  register: (userData) => apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  login: (credentials) => apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  getMe: () => apiRequest('/auth/me'),
};

// Flowchart API
export const flowchartAPI = {
  getAll: () => apiRequest('/flowcharts'),
  getOne: (id) => apiRequest(`/flowcharts/${id}`),
  create: (data) => apiRequest('/flowcharts', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiRequest(`/flowcharts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiRequest(`/flowcharts/${id}`, {
    method: 'DELETE',
  }),
  addCollaborator: (id, userId, role) => apiRequest(`/flowcharts/${id}/collaborators`, {
    method: 'POST',
    body: JSON.stringify({ userId, role }),
  }),
};

// Export API
export const exportAPI = {
  exportPNG: (id) => {
    const token = getAuthToken();
    return `${API_URL}/export/${id}/png?token=${token}`;
  },
  exportSVG: (id) => {
    const token = getAuthToken();
    return `${API_URL}/export/${id}/svg?token=${token}`;
  },
  exportPDF: (id) => {
    const token = getAuthToken();
    return `${API_URL}/export/${id}/pdf?token=${token}`;
  },
};






