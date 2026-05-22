import { View, Text, TextInput, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Heart, ChevronRight, Trash2 } from 'lucide-react-native';

export default function OrderModification() {
  const [note, setNote] = useState('');

  const orderItems = [
    {
      name: 'Classic Cheeseburger',
      qty: 1,
      price: 62.00,
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop',
    },
    {
      name: 'Crispy Burger',
      qty: 1,
      price: 10.00,
      image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w-400&auto=format&fit=crop',
    },
    {
      name: 'Vanilla Milkshake',
      qty: 2,
      price: 25.00,
      image: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=400&auto=format&fit=crop',
    },
    {
      name: 'Caesar Salad',
      qty: 1,
      price: 12.00,
      image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400&auto=format&fit=crop',
    },
  ];

  const totalItems = orderItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <View className="flex-1 bg-white">
        {/* Header */}
            <View className="px-4 py-3 border-b border-gray-200 bg-white flex-row items-center">
              <TouchableOpacity 
                onPress={()=>router.push("/Home/home")}
                className="mr-3 p-1"
                activeOpacity={0.7}
              >
                <Icon name="arrow-back" size={24} />
              </TouchableOpacity>
              <Text className="text-lg font-semibold text-black">Order Modification</Text>
            </View>

        <ScrollView className="flex-1 px-4 pt-4">
          {/* Modification Note */}
          <View className="mb-6">
            <Text className="text-base font-medium mb-2">Modification note</Text>
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3 text-base bg-gray-50 min-h-[80px] text-gray-800"
              placeholder="write what need modified"
              placeholderTextColor="#9CA3AF"
              multiline
              textAlignVertical="top"
              value={note}
              onChangeText={setNote}
            />
          </View>

          {/* Order Count */}
       <View className='flex-row justify-between p-2' > 
           <Text className="text-sm text-gray-500 mb-3">Order Count </Text>
          <Text>{totalItems} Qty</Text>
       </View>

          {/* Items */}
          {orderItems.map((item, index) => (
            <View
              key={index}
              className="flex-row items-center bg-white mb-4 p-3 rounded-xl border border-gray-200 shadow-sm"
            >
              <Image
                source={{ uri: item.image }}
                className="w-20 h-20 rounded-lg mr-3"
                resizeMode="cover"
              />

              <View className="flex-1">
                <Text className="text-base font-medium">{item.name}</Text>
              <View className='flex-row items-center gap-16' >
                  <Text className="text-sm text-gray-600 mt-0.5">
                  Qty {item.qty}
                </Text>
                <Text className="text-base  mt-1">
                  {item.price.toFixed(2)} SAR
                </Text>
              </View>
              </View>

              <TouchableOpacity className="p-2">
                <Text className="text-red-500 text-xl"> <Trash2/> </Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>

        {/* Submit Button - fixed at bottom */}
        <View className="px-4 pb-6 pt-2 bg-white border-t border-gray-200">
          <TouchableOpacity className="bg-orange-600 py-4 rounded-xl items-center" onPress={()=> router.push("/Home/home")} >
            <Text className="text-white text-lg font-semibold">Submit Changes</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}