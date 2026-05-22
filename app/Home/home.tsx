import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Modal,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { fetchOrders } from '../store/slices/orderSlice';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const { orders, isLoading } = useSelector((state: RootState) => state.orders);

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  // Function to get status color
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'ready':
        return '#2ecc71'; // Green
      case 'order_sent':
        return '#3498db'; // Blue
      case 'new':
      case 'pending':
        return '#e74c3c'; // Red
      default:
        return '#95a5a6'; // Gray
    }
  };

  // Format date helper
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // The new order that shows in the modal
  const newOrder = {
    id: 'ORD-2849',
    displayId: '#4092',
    status: 'New',
    placedTime: '12:30 PM',
    customer: 'Abdullah Al Zubaer',
    distance: '6.2 km',
    eta: 'Arriving in minutes',
    car: 'Silver - Nissan Altima',
    plate: 'LMN 9012',
    items: [
      '2 Spicy Miso Ramen (Extra egg, No green onions)',
      '1 Chicken Gyoza (6pcs)',
      '1 Coke Zero',
    ],
  };

  // Function to handle card click
  const handleCardPress = (id: string) => {
    router.push({
      pathname: "/Order/OrderDetails/OrderDetails",
      params: { id }
    });
  };

  const [paymentVisible, setPaymentVisible] = useState(false);
const [amount, setAmount] = useState("77.05");


  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#265C7D" />
      
      {/* Header */}

<View className='bg-[#265C7D] pb-3'>
  <View className="flex-row justify-between items-center px-4 py-3">
    <View className="w-12 h-12 bg-white rounded-lg items-center justify-center overflow-hidden">
      <Image 
        source={require('@/assets/images/PrimaryLogo.png')} 
        className=""
        resizeMode="contain"
      />
    </View>
    
    <View className="">
      <Text className="text-2xl font-bold text-white">Pepeep Partner</Text>
      <Text className="text-base font-semibold text-white">Orders</Text>
    </View>
    
    <TouchableOpacity 
      onPress={() => router.push("/settings/settings")}
      className="w-10 h-10 bg-orange-600  rounded-md items-center justify-center"
    >
      <Ionicons name="settings-outline" size={24} color="#fff" />
    </TouchableOpacity>
  </View>
  
  {/* New Order Banner */}
  <TouchableOpacity
    activeOpacity={0.85}
    className="mx-4 bg-red-500 py-4 rounded-lg pl-6 mt-2"
    onPress={() => setModalVisible(true)}
  >
    <View className='flex-row gap-2 items-center' >
      <Text  className='p-1 w-2 h-2 bg-white rounded-full' ></Text>
    <Text className="text-white text-base font-bold">1 New Orders</Text>
    </View>
  </TouchableOpacity>
</View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View className="flex-1 justify-center items-center mt-10">
            <ActivityIndicator size="large" color="#265C7D" />
          </View>
        ) : orders.length > 0 ? (
          orders.map((order) => (
            <TouchableOpacity
              key={order.id}
              className="mx-4 my-2 bg-white rounded-xl p-4 shadow-sm border border-gray-200"
              activeOpacity={0.7}
              onPress={() => handleCardPress(order.id)}
            >
              <View className="flex-row justify-between items-center mb-3">
                <Text className="text-lg font-bold text-gray-800">{order.order_number}</Text>
                <View 
                  className="px-3 py-1.5 rounded-full"
                  style={{ backgroundColor: getStatusColor(order.status) }}
                >
                  <Text className="text-white text-sm font-semibold">
                    {order.status?.replace('_', ' ').toUpperCase() || 'UNKNOWN'}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center gap-2 mb-3">
                <Ionicons name="time-outline" size={18} color="#666" />
                <Text className="text-gray-600 text-base">{formatTime(order.created_at)}</Text>
              </View>

              <View className="mb-4">
                <Text className="text-gray-800 text-base mb-1">
                  {order.item_count} {order.item_count === 1 ? 'item' : 'items'} • Total: {order.total} SAR
                </Text>
                <Text className="text-gray-500 text-sm italic">
                  Pickup: {order.pickup_time}
                </Text>
              </View>

              <View className="border-b border-gray-200 my-2"></View>

              <View className="flex-row justify-between items-center">
                <View className="flex-row items-center gap-2">
                  <Ionicons name="car-sport-outline" size={20} color={getStatusColor(order.status)} />
                  <View className="pl-2">
                    <Text className="text-gray-800 text-base">
                      {order.car?.car_model || 'No car info'}
                    </Text>
                    {order.car?.plate_number && (
                      <Text className="text-gray-500">({order.car.plate_number})</Text>
                    )}
                  </View>
                </View>

                <View className="flex-row items-center gap-2">
                  <View className="items-end">
                    <View className="flex-row items-center gap-1">
                      <Ionicons name="card-outline" size={18} color="#265C7D" />
                      <Text className="text-gray-700 text-base font-semibold">
                        {order.payment_method?.toUpperCase() || 'CASH'}
                      </Text>
                    </View>
                    <Text className={`text-sm ${order.payment_status === 'paid' ? 'text-green-600' : 'text-orange-500'}`}>
                      {order.payment_status?.toUpperCase() || 'UNPAID'}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View className="flex-1 justify-center items-center mt-20">
            <Text className="text-gray-500 text-lg">No orders found</Text>
          </View>
        )}
      </ScrollView>

      {/* New Order Detail Modal */}
<Modal
  animationType="slide"
  transparent
  visible={modalVisible}
  onRequestClose={() => setModalVisible(false)}
>
  <View className="flex-1 bg-black/40 p-6">
    
    {/* Red Header */}
    <View className="bg-red-500 pt-12 pb-12 px-4 rounded-t-2xl">
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center gap-2">
          <Ionicons className='bg-white p-4 rounded-2xl' name="notifications-outline" size={22} color="#E7000B" />
          <View>
            <Text className="text-white text-lg font-bold">New Order</Text>
            <Text className="text-white text-sm">{newOrder.id}</Text>
          </View>
        </View>

        <TouchableOpacity onPress={() => setModalVisible(false)}>
          <Ionicons name="close" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>

    {/* Content */}
    <View className="flex-1 bg-gray-100 px-4 pt-4 rounded-2xl">
      
      {/* Order ID */}
      <View className="bg-white rounded-xl p-4 mb-3">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-lg font-bold">{newOrder.displayId}</Text>
            <Text className="text-gray-500 text-sm">
              Placed at {newOrder.placedTime}
            </Text>
          </View>
          <View className="bg-red-500 px-3 py-1 rounded-full">
            <Text className="text-white text-sm font-semibold">New</Text>
          </View>
        </View>
      </View>

      {/* Customer */}
      <View className="bg-white rounded-xl p-4 mb-3 flex-row items-center gap-3">
        <Image
          source={{ uri: "https://i.pravatar.cc/100" }}
          className="w-12 h-12 rounded-full"
        />
        <View>
          <Text className="font-semibold text-base">{newOrder.customer}</Text>
          <Text className="text-gray-500 text-sm">
            {newOrder.distance} away • {newOrder.eta}
          </Text>
        </View>
      </View>

      {/* Car */}
      <View className="bg-white rounded-xl p-4 mb-3 flex-row items-center gap-3">
        <Ionicons name="car-outline" size={22} color="#ef4444" />
        <View>
          <Text className="font-medium">{newOrder.car}</Text>
          <Text className="text-gray-500 text-sm">{newOrder.plate}</Text>
        </View>
      </View>

      {/* Items */}
      <View className="bg-white rounded-xl p-4 mb-6">
        {newOrder.items.map((item, index) => (
          <View
            key={index}
            className="flex-row items-start gap-3 mb-3"
          >
            <View className="bg-blue-100 px-2 py-0.5 rounded">
              <Text className="text-blue-600 font-semibold">
                {item.charAt(0)}
              </Text>
            </View>
            <Text className="flex-1 text-gray-800">{item}</Text>
          </View>
        ))}
      </View>

      {/* Buttons */}
      <View className="gap-3 pb-6">
        <TouchableOpacity
          className="bg-green-500 py-4 rounded-xl items-center"
          onPress={() => {
            setModalVisible(false);
            router.push("/Order/OrderDetails/OrderDetails");
          }}
        >
          <Text className="text-white font-bold text-base">Accept</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-orange-500 py-4 rounded-xl items-center"
          onPress={() => {
            setModalVisible(false);
            router.push("/Order/OrderModification/OrderModification");
          }}
        >
          <Text className="text-white font-bold text-base">Modify</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-gray-200 py-4 rounded-xl items-center"
          onPress={() => setModalVisible(false)}
        >
          <Text className="text-gray-700 font-semibold text-base">
            Dismiss
          </Text>
        </TouchableOpacity>
      </View>

    </View>
  </View>
</Modal>

      <Modal
  transparent
  animationType="fade"
  visible={paymentVisible}
  onRequestClose={() => setPaymentVisible(false)}
>
  <View className="flex-1 bg-black/50 justify-center items-center px-4">
    <View className="bg-white w-full rounded-2xl p-4">
      
      {/* Header */}
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-lg font-bold">Card payment</Text>
        <TouchableOpacity onPress={() => setPaymentVisible(false)}>
          <Ionicons name="close" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      {/* Amount Display */}
  <View className="border rounded-xl p-4 mb-4 flex-row justify-between items-center">
  <Image
    source={require('@/assets/images/taka2.png')}
    style={{ width: 32, height: 32 }}
    resizeMode="contain"
  />
  <Text className="text-3xl font-bold">{amount}</Text>
</View>


      {/* Keypad */}
      <View className="flex-row flex-wrap justify-between">
        {["1","2","3","4","5","6","7","8","9","0","00","000"].map((num) => (
          <TouchableOpacity
            key={num}
            className="w-[30%] border rounded-xl py-4 mb-3 items-center"
            onPress={() => setAmount(prev => prev + num)}
          >
            <Text className="text-xl font-semibold">{num}</Text>
          </TouchableOpacity>
        ))}

        {/* Cancel */}
        <TouchableOpacity
          className="w-[30%] bg-red-400 rounded-xl py-4 mb-3 items-center"
          onPress={() => {
            setAmount("");
            setPaymentVisible(false);
          }}
        >
          <Text className="text-white text-lg font-bold">cancel</Text>
        </TouchableOpacity>

        {/* Back */}
        <TouchableOpacity
          className="w-[30%] bg-yellow-400 rounded-xl py-4 mb-3 items-center"
          onPress={() => setAmount(prev => prev.slice(0, -1))}
        >
          <Text className="text-black text-lg font-bold">Back</Text>
        </TouchableOpacity>

        {/* Confirm */}
        <TouchableOpacity
          className="w-[30%] bg-[#265C7D] rounded-xl py-4 mb-3 items-center"
          onPress={() => {
            setPaymentVisible(false);
            console.log("Paid:", amount);
          }}
        >
          <Ionicons name="checkmark" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

    </View>
  </View>
</Modal>


      {/* Floating cash Button */}
<TouchableOpacity
  className="absolute right-5 w-24 h-32 bg-red-500 rounded-full justify-center items-center shadow-lg"
  style={{ bottom: insets.bottom + 80 }}
  activeOpacity={0.85}
  onPress={() => setPaymentVisible(true)}
>
  <Image
    source={{ uri: 'https://i.ibb.co.com/N2xK4ct8/Button.png' }}
    className="w-full h-full  rounded-l-2xl"
    resizeMode="cover"
  />
</TouchableOpacity>

    </SafeAreaView>
  );
}