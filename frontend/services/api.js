// services/api.js
import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api/v1', // Replace with your backend URL
});

// Request Interceptor to attach the JWT token
api.interceptors.request.use(
    (config) => {
        // Retrieve token from local storage or context
        const token = localStorage.getItem('jwt_token'); 
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;