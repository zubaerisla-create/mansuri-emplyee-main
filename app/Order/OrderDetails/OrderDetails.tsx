import { router, useLocalSearchParams } from 'expo-router';
import { View, Text, TouchableOpacity, ScrollView, Modal, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useState, useEffect } from 'react';
import { Book, Clock, SearchCheck, Share } from 'lucide-react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { fetchOrderById, clearSelectedOrder, acceptOrder, markAsReady, receiveCash } from '../../store/slices/orderSlice';

export default function OrderDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { selectedOrder, isLoading } = useSelector((state: RootState) => state.orders);

  const [minutesRemaining, setMinutesRemaining] = useState(5);
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [timerActive, setTimerActive] = useState(true);
  const [orderStatus, setOrderStatus] = useState<'new' | 'order_sent' | 'pending' | 'preparing' | 'ready' | 'delivered'>('new');
  const [modalVisible, setModalVisible] = useState(false);

  // New Payment Modals States
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);            // Choose Cash / Card
  const [cashModalVisible, setCashModalVisible] = useState(false);                  // Cash Confirm Screen
  const [cardModalVisible, setCardModalVisible] = useState(false);                  // Card PIN Entry
  const [paymentSuccessVisible, setPaymentSuccessVisible] = useState(false);       // Success Screen
  const [paymentFailedVisible, setPaymentFailedVisible] = useState(false);         // Failed Screen

  useEffect(() => {
    if (id) {
      dispatch(fetchOrderById(id));
    }
    return () => {
      dispatch(clearSelectedOrder());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (selectedOrder) {
      setOrderStatus(selectedOrder.status as any);
      // You could also set timer based on pickup_time if needed
    }
  }, [selectedOrder]);

  const getBannerInfo = () => {
    switch (orderStatus) {
      case 'new':
      case 'order_sent':
      case 'pending':
        return { text: "New", color: "#ef4444" };
      case 'preparing': return { text: "Preparing", color: "#2B7FFF" };
      case 'ready': return { text: "Ready", color: "#10b981" };
      case 'delivered': return { text: "Delivered", color: "#2ecc71" };
      default: return { text: "New", color: "#ef4444" };
    }
  };

  const bannerInfo = getBannerInfo();

  const getTimerColor = () => {
    switch (orderStatus) {
      case 'new':
      case 'order_sent':
      case 'pending':
        return { border: "#ef4444", text: "#ef4444" };
      case 'preparing': return { border: "#f59e0b", text: "#f59e0b" };
      case 'ready':
      case 'delivered': return { border: "#10b981", text: "#10b981" };
      default: return { border: "#ef4444", text: "#ef4444" };
    }
  };

  const timerColors = getTimerColor();

  // Timer Logic
  useEffect(() => {
    let interval: number;
    if (timerActive && (minutesRemaining > 0 || secondsRemaining > 0)) {
      interval = setInterval(() => {
        setSecondsRemaining(prev => {
          if (prev === 0) {
            if (minutesRemaining === 0) {
              clearInterval(interval);
              setTimerActive(false);
              return 0;
            }
            setMinutesRemaining(m => m - 1);
            return 59;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, minutesRemaining, secondsRemaining]);

  const formatTime = () => {
    const m = minutesRemaining < 10 ? `0${minutesRemaining}` : minutesRemaining;
    const s = secondsRemaining < 10 ? `0${secondsRemaining}` : secondsRemaining;
    return `${m}:${s}`;
  };

  const handleAcceptOrder = () => {
    if (id) {
      dispatch(acceptOrder(id));
    }
  };

  const handleMarkAsReady = () => {
    if (id) {
      dispatch(markAsReady(id));
    }
  };

  // ========== Payment Flow Start ==========

  const openPaymentOptions = () => {
    setPaymentModalVisible(true);
  };

  const selectCash = () => {
    setPaymentModalVisible(false);
    setCashModalVisible(true);
  };

  const selectCard = () => {
    setPaymentModalVisible(false);
    setCardModalVisible(true);
  };

  const confirmCashReceived = async () => {
    if (id && selectedOrder) {
      const resultAction = await dispatch(receiveCash({ 
        orderId: id, 
        amount: parseFloat(selectedOrder.total) 
      }));
      
      if (receiveCash.fulfilled.match(resultAction)) {
        setCashModalVisible(false);
        setPaymentSuccessVisible(true);
        setTimeout(() => setPaymentSuccessVisible(false), 3000);
      } else {
        setCashModalVisible(false);
        setPaymentFailedVisible(true);
        setTimeout(() => setPaymentFailedVisible(false), 3000);
      }
    }
  };

  const cancelCash = () => {
    setCashModalVisible(false);
    setPaymentFailedVisible(true);
    setTimeout(() => setPaymentFailedVisible(false), 3000);
  };

  // Card payment auto succeeds after PIN screen (simulating NFC tap)
  useEffect(() => {
    if (cardModalVisible) {
      const timer = setTimeout(() => {
        setCardModalVisible(false);
        setPaymentSuccessVisible(true);
        setTimeout(() => setPaymentSuccessVisible(false), 3000);
      }, 4000); // Simulate NFC tap delay
      
      return () => {
        clearTimeout(timer);
      };
    }
  }, [cardModalVisible]);

  // ========== All Modals ==========

  const ChoosePaymentModal = () => (
    <Modal transparent visible={paymentModalVisible} animationType="fade">
      <View className="flex-1 bg-black/50 justify-center items-center">
        <View className="bg-white rounded-2xl p-8 w-11/12">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-xl font-bold">Choose payment option</Text>
            <Pressable onPress={() => setPaymentModalVisible(false)}>
              <Icon name="close" size={28} color="#666" />
            </Pressable>
          </View>

          <View className="flex-row justify-around">
            <Pressable onPress={selectCash} className="items-center">
              <View className="w-20 h-20 bg-gray-100 rounded-full justify-center items-center mb-3">
                <Icon name="account-balance-wallet" size={40} color="#666" />
              </View>
              <Text className="text-lg font-semibold">Cash</Text>
            </Pressable>

            <Pressable onPress={selectCard} className="items-center">
              <View className="w-20 h-20 bg-orange-100 rounded-full justify-center items-center mb-3 border-2 border-orange-500">
                <Icon name="credit-card" size={40} color="#f97316" />
              </View>
              <Text className="text-lg font-semibold text-orange-600">Bank Cards</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );

  const CashCollectionModal = () => (
    <Modal transparent visible={cashModalVisible} animationType="fade">
      <View className="flex-1 bg-black/50 justify-center items-center">
        <View className="bg-white rounded-2xl p-6 w-11/12">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-xl font-bold">Cash payment</Text>
            <Pressable onPress={() => setCashModalVisible(false)}>
              <Icon name="close" size={28} color="#666" />
            </Pressable>
          </View>

          <Text className="text-center text-gray-600 mb-8">Collect</Text>
          <Text className="text-center text-5xl font-bold text-orange-600 mb-10">{selectedOrder?.total} SR</Text>

          <TouchableOpacity
            onPress={confirmCashReceived}
            className="bg-orange-500 py-5 rounded-xl mb-3"
          >
            <Text className="text-white text-center text-lg font-bold">Confirm Amount Received</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={cancelCash}
            className="bg-gray-200 py-4 rounded-xl"
          >
            <Text className="text-center text-gray-700 font-semibold">Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const CardPaymentModal = () => (
    <Modal transparent visible={cardModalVisible} animationType="fade">
      <View className="flex-1 bg-white justify-center items-center">
        <View className="w-11/12">
          <View className="flex-row justify-between items-center mb-8">
            <Pressable onPress={() => setCardModalVisible(false)}>
              <Icon name="close" size={28} color="#666" />
            </Pressable>
          </View>

          <Text className="text-center text-gray-600 mb-10">Tap card via NFC</Text>
          <Text className="text-center text-5xl font-bold text-blue-600 mb-16">{selectedOrder?.total} SR</Text>
        </View>
      </View>
    </Modal>
  );

  const PaymentSuccessModal = () => (
    <Modal transparent visible={paymentSuccessVisible} animationType="fade">
      <View className="flex-1 bg-white justify-center items-center">
        <View className="items-center">
          <View className="w-32 h-32 bg-green-100 rounded-full justify-center items-center mb-8">
            <Icon name="check" size={80} color="#10b981" />
          </View>
          <Text className="text-3xl font-bold text-green-600 mb-4">Payment Successful!</Text>
          <Text className="text-gray-600 text-center px-10">Bank SDK / NFC Payment Integration</Text>
        </View>
      </View>
    </Modal>
  );

  const PaymentFailedModal = () => (
    <Modal transparent visible={paymentFailedVisible} animationType="fade">
      <View className="flex-1 bg-white justify-center items-center">
        <View className="items-center">
          <View className="w-32 h-32 bg-red-100 rounded-full justify-center items-center mb-8">
            <Icon name="close" size={80} color="#ef4444" />
          </View>
          <Text className="text-3xl font-bold text-gray-800 mb-4">Payment Failed</Text>
          <Text className="text-gray-600 mb-10">Purchase general error</Text>
          <Text className="text-2xl font-bold text-gray-800">200.00</Text>
          <TouchableOpacity
            onPress={() => setPaymentFailedVisible(false)}
            className="mt-12 bg-orange-500 py-4 px-12 rounded-xl"
          >
            <Text className="text-white font-bold text-lg">Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderBottomButtons = () => {
    switch (orderStatus) {
      case 'new':
      case 'order_sent':
      case 'pending':
        return (
          <View className="flex-row justify-between">
            <TouchableOpacity onPress={() => router.push("/Order/OrderModification/OrderModification")} className="flex-1 bg-orange-500 py-4 rounded-xl mr-3 items-center shadow-md">
              <Text className="text-white text-lg font-bold">Modify</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={isLoading}
              onPress={selectedOrder?.payment?.status === 'paid' ? handleAcceptOrder : openPaymentOptions}
              className={`flex-1 ${selectedOrder?.payment?.status === 'paid' ? 'bg-green-600' : 'bg-blue-600'} py-4 rounded-xl items-center shadow-md ${isLoading ? 'opacity-50' : ''}`}
            >
              <View className="flex-row gap-2 items-center">
                <Icon name={selectedOrder?.payment?.status === 'paid' ? 'check-circle' : 'payments'} size={24} color="white" />
                <Text className="text-white text-lg font-bold">
                  {selectedOrder?.payment?.status === 'paid' ? 'Accept Order' : 'Collect Cash'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        );
      case 'preparing':
        return (
          <TouchableOpacity 
            disabled={isLoading}
            onPress={handleMarkAsReady} 
            className={`flex-1 bg-orange-600 py-4 rounded-xl items-center shadow-md ${isLoading ? 'opacity-50' : ''}`}
          >
            <View className='flex-row items-center gap-2' >
              <SearchCheck size={22} color="white" />
              <Text className="text-white text-lg font-bold">Mark as Ready</Text>
            </View>
          </TouchableOpacity>
        );
      case 'ready':
        return (
          <TouchableOpacity onPress={() => router.push("/scanning")} className="flex-1 bg-orange-600 py-4 rounded-xl items-center shadow-md">
            <View className='flex-row items-center gap-2' >
              <SearchCheck size={22} color="white" />
              <Text className="text-white text-lg font-bold">Scan QR Code</Text>
            </View>
          </TouchableOpacity>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1">
        {/* Fixed Header */}
        <View className="bg-[#265C7D]">
          <View className="pt-2 pb-4">
            <View className="flex-row justify-between items-center px-4 py-3">
              <TouchableOpacity onPress={() => router.back()}>
                <Icon name="arrow-back" size={24} color="#ffff" />
              </TouchableOpacity>
              <View className="items-center">
                <Text className="text-2xl font-bold text-white">Order Details</Text>
                <Text className="text-base font-semibold text-white">{selectedOrder?.order_number || 'Loading...'}</Text>
              </View>
              <TouchableOpacity
                onPress={() => console.log("Print order")}
                className="w-10 h-10 rounded-md items-center justify-center"
              >
                <Icon name="print" size={24} color="#ffff" />
              </TouchableOpacity>
            </View>

            {/* Dynamic Order Banner */}
            <TouchableOpacity
              activeOpacity={0.85}
              className="mx-4 py-3 rounded-lg items-center mt-2"
              style={{ backgroundColor: bannerInfo.color }}
              onPress={() => setModalVisible(true)}
            >
              <Text className="text-white text-lg font-bold">{bannerInfo.text} </Text>
            </TouchableOpacity>
          </View>
        </View>

        {isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#265C7D" />
          </View>
        ) : selectedOrder ? (
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ padding: 16, paddingTop: 16 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Timer Circle */}
            {(orderStatus === 'new' || orderStatus === 'preparing') && (
              <View className="items-center mt-6 mb-6">
                <View 
                  className="w-32 h-32 rounded-full border-8 justify-center items-center bg-white shadow-lg"
                  style={{ borderColor: timerColors.border }}
                >
                  <Text 
                    className="text-4xl font-bold"
                    style={{ color: timerColors.text }}
                  >
                    {minutesRemaining}
                  </Text>
                  <Text style={{ color: timerColors.text }} className="font-medium text-lg">
                    {secondsRemaining < 10 ? `0${secondsRemaining}` : secondsRemaining} sec
                  </Text>
                </View>
                <Text className="mt-4 text-gray-700 text-lg font-semibold">
                  Estimated Preparing Time
                </Text>
                {selectedOrder.note && (
                  <Text className="text-gray-500 text-sm mt-2 text-center px-4">
                    Note: {selectedOrder.note}
                  </Text>
                )}
              </View>
            )}

            {/* Items */}
            <View className={`bg-white rounded-xl p-5 mb-5 shadow-sm ${(orderStatus === 'ready' || orderStatus === 'delivered') ? 'mt-4' : ''}`}>
              <View className='flex-row items-center justify-between pb-5' >
                <Text className="text-lg font-bold text-gray-800">Items</Text>
                <Text>{selectedOrder.items?.length || 0} items</Text>
              </View>

              {selectedOrder.items?.map((item) => (
                <View key={item.id} className="flex-row justify-between mb-4 pb-3 border-b border-gray-100">
                  <View className="flex-1 mr-2">
                    <Text className="font-semibold text-base mb-1">{item.name}</Text>
                    <Text className="text-gray-600 text-sm">
                      {item.selected_options.map(opt => opt.name).join(', ')}
                    </Text>
                  </View>
                  <Text className='bg-blue-100 p-2 rounded-2xl text-blue-800 pl-4 font-bold pr-4 h-10'>×{item.quantity}</Text>
                </View>
              ))}
              
              {selectedOrder.payment?.status !== 'paid' && (
                <TouchableOpacity onPress={openPaymentOptions} className="mt-2 pt-3">
                  <Text className="text-blue-600 font-bold text-lg text-right">Collect: {selectedOrder.total} SAR</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Order Summary */}
            <View className="bg-white rounded-xl p-5 mb-5 shadow-sm">
              <View className='flex-row justify-between' >
                <Text className="text-lg font-bold mb-4 text-gray-800">Order Summary</Text>
                <Text className={`text-white px-6 rounded-full font-bold text-sm py-1 h-8 ${selectedOrder.payment?.status === 'paid' ? 'bg-green-600' : 'bg-red-500'}`}>
                  {selectedOrder.payment?.status === 'paid' ? 'Paid' : 'Unpaid'}
                </Text>
              </View>

              <View className="flex-row justify-between py-2">
                <Text className="text-gray-700">Subtotal</Text>
                <Text className="font-medium">{selectedOrder.subtotal} SAR</Text>
              </View>

              <View className="flex-row justify-between py-2">
                <Text className="text-gray-700">Service Fee</Text>
                <Text className="font-medium">{selectedOrder.service_fee} SAR</Text>
              </View>

              <View className="flex-row justify-between py-2">
                <Text className="text-gray-700">VAT</Text>
                <Text className="font-medium">{selectedOrder.vat} SAR</Text>
              </View>

              <View className="flex-row justify-between py-3 border-t border-gray-200 mt-2 pt-4">
                <Text className="text-lg font-bold text-gray-800">Total Amount</Text>
                <Text className="text-lg font-bold text-blue-700">{selectedOrder.total} SAR</Text>
              </View>
            </View>

            {/* Car Information Section */}
            {selectedOrder.car && (
              <View className="bg-white rounded-xl p-5 mb-5 shadow-sm border border-blue-100">
                <Text className="text-lg font-bold mb-4 text-gray-800">Customer Car Info</Text>
                
                <View className="flex-row items-center mb-4">
                  <View className="bg-[#F3F4F6] p-3 rounded-lg mr-3">
                    <Icon name="directions-car" size={24} color="#265C7D" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-semibold text-base">{selectedOrder.car.car_model}</Text>
                    <Text className="text-gray-600">Car Model</Text>
                  </View>
                </View>
                
                <View className="flex-row items-center">
                  <View className="bg-[#F3F4F6] p-3 rounded-lg mr-3">
                    <Icon name="confirmation-number" size={24} color="#265C7D" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-semibold text-base">{selectedOrder.car.plate_number}</Text>
                    <Text className="text-gray-600">Plate Number</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Restaurant Info */}
            <View className="bg-white rounded-xl p-5 mb-36 shadow-sm bg-[#DBEAFE] border-gray-100 rounded-2xl">
              <Text className="text-lg font-bold mb-3 text-gray-800">{selectedOrder.restaurant_name}</Text>
              <Text className="text-gray-600 mb-2">{selectedOrder.branch_name}</Text>
              
              <View className="flex-row items-center mb-2 justify-between">
                <View className='flex-row gap-2' >
                  <Icon name="access-time" size={18} color="#265C7D" />
                  <Text className="text-gray-600">Pickup Time </Text>
                </View>
                <Text className="font-medium text-blue-600 bg-white p-2 rounded-2xl px-4">{selectedOrder.pickup_time}</Text>
              </View>
            </View>

            <View className="h-28" />
          </ScrollView>
        ) : (
          <View className="flex-1 justify-center items-center">
            <Text className="text-gray-500">Order not found</Text>
          </View>
        )}

        {/* Fixed Bottom Buttons */}
        <View className="absolute bottom-0 left-0 right-0 px-4 pb-6 pt-4 bg-white border-t border-gray-300 shadow-lg">
          {renderBottomButtons()}
        </View>
      </View>

      {/* All Payment Modals */}
      <ChoosePaymentModal />
      <CashCollectionModal />
      <CardPaymentModal />
      <PaymentSuccessModal />
      <PaymentFailedModal />
    </SafeAreaView>
  );
}