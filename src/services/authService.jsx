import axios from 'axios';
import api from './api';
 
export const authService = {
  login: async (email, password) => {
    try {
      const response = await axios.post('http://localhost:8080/api/auth/login', { email, password });
      return {
        success: true,
        token: response.data.token,
        user: {
          email: response.data.email,
          role: response.data.roles[0],
          userId: response.data.id,
          name: response.data.username
        }
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  },
 
  registerCandidate: async (userData) => {
    try {
      const response = await axios.post('http://localhost:8080/api/candidates/createCandidate', userData);
      return {
        success: true,
        user: {
          email: response.data.email,
          userId: response.data.id,
          name: response.data.name
        }
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Candidate Registration failed'
      };
    }
  },
 
  registerAdmin: async (userData) => {
    try {
      const response = await axios.post('http://localhost:8080/api/admin/createAdmin', userData);
      return {
        success: true,
        user: {
          email: response.data.email,
          userId: response.data.id,
          name: response.data.name
        }
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Admin Registration failed'
      };
    }
  },
 
  validateToken: async (token) => {
    try {
      // Implement token validation with your backend
      const response = await api.get('/auth/validate');
      return { valid: true, ...response.data };
    } catch (error) {
      return { valid: false };
    }
  },
 
  setAuthToken: (token) => {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  },
 
  removeAuthToken: () => {
    delete api.defaults.headers.common['Authorization'];
  }
};


