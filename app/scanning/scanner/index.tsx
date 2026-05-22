import { CameraView, useCameraPermissions } from 'expo-camera';
import { SafeAreaView, StyleSheet, Text, View, TouchableOpacity, Platform, StatusBar, AppState, ActivityIndicator } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../store/slices/authSlice';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, ZoomIn, Layout } from 'react-native-reanimated';

export default function Scanner() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; orderNumber?: string } | null>(null);
  const qrLock = useRef(false);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        qrLock.current = false;
        setScanned(false);
        setResult(null);
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  if (!permission) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
        <ActivityIndicator size="large" color="#FF5101" />
        <Text style={{ color: 'white', marginTop: 10 }}>Requesting camera...</Text>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#000' }}>
        <Ionicons name="camera-outline" size={64} color="#666" />
        <Text style={{ textAlign: 'center', marginVertical: 20, color: 'white', fontSize: 16 }}>
          We need camera access to scan QR codes for delivery.
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          className="bg-[#FF5101] py-3 px-8 rounded-xl"
        >
          <Text style={{ color: 'white', fontWeight: 'bold' }}>Grant Permission</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    if (data && !qrLock.current && !scanned) {
      qrLock.current = true;
      setScanned(true);
      setIsLoading(true);

      console.log('Scanned QR Token:', data);

      try {
        const response = await apiFetch('/api/v1/staff/orders/deliver-qr/', {
          method: 'POST',
          body: JSON.stringify({ qr_token: data }),
        });

        console.log('Delivery Response:', response);

        setResult({
          success: true,
          message: response.message || 'Order Delivered Successfully!',
          orderNumber: response.order_number,
        });
      } catch (error: any) {
        console.error('Delivery Error:', error);
        setResult({
          success: false,
          message: error.message || 'Failed to deliver order. Please try again.',
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <Stack.Screen options={{ headerShown: false }} />
      {Platform.OS === 'android' && <StatusBar hidden />}

      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
      />

      {/* Camera Overlay UI */}
      {!scanned && (
        <View style={styles.overlay}>
          <View style={styles.unfocusedContainer}></View>
          <View style={styles.middleContainer}>
            <View style={styles.unfocusedContainer}></View>
            <View style={styles.focusedContainer}>
                {/* Scanner Frame */}
                <View style={[styles.corner, styles.topLeft]} />
                <View style={[styles.corner, styles.topRight]} />
                <View style={[styles.corner, styles.bottomLeft]} />
                <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <View style={styles.unfocusedContainer}></View>
          </View>
          <View style={styles.unfocusedContainer}>
            <Text style={styles.instructionText}>Scan the customer's QR code to deliver the order</Text>
            <TouchableOpacity 
                onPress={() => router.back()}
                className="mt-10 bg-white/20 p-3 rounded-full"
            >
                <Ionicons name="close" size={28} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Result Overlay */}
      {scanned && (
        <Animated.View 
          entering={FadeIn}
          style={styles.resultContainer}
        >
          {isLoading ? (
            <ActivityIndicator size="large" color="#FF5101" />
          ) : (
            <Animated.View 
              entering={ZoomIn}
              style={[
                styles.resultCard,
                { borderTopColor: result?.success ? '#22c55e' : '#ef4444' }
              ]}
              layout={Layout.springify()}
            >
              <View style={[
                styles.iconContainer,
                { backgroundColor: result?.success ? '#f0fdf4' : '#fef2f2' }
              ]}>
                <Ionicons 
                    name={result?.success ? "checkmark-circle" : "alert-circle"} 
                    size={60} 
                    color={result?.success ? "#22c55e" : "#ef4444"} 
                />
              </View>
              
              <Text style={styles.resultTitle}>
                {result?.success ? 'Success!' : 'Oops!'}
              </Text>
              
              <Text style={styles.resultMessage}>
                {result?.message}
              </Text>

              {result?.orderNumber && (
                <View className="bg-gray-100 py-2 px-4 rounded-lg mt-2">
                    <Text className="text-gray-600 font-bold">{result.orderNumber}</Text>
                </View>
              )}

              <TouchableOpacity
                onPress={() => {
                   if (result?.success) {
                       router.replace('/Home/home');
                   } else {
                       setScanned(false);
                       qrLock.current = false;
                       setResult(null);
                   }
                }}
                style={[
                    styles.backButton,
                    { backgroundColor: result?.success ? '#22c55e' : '#FF5101' }
                ]}
              >
                <Text style={styles.backButtonText}>
                    {result?.success ? 'Back to Home' : 'Try Again'}
                </Text>
                <Ionicons 
                    name={result?.success ? "home-outline" : "refresh-outline"} 
                    size={20} 
                    color="white" 
                    style={{ marginLeft: 8 }}
                />
              </TouchableOpacity>
            </Animated.View>
          )}
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unfocusedContainer: {
    flex: 1,
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  middleContainer: {
    flexDirection: 'row',
    height: 250,
  },
  focusedContainer: {
    width: 250,
    height: 250,
    backgroundColor: 'transparent',
  },
  instructionText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
    fontWeight: '500',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#FF5101',
    borderWidth: 4,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopLeftRadius: 15,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    borderTopRightRadius: 15,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomLeftRadius: 15,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderBottomRightRadius: 15,
  },
  resultContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 100,
  },
  resultCard: {
    backgroundColor: 'white',
    width: '90%',
    borderRadius: 24,
    padding: 30,
    alignItems: 'center',
    borderTopWidth: 10,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  resultTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },
  resultMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  backButton: {
    flexDirection: 'row',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 10,
    width: '100%',
    justifyContent: 'center',
  },
  backButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});