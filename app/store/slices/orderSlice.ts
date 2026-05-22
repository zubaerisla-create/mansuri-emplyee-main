import { createSlice, createAsyncThunk, PayloadAction, isAnyOf } from '@reduxjs/toolkit';
import apiService from '../../services/ApiService';

export interface Car {
  id: string;
  car_model: string;
  plate_number: string;
  color: string;
}

export interface SelectedOption {
  name: string;
  price: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: string;
  options_price: string;
  quantity: number;
  selected_options: SelectedOption[];
  subtotal: string;
}

export interface Payment {
  id: string;
  method: string;
  status: string;
  amount: string;
  stripe_intent_id: string | null;
  cash_received_at: string | null;
  created_at: string;
}

export interface StatusTimestamps {
  preparing_at: string | null;
  ready_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
}

export interface Order {
  id: string;
  order_number: string;
  status: string;
  note?: string;
  pickup_time: string;
  subtotal?: string;
  service_fee?: string;
  vat?: string;
  total: string;
  user_arrived: boolean;
  user_arrived_at?: string | null;
  branch_name: string;
  restaurant_name: string;
  car: Car | null;
  payment?: Payment;
  payment_method: string; // From list API
  payment_status: string; // From list API
  item_count: number;    // From list API
  items?: OrderItem[];
  status_timestamps?: StatusTimestamps;
  created_at: string;
}

interface Meta {
  total: number;
  page: number;
  page_size: number;
  pages: number;
  timestamp: string;
}

interface OrderState {
  orders: Order[];
  selectedOrder: Order | null;
  meta: Meta | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: OrderState = {
  orders: [],
  selectedOrder: null,
  meta: null,
  isLoading: false,
  error: null,
};

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get('/api/v1/orders/');
      if (response.data.success) {
        return {
          orders: response.data.data,
          meta: response.data.meta,
        };
      } else {
        return rejectWithValue(response.data.message || 'Failed to fetch orders');
      }
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  'orders/fetchOrderById',
  async (orderId: string, { rejectWithValue }) => {
    try {
      const response = await apiService.get(`/api/v1/orders/${orderId}/`);
      if (response.data.success) {
        return response.data.data;
      } else {
        return rejectWithValue(response.data.message || 'Failed to fetch order details');
      }
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

export const acceptOrder = createAsyncThunk(
  'orders/acceptOrder',
  async (orderId: string, { rejectWithValue }) => {
    try {
      const response = await apiService.post(`/api/v1/staff/orders/${orderId}/accept/`, {});
      if (response.data.success) {
        return response.data.data;
      } else {
        return rejectWithValue(response.data.message || 'Failed to accept order');
      }
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

export const markAsReady = createAsyncThunk(
  'orders/markAsReady',
  async (orderId: string, { rejectWithValue }) => {
    try {
      const response = await apiService.post(`/api/v1/staff/orders/${orderId}/update-status/`, {
        status: 'ready'
      });
      if (response.data.success) {
        return response.data.data;
      } else {
        return rejectWithValue(response.data.message || 'Failed to mark order as ready');
      }
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

export const receiveCash = createAsyncThunk(
  'orders/receiveCash',
  async ({ orderId, amount }: { orderId: string, amount: number }, { rejectWithValue }) => {
    try {
      const response = await apiService.post(`/api/v1/staff/orders/${orderId}/receive-cash/`, {
        amount_received: amount
      });
      if (response.data.success) {
        return response.data.data;
      } else {
        return rejectWithValue(response.data.message || 'Failed to receive cash');
      }
    } catch (error: any) {
      return rejectWithValue(error.message || 'Network error');
    }
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders;
        state.meta = action.payload.meta;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchOrderById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action: PayloadAction<Order>) => {
        state.isLoading = false;
        state.selectedOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addMatcher(
        isAnyOf(acceptOrder.fulfilled, markAsReady.fulfilled, receiveCash.fulfilled),
        (state, action: PayloadAction<Order>) => {
          state.isLoading = false;
          state.selectedOrder = action.payload;
          // Update the order in the list as well
          const index = state.orders.findIndex(o => o.id === action.payload.id);
          if (index !== -1) {
            state.orders[index] = action.payload;
          }
        }
      )
      .addMatcher(
        isAnyOf(acceptOrder.pending, markAsReady.pending, receiveCash.pending),
        (state) => {
          state.isLoading = true;
          state.error = null;
        }
      )
      .addMatcher(
        isAnyOf(acceptOrder.rejected, markAsReady.rejected, receiveCash.rejected),
        (state, action) => {
          state.isLoading = false;
          state.error = action.payload as string;
        }
      );
  },
});

export const { clearSelectedOrder } = orderSlice.actions;
export default orderSlice.reducer;
