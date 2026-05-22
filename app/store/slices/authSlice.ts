import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import Constants from 'expo-constants';
import { jwtDecode } from 'jwt-decode';
import apiService from '../../services/ApiService';

const DEFAULT_API_URL = 'https://api.pepeep.com'; // Set to requested backend URL
const API_URL = (process.env.EXPO_PUBLIC_API_URL || Constants.expoConfig?.extra?.API_URL) ?? DEFAULT_API_URL;

export interface User {
  id: string;
  username: string;
  full_name: string;
}

export interface Branch {
  id: string;
  name: string;
  restaurant_name: string;
}

export interface AuthState {
  user: User | null;
  branch: Branch | null;
  permissions: string[];
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  branch: null,
  permissions: [],
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,
};

// Custom fetch wrapper to include the token for subsequent requests
export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const token = await AsyncStorage.getItem('accessToken');
  const headers = new Headers(options.headers);
  headers.set('ngrok-skip-browser-warning', 'true');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
    console.log('====== API REQUEST LOG ======');
    console.log(`Endpoint: ${endpoint}`);
    console.log(`Attached Auth Header Token: Bearer ${token}`);
    console.log('=============================');
  } else {
    console.log('====== API REQUEST LOG ======');
    console.log(`Endpoint: ${endpoint}`);
    console.log(`No Auth Token Found!`);
    console.log('=============================');
  }

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const url = `${API_URL}${endpoint}`;
  const response = await fetch(url, { ...options, headers });
  
  // Basic error handling
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'API request failed');
  }
  
  return response.json();
};

export const initializeAuth = createAsyncThunk(
  'auth/initialize',
  async (_, { rejectWithValue }) => {
    try {
      const accessToken = await AsyncStorage.getItem('accessToken');
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      const userDataStr = await AsyncStorage.getItem('userData');
      
      if (!accessToken) {
        return rejectWithValue('No token found');
      }
      
      // Check if token is expired
      const decoded: any = jwtDecode(accessToken);
      const currentTime = Date.now() / 1000;
      
      if (decoded.exp && decoded.exp < currentTime) {
        // Token is expired. Ideally, try refreshing here.
        await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'userData']);
        return rejectWithValue('Token expired');
      }

      let userData = null;
      if (userDataStr) {
        userData = JSON.parse(userDataStr);
      }

      return { accessToken, refreshToken, userData };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: { username: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await apiService.post('/api/v1/employee/auth/login/', credentials);
      const data = response.data;

      if (!data.success) {
        return rejectWithValue(data.message || 'Login failed');
      }

      const { user, branch, permissions, tokens } = data.data;

      // Save to AsyncStorage
      await AsyncStorage.setItem('accessToken', tokens.access);
      await AsyncStorage.setItem('refreshToken', tokens.refresh);
      await AsyncStorage.setItem('userData', JSON.stringify({ user, branch, permissions }));

      return data.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async () => {
    await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'userData']);
    return null;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // Initialize Auth
    builder.addCase(initializeAuth.fulfilled, (state, action) => {
      const { accessToken, refreshToken, userData } = action.payload;
      state.accessToken = accessToken;
      state.refreshToken = refreshToken;
      if (userData) {
        state.user = userData.user;
        state.branch = userData.branch;
        state.permissions = userData.permissions;
      }
      state.isAuthenticated = true;
      state.isInitialized = true;
    });
    builder.addCase(initializeAuth.rejected, (state) => {
      state.isInitialized = true;
      state.isAuthenticated = false;
      state.accessToken = null;
    });

    // Login
    builder.addCase(loginUser.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(loginUser.fulfilled, (state, action) => {
      const { user, branch, permissions, tokens } = action.payload;
      state.user = user;
      state.branch = branch;
      state.permissions = permissions;
      state.accessToken = tokens.access;
      state.refreshToken = tokens.refresh;
      state.isAuthenticated = true;
      state.isLoading = false;
    });
    builder.addCase(loginUser.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Logout
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.user = null;
      state.branch = null;
      state.permissions = [];
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
    });
  },
});

export default authSlice.reducer;
