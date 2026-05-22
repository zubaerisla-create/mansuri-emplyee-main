// ProfileScreen.tsx
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { View, Text, TextInput, Switch, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [isAvailable, setIsAvailable] = useState(true);
  const [restaurantName, setRestaurantName] = useState('KFC');
  const [location, setLocation] = useState('Exit 15: Al Jazirah, Saad Ibn Abdulrahman Al awal St, Riyadh Saudi Arabia');
  const [openCloseTime, setOpenCloseTime] = useState('11AM - 5AM');

  return (
    <View className="flex-1 bg-gray-50" style={{ paddingTop: insets.top }}>
      {/* Header */}
          <View className="px-4 py-3 border-b border-gray-200 bg-[#265C7D] flex-row items-center">
            <TouchableOpacity 
              onPress={()=>router.push("/settings/settings")}
              className="mr-3 p-1"
              activeOpacity={0.7}
            >
              <Icon name="arrow-back" size={24} color="#ffff" />
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-white">Profile</Text>
          </View>

      <ScrollView 
        className="flex-1 px-5 pt-6" 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Profile Photo */}
        <View className="items-center mb-8 relative">
 {/* Profile Photo */}
<View className="items-center mb-8 relative">
  <View className="w-32 h-32 rounded-full overflow-hidden shadow-lg border-4 border-orange-500">
    <Image
      source={{
        uri: 'https://shorturl.at/ey8Y3',
      }}
      className="w-full h-full"
      resizeMode="cover"
    />
  </View>

  {/* Edit Profile Icon */}
  <TouchableOpacity
    onPress={() => {
      // এখানে image picker / profile change logic বসাবে
      console.log('Edit profile pressed');
    }}
    className="absolute bottom-1 ml-16 bg-orange-500 p-2 rounded-full"
  >
    <Ionicons name="pencil" size={18} color="white" />
  </TouchableOpacity>
</View>

    
          
   
           
      
        </View>

        {/* Editable Fields */}
        <View className="space-y-6">
          {/* Restaurant Name - Editable */}
          <View className="space-y-1.5">
            <Text className="text-gray-700 font-medium px-1">Restaurant Name</Text>
            <View className="bg-white border border-gray-300 rounded-lg px-4 py-3">
              <TextInput
                value={restaurantName}
                onChangeText={setRestaurantName}
                className="text-gray-900 text-base p-0 m-0"
                placeholder="Enter restaurant name"
                placeholderTextColor="#9CA3AF"
                editable={true}
              />
            </View>
          </View>

          {/* Location - Editable */}
          <View className="space-y-1.5">
            <Text className="text-gray-700 font-medium px-1">Location</Text>
            <View className="bg-white border border-gray-300 rounded-lg px-4 py-3">
              <TextInput
                value={location}
                onChangeText={setLocation}
                className="text-gray-900 text-base p-0 m-0"
                placeholder="Enter restaurant location"
                placeholderTextColor="#9CA3AF"
                multiline={true}
                numberOfLines={3}
                textAlignVertical="top"
                editable={true}
              />
            </View>
          </View>

          {/* Open & Close time - Editable */}
          <View className="space-y-1.5">
            <Text className="text-gray-700 font-medium px-1">Open & Close Time</Text>
            <View className="bg-white border border-gray-300 rounded-lg px-4 py-3">
              <TextInput
                value={openCloseTime}
                onChangeText={setOpenCloseTime}
                className="text-gray-900 text-base p-0 m-0"
                placeholder="e.g., 9AM - 10PM"
                placeholderTextColor="#9CA3AF"
                editable={true}
              />
            </View>
          </View>

          {/* Restaurant Availability */}
          <View className="flex-row items-center justify-between bg-white border border-gray-300 rounded-lg px-4 py-4 mt-2">
            <View>
              <Text className="text-gray-900 text-base font-medium">
                Restaurant Availability
              </Text>
              <Text className="text-gray-500 text-sm mt-1">
                {isAvailable ? 'Open for orders' : 'Currently closed'}
              </Text>
            </View>
            <Switch
              value={isAvailable}
              onValueChange={setIsAvailable}
              trackColor={{ false: '#D1D5DB', true: '#e73030' }}
              thumbColor="#ffffff"
              ios_backgroundColor="#D1D5DB"
            />
          </View>


          {/* Update Button */}
          {/* <TouchableOpacity 
            className="bg-[#265C7D] rounded-lg py-4 items-center mt-6 mb-10"
            activeOpacity={0.8}
            onPress={() => {
              // Handle save/update functionality
              console.log('Updated Profile:', {
                restaurantName,
                location,
                openCloseTime,
                isAvailable
              });
              router.back();
            }}
          >
            <Text className="text-white font-semibold text-base">
              Update Profile
            </Text>
          </TouchableOpacity> */}
        </View>
      </ScrollView>
    </View>
  );
}