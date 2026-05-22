import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosInstance } from 'axios';
import Constants from 'expo-constants';

const DEFAULT_API_URL = 'https://api.pepeep.com';
const API_URL = (process.env.EXPO_PUBLIC_API_URL || Constants.expoConfig?.extra?.API_URL) ?? DEFAULT_API_URL;

class ApiService {
  private api: AxiosInstance;
  private localUrl: string;

  constructor() {
    this.localUrl = API_URL;
    if (this.localUrl === DEFAULT_API_URL) {
      console.warn(
        'ApiService: using default baseURL. Set API_URL in app.json extra or use your actual backend host.'
      );
    }

    this.api = axios.create({
      baseURL: this.localUrl,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Add a request interceptor to attach the token
    this.api.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add a response interceptor for global error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.message === 'Network Error') {
          console.error('API Network Error:', {
            message: error.message,
            url: error.config?.url,
            baseURL: this.localUrl,
          });
        } else {
          console.error('API Error:', error.response?.data || error.message);
        }
        return Promise.reject(error);
      }
    );
  }

  public async post(endpoint: string, data?: any) {
    return this.api.post(endpoint, data);
  }

  public async get(endpoint: string, params?: any) {
    return this.api.get(endpoint, { params });
  }

  public async put(endpoint: string, data?: any) {
    return this.api.put(endpoint, data);
  }

  public async delete(endpoint: string) {
    return this.api.delete(endpoint);
  }
}

export const apiService = new ApiService();
export default apiService;
