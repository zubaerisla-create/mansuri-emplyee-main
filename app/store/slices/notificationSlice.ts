import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface OrderItem {
  name: string;
  quantity: number;
  subtotal: string;
}

interface CarInfo {
  color: string;
  model: string;
  plate_number: string;
}

interface NotificationData {
  order_id: string;
  order_number: string;
  customer_name: string;
  message: string;
  type: string;
  arrived_at: string;
  car: CarInfo;
  items: OrderItem[];
}

interface NotificationState {
  currentNotification: NotificationData | null;
  isNotificationVisible: boolean;
  isModalVisible: boolean;
}

const initialState: NotificationState = {
  currentNotification: null,
  isNotificationVisible: false,
  isModalVisible: false,
};

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    setNotification: (state, action: PayloadAction<NotificationData>) => {
      state.currentNotification = action.payload;
      state.isNotificationVisible = true;
    },
    hideNotification: (state) => {
      state.isNotificationVisible = false;
    },
    showModal: (state) => {
      state.isModalVisible = true;
      state.isNotificationVisible = false;
    },
    hideModal: (state) => {
      state.isModalVisible = false;
      state.currentNotification = null;
    },
  },
});

export const { setNotification, hideNotification, showModal, hideModal } = notificationSlice.actions;
export default notificationSlice.reducer;
