
import axios from 'axios';
import { store } from '../store';
import { logoutUser } from '../store/Slices/authSlice';

axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401) {

      store.dispatch(logoutUser());


      localStorage.removeItem('token');
      localStorage.removeItem('user');


      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);
