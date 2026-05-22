import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Modal, Animated, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/store';
import { hideNotification, showModal, hideModal } from '../store/slices/notificationSlice';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const NotificationManager = () => {
  const dispatch = useDispatch();
  const { currentNotification, isNotificationVisible, isModalVisible } = useSelector(
    (state: RootState) => state.notification
  );

  const slideAnim = useRef(new Animated.Value(-150)).current;

  useEffect(() => {
    if (isNotificationVisible) {
      Animated.spring(slideAnim, {
        toValue: 20,
        useNativeDriver: true,
        tension: 50,
        friction: 8
      }).start();

      // Auto-hide notification after 8 seconds if not clicked
      const timer = setTimeout(() => {
        dispatch(hideNotification());
      }, 8000);

      return () => clearTimeout(timer);
    } else {
      Animated.timing(slideAnim, {
        toValue: -150,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isNotificationVisible]);

  if (!currentNotification) return null;

  return (
    <>
      {/* Top Animated Notification */}
      <Animated.View
        style={[
          styles.notificationContainer,
          { transform: [{ translateY: slideAnim }] },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => dispatch(showModal())}
          style={styles.notificationCard}
          className="bg-white p-4 rounded-2xl shadow-xl flex-row items-center border-l-4 border-[#FF5101]"
        >
          <View className="bg-orange-100 p-2 rounded-full mr-3">
            <Ionicons name="car-sport" size={24} color="#FF5101" />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-gray-800 text-base">Customer Arrived!</Text>
            <Text className="text-gray-600 text-sm" numberOfLines={1}>
              {currentNotification.order_number} • {currentNotification.car?.model} ({currentNotification.car?.plate_number})
            </Text>
          </View>
          <View className="bg-gray-100 p-1 rounded-full">
            <Ionicons name="chevron-forward" size={18} color="#999" />
          </View>
        </TouchableOpacity>
      </Animated.View>

      {/* Detail Modal */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => dispatch(hideModal())}
      >
        <View style={styles.modalOverlay}>
          <Animated.View style={styles.modalContent}>
            <View className="flex-row justify-between items-center mb-6">
              <View>
                <Text className="text-2xl font-bold text-gray-900">Order Details</Text>
                <Text className="text-gray-500">Check information below</Text>
              </View>
              <TouchableOpacity 
                onPress={() => dispatch(hideModal())}
                className="bg-gray-100 p-2 rounded-full"
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="flex-none">
              <View className="bg-orange-50 p-5 rounded-2xl mb-6 border border-orange-100 items-center">
                <Text className="text-[#FF5101] font-black text-2xl mb-1 tracking-wider">
                  {currentNotification.order_number}
                </Text>
                <View className="flex-row items-center">
                  <Ionicons name="time-outline" size={14} color="#666" />
                  <Text className="text-gray-500 ml-1 text-sm">
                    Arrived at: {new Date(currentNotification.arrived_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </View>

              <View className="mb-6">
                <Text className="font-bold text-gray-500 text-xs uppercase tracking-widest mb-3">Customer & Vehicle</Text>
                <View className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <View className="flex-row items-center mb-4">
                    <View className="w-8 h-8 rounded-full bg-blue-100 items-center justify-center mr-3">
                      <Ionicons name="person" size={16} color="#2563eb" />
                    </View>
                    <View>
                      <Text className="text-gray-400 text-xs">Customer Name</Text>
                      <Text className="text-gray-900 font-semibold">{currentNotification.customer_name || 'Anonymous Customer'}</Text>
                    </View>
                  </View>
                  
                  <View className="flex-row items-center mb-4">
                    <View className="w-8 h-8 rounded-full bg-green-100 items-center justify-center mr-3">
                      <Ionicons name="car" size={16} color="#16a34a" />
                    </View>
                    <View>
                      <Text className="text-gray-400 text-xs">Vehicle Model</Text>
                      <Text className="text-gray-900 font-semibold">
                        {currentNotification.car?.model} ({currentNotification.car?.color})
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row items-center">
                    <View className="w-8 h-8 rounded-full bg-purple-100 items-center justify-center mr-3">
                      <Ionicons name="id-card" size={16} color="#9333ea" />
                    </View>
                    <View>
                      <Text className="text-gray-400 text-xs">Plate Number</Text>
                      <Text className="text-gray-900 font-black tracking-widest uppercase">
                        {currentNotification.car?.plate_number}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <View className="mb-6">
                <Text className="font-bold text-gray-500 text-xs uppercase tracking-widest mb-3">Items Order</Text>
                <View className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                  {currentNotification.items?.map((item, index) => (
                    <View key={index} className={`flex-row justify-between p-4 ${index !== currentNotification.items.length - 1 ? 'border-b border-gray-50' : ''}`}>
                      <View className="flex-1">
                        <Text className="text-gray-900 font-medium">{item.name}</Text>
                        <Text className="text-gray-500 text-xs">Quantity: {item.quantity}</Text>
                      </View>
                      <Text className="text-gray-900 font-bold self-center">${item.subtotal}</Text>
                    </View>
                  ))}
                </View>
              </View>
              
              {currentNotification.message && (
                 <View className="bg-gray-100 p-4 rounded-2xl border-l-4 border-gray-300">
                    <Text className="text-gray-600 italic">"{currentNotification.message}"</Text>
                 </View>
              )}
            </ScrollView>

            <TouchableOpacity
              onPress={() => dispatch(hideModal())}
              style={styles.closeButton}
              className="bg-[#FF5101] p-4 rounded-2xl items-center mt-6 shadow-lg"
            >
              <Text className="text-white font-bold text-lg">Acknowledge</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  notificationContainer: {
    position: 'absolute',
    top: 30,
    left: 16,
    right: 16,
    zIndex: 10000,
  },
  notificationCard: {
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 30,
    padding: 24,
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 24,
  },
  closeButton: {
    shadowColor: '#FF5101',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
  }
});

export default NotificationManager;
