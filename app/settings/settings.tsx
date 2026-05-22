// SettingsScreen.tsx
import { router } from 'expo-router';
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  Switch, 
  TouchableOpacity, 
  ScrollView,
  Dimensions,
  Alert 
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { width } = Dimensions.get('window');
  
  // State for arrival sound toggle
  const [arrivalSoundEnabled, setArrivalSoundEnabled] = useState(true);
  
  // State for language selection
  const [selectedLanguage, setSelectedLanguage] = useState('English'); // 'English' or 'Arabic'

  // Handle arrival sound toggle
  const handleArrivalSoundToggle = async (value: boolean) => {
    try {
      setArrivalSoundEnabled(value);
      // Save to AsyncStorage for persistence
      await AsyncStorage.setItem('arrivalSoundEnabled', JSON.stringify(value));
      
      // You can also trigger sound-related logic here
      if (value) {
        console.log('Arrival sound enabled');
        // Enable sound notifications
      } else {
        console.log('Arrival sound disabled');
        // Disable sound notifications
      }
    } catch (error) {
      console.error('Error saving arrival sound preference:', error);
      // Revert on error
      setArrivalSoundEnabled(!value);
    }
  };

  // Handle language change
  const handleLanguageChange = async (language: string) => {
    try {
      if (selectedLanguage !== language) {
        setSelectedLanguage(language);
        
        // Save to AsyncStorage for persistence
        await AsyncStorage.setItem('selectedLanguage', language);
        
        console.log(`Language changed to: ${language}`);
        
        // You can add language change logic here:
        // - Update app localization
        // - Restart app or reload translations
        // - Send API call to update user preference
        
        // Show confirmation (optional)
        if (language === 'Arabic') {
          Alert.alert(
            'تم تغيير اللغة',
            'تم تغيير اللغة إلى العربية. قد تحتاج إلى إعادة تشغيل التطبيق لرؤية جميع التغييرات.',
            [{ text: 'حسناً' }]
          );
        } else {
          Alert.alert(
            'Language Changed',
            'Language has been changed to English. You may need to restart the app to see all changes.',
            [{ text: 'OK' }]
          );
        }
      }
    } catch (error) {
      console.error('Error saving language preference:', error);
    }
  };

  // Load saved preferences on component mount
  React.useEffect(() => {
    loadSavedPreferences();
  }, []);

  const loadSavedPreferences = async () => {
    try {
      // Load arrival sound preference
      const savedSound = await AsyncStorage.getItem('arrivalSoundEnabled');
      if (savedSound !== null) {
        setArrivalSoundEnabled(JSON.parse(savedSound));
      }

      // Load language preference
      const savedLanguage = await AsyncStorage.getItem('selectedLanguage');
      if (savedLanguage !== null) {
        setSelectedLanguage(savedLanguage);
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  return (
    <View 
      className="flex-1 bg-gray-50"
      style={{ 
        paddingTop: insets.top,
        paddingBottom: insets.bottom 
      }}
    >
      {/* Header with back button */}
      <View className="px-4 py-3 border-b border-gray-200 bg-[#265C7D] flex-row items-center">
        <TouchableOpacity 
          onPress={() => router.push("/Home/home")}
          className="mr-3 p-1"
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={24} color="#ffff" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-white">Settings</Text>
      </View>

      <ScrollView 
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ 
          paddingHorizontal: width < 400 ? 16 : 20,
          paddingVertical: 20 
        }}
      >
        <View className="space-y-4">
          {/* KFC Location Selector */}
          <TouchableOpacity 
            onPress={() => router.push("/settings/profile")}
            activeOpacity={0.7}
            className="bg-white rounded-xl border border-gray-200 p-4 flex-row items-center justify-between"
          >
            <View className="flex-row items-center flex-1 mr-3">
              <View className="w-12 h-12 bg-red-600 rounded-full items-center justify-center mr-3">
                <Text className="text-white font-bold text-xl">K</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-medium text-gray-900">KFC</Text>
                <Text 
                  className="text-sm text-gray-500 mt-1"
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  Riyadh Saudi Arabia
                </Text>
              </View>
            </View>
            <Icon name="keyboard-arrow-down" size={24} color="#9ca3af" />
          </TouchableOpacity>

          {/* Arrival Sound - Now with functional toggle */}
          <View className="bg-white rounded-xl border border-gray-200 p-4 flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <View className="w-12 h-12 bg-orange-100 rounded-full items-center justify-center mr-3">
                <Icon name="music-note" size={24} color="#ea580c" />
              </View>
              <Text className="text-base font-medium text-gray-900">Arrival Sound</Text>
            </View>
            <Switch
              value={arrivalSoundEnabled}
              onValueChange={handleArrivalSoundToggle}
              trackColor={{ false: '#d1d5db', true: '#fb923c' }}
              thumbColor={'#ffffff'}
              ios_backgroundColor="#d1d5db"
            />
          </View>

          {/* Language - Now with functional switching */}
          <View className="bg-white rounded-xl border border-gray-200 p-4">
            <View className="flex-row items-center mb-4">
              <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center mr-3">
                <Icon name="language" size={24} color="#16a34a" />
              </View>
              <Text className="text-base font-medium text-gray-900">Language</Text>
            </View>

            <View className="flex-row bg-gray-100 rounded-lg p-1.5">
              <TouchableOpacity 
                className={`flex-1 py-3 rounded-md ${selectedLanguage === 'English' ? 'bg-[#f97316]' : 'bg-transparent'}`}
                onPress={() => handleLanguageChange('English')}
                activeOpacity={0.8}
              >
                <Text className={`font-medium text-center text-base ${selectedLanguage === 'English' ? 'text-white' : 'text-gray-700'}`}>
                  English
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                className={`flex-1 py-3 rounded-md ${selectedLanguage === 'Arabic' ? 'bg-[#f97316]' : 'bg-transparent'}`}
                onPress={() => handleLanguageChange('Arabic')}
                activeOpacity={0.7}
              >
                <Text className={`font-medium text-center text-base ${selectedLanguage === 'Arabic' ? 'text-white' : 'text-gray-700'}`}>
                  العربية
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Pepeep Partner Info */}
          <View className="bg-orange-50 border border-orange-200 rounded-xl p-5">
            <View className="flex-row items-center mb-2">
              <Icon name="emoji-emotions" size={28} color="#9a3412" style={{ marginRight: 12 }} />
              <Text className="text-lg font-semibold text-orange-800">
                Pepeep Partner
              </Text>
            </View>
            <Text className="text-sm text-orange-700 mb-1">
              Version 1.0.0
            </Text>
            <Text className="text-sm text-orange-700 leading-6">
              Restaurant staff application for order management and customer service.
            </Text>
          </View>

          {/* Logout Button */}
          <TouchableOpacity 
            activeOpacity={0.8}
            className="bg-red-600 rounded-xl py-4 items-center mt-8"
            onPress={() => {
              Alert.alert(
                'Logout',
                'Are you sure you want to logout?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { 
                    text: 'Logout', 
                    style: 'destructive',
                    onPress: () => {
                      // Handle logout logic here
                      console.log('User logged out');
                      // Clear AsyncStorage, navigate to login, etc.
                      // router.replace('/login');
                    }
                  }
                ]
              );
            }}
          >
            <Text className="text-white font-semibold text-base">
              → Logout
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}