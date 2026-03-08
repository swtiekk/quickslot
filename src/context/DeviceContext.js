import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DeviceContext = createContext({});

export const useDevices = () => useContext(DeviceContext);

export const DeviceProvider = ({ children }) => {
  const [devices, setDevices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      // Load devices
      const devicesData = await AsyncStorage.getItem('devices');
      if (devicesData) {
        const parsedDevices = JSON.parse(devicesData);
        setDevices(parsedDevices);
      } else {
        // Initial mock data WITHOUT image files - using emoji placeholders
        const initialDevices = [
          {
            id: '1',
            name: 'Acer Aspire Go 15',
            specs: '8GB RAM | 256GB SSD | Intel i5',
            price: 50,
            category: 'Laptop',
            rating: 4.7,
            provider: {
              id: '1',
              name: 'Aligaso Gadgets',
              rating: 4.7,
              bio: 'Hello everyone, I am Kent Aligaso. I\'m a 3rd-year college student here at USTP COO. I will be renting out my gadgets, and it\'s very affordable!'
            },
            images: [],
            availability: true,
            location: 'LRC Building, E-Library',
            deposit: 500,
            description: 'Perfect for programming and light gaming.',
            features: ['Wi-Fi 6', 'Backlit Keyboard', 'Fingerprint Reader'],
          },
          {
            id: '2',
            name: 'MacBook Air M1',
            specs: '8GB RAM | 256GB SSD | Apple M1',
            price: 80,
            category: 'Laptop',
            rating: 4.9,
            provider: {
              id: '2',
              name: 'Apple Tech Hub',
              rating: 4.9,
              bio: 'Premium Apple devices for rent. Perfect for designers and developers.'
            },
            images: [],
            availability: true,
            location: 'Main Library, 2nd Floor',
            deposit: 1000,
            description: 'Lightweight and powerful for creative work.',
            features: ['Retina Display', 'Touch ID', 'Long Battery Life'],
          },
          {
            id: '3',
            name: 'Canon EOS R50',
            specs: '24.2MP | 4K Video | APS-C Sensor',
            price: 100,
            category: 'Camera',
            rating: 4.5,
            provider: {
              id: '3',
              name: 'PhotoPro Rentals',
              rating: 4.6,
              bio: 'Professional camera equipment for photography enthusiasts.'
            },
            images: [],
            availability: true,
            location: 'Arts Building, Room 301',
            deposit: 1500,
            description: 'Entry-level mirrorless camera perfect for beginners.',
            features: ['Dual Pixel AF', '4K Video', 'Wi-Fi Connectivity'],
          },
          {
            id: '4',
            name: 'Logitech MX Master 3',
            specs: 'Wireless | Ergonomic | Programmable Buttons',
            price: 15,
            category: 'Accessories',
            rating: 4.8,
            provider: {
              id: '4',
              name: 'Tech Accessories Co.',
              rating: 4.7,
              bio: 'High-quality tech accessories for rent.'
            },
            images: [],
            availability: true,
            location: 'Student Center, Tech Desk',
            deposit: 200,
            description: 'Premium wireless mouse for productivity.',
            features: ['Darkfield Tracking', 'Fast Charging', 'Multi-Device'],
          },
          {
            id: '5',
            name: 'Dell XPS 13',
            specs: '16GB RAM | 512GB SSD | Intel i7',
            price: 70,
            category: 'Laptop',
            rating: 4.6,
            provider: {
              id: '5',
              name: 'Dell Premium',
              rating: 4.8,
              bio: 'Premium Dell laptops for professional use.'
            },
            images: [],
            availability: false,
            location: 'Business Building, Room 105',
            deposit: 800,
            description: 'Ultra-thin laptop with stunning display.',
            features: ['InfinityEdge Display', 'Windows 11', 'Thunderbolt 4'],
          },
          {
            id: '6',
            name: 'Wacom Intuos Pro',
            specs: 'Medium Size | 8192 Pressure Levels',
            price: 25,
            category: 'Accessories',
            rating: 4.4,
            provider: {
              id: '6',
              name: 'Creative Tools',
              rating: 4.5,
              bio: 'Digital art tools for creative students.'
            },
            images: [],
            availability: true,
            location: 'Arts Building, Digital Lab',
            deposit: 300,
            description: 'Professional drawing tablet for digital artists.',
            features: ['Multi-touch', 'Pro Pen 2', 'Customizable ExpressKeys'],
          },
          {
            id: '7',
            name: 'Sony WH-1000XM4',
            specs: 'Noise Cancelling | 30hr Battery | Wireless',
            price: 20,
            category: 'Accessories',
            rating: 4.9,
            provider: {
              id: '7',
              name: 'Audio Rentals',
              rating: 4.8,
              bio: 'High-quality audio equipment for rent.'
            },
            images: [],
            availability: true,
            location: 'Music Building, Room 202',
            deposit: 250,
            description: 'Premium noise-cancelling headphones.',
            features: ['Industry-leading ANC', 'Touch Controls', 'Hi-Res Audio'],
          },
          {
            id: '8',
            name: 'Nintendo Switch OLED',
            specs: '7-inch OLED | 64GB | Handheld/Tabletop',
            price: 40,
            category: 'Gaming',
            rating: 4.7,
            provider: {
              id: '8',
              name: 'GameHub Rentals',
              rating: 4.6,
              bio: 'Gaming consoles and accessories for rent.'
            },
            images: [],
            availability: true,
            location: 'Student Lounge, Game Room',
            deposit: 600,
            description: 'Popular gaming console with OLED display.',
            features: ['OLED Screen', 'Dock Included', 'Local Multiplayer'],
          },
        ];
        setDevices(initialDevices);
        await AsyncStorage.setItem('devices', JSON.stringify(initialDevices));
      }

      // Load orders
      const ordersData = await AsyncStorage.getItem('orders');
      if (ordersData) {
        setOrders(JSON.parse(ordersData));
      }

      // Load favorites
      const favoritesData = await AsyncStorage.getItem('favorites');
      if (favoritesData) {
        setFavorites(JSON.parse(favoritesData));
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addDevice = async (device) => {
    const newDevice = {
      ...device,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    const newDevices = [...devices, newDevice];
    setDevices(newDevices);
    await AsyncStorage.setItem('devices', JSON.stringify(newDevices));
    return newDevice;
  };

  // NEW: Update device function
  const updateDevice = async (updatedDevice) => {
    const newDevices = devices.map(device => 
      device.id === updatedDevice.id ? updatedDevice : device
    );
    setDevices(newDevices);
    await AsyncStorage.setItem('devices', JSON.stringify(newDevices));
    return updatedDevice;
  };

  // NEW: Delete device function
  const deleteDevice = async (deviceId) => {
    const newDevices = devices.filter(device => device.id !== deviceId);
    setDevices(newDevices);
    await AsyncStorage.setItem('devices', JSON.stringify(newDevices));
    return deviceId;
  };

  const createOrder = async (orderData) => {
    const newOrder = {
      ...orderData,
      id: `ORD-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      // Add endTime for active orders
      endTime: orderData.hours ? 
        new Date(Date.now() + (orderData.hours * 60 * 60 * 1000)).toISOString() : 
        null,
    };
    const newOrders = [...orders, newOrder];
    setOrders(newOrders);
    await AsyncStorage.setItem('orders', JSON.stringify(newOrders));
    return newOrder;
  };

  const updateOrderStatus = async (orderId, status) => {
    const newOrders = orders.map(order => 
      order.id === orderId ? { ...order, status } : order
    );
    setOrders(newOrders);
    await AsyncStorage.setItem('orders', JSON.stringify(newOrders));
    return newOrders.find(order => order.id === orderId);
  };

  // FIXED: Actually remove the order instead of just changing status
  const cancelOrder = async (orderId) => {
    const newOrders = orders.filter(order => order.id !== orderId);
    setOrders(newOrders);
    await AsyncStorage.setItem('orders', JSON.stringify(newOrders));
    return orderId;
  };

  const completeOrder = async (orderId) => {
    return await updateOrderStatus(orderId, 'completed');
  };

  // Function to extend rental time
  const extendOrder = async (orderId, additionalHours) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return null;

    const currentEndTime = new Date(order.endTime || Date.now());
    const newEndTime = new Date(currentEndTime.getTime() + (additionalHours * 60 * 60 * 1000));
    
    const updatedOrder = {
      ...order,
      endTime: newEndTime.toISOString(),
      total: order.total + (order.device.price * additionalHours),
      extendedHours: (order.extendedHours || 0) + additionalHours,
    };

    const newOrders = orders.map(o => 
      o.id === orderId ? updatedOrder : o
    );
    
    setOrders(newOrders);
    await AsyncStorage.setItem('orders', JSON.stringify(newOrders));
    return updatedOrder;
  };

  // NEW: Clear Rental History Function
  const clearRentalHistory = async () => {
    try {
      // Keep only non-completed orders (pending, active, cancelled)
      const filteredOrders = orders.filter(order => order.status !== 'completed');
      setOrders(filteredOrders);
      await AsyncStorage.setItem('orders', JSON.stringify(filteredOrders));
      return { success: true, message: 'Rental history cleared successfully' };
    } catch (error) {
      console.error('Error clearing rental history:', error);
      return { success: false, error: 'Failed to clear rental history' };
    }
  };

  const toggleFavorite = async (deviceId) => {
    let newFavorites;
    if (favorites.includes(deviceId)) {
      newFavorites = favorites.filter(id => id !== deviceId);
    } else {
      newFavorites = [...favorites, deviceId];
    }
    setFavorites(newFavorites);
    await AsyncStorage.setItem('favorites', JSON.stringify(newFavorites));
    return newFavorites;
  };

  const isFavorite = (deviceId) => {
    return favorites.includes(deviceId);
  };

  const getOrdersByStatus = (status) => {
    return orders.filter(order => order.status === status);
  };

  const getActiveOrders = () => {
    return orders.filter(order => order.status === 'active');
  };

  const getPendingOrders = () => {
    return orders.filter(order => order.status === 'pending');
  };

  const getCompletedOrders = () => {
    return orders.filter(order => order.status === 'completed');
  };

  const getCancelledOrders = () => {
    return orders.filter(order => order.status === 'cancelled');
  };

  const getDeviceById = (deviceId) => {
    return devices.find(device => device.id === deviceId);
  };

  const searchDevices = (query) => {
    const lowerQuery = query.toLowerCase();
    return devices.filter(device =>
      device.name.toLowerCase().includes(lowerQuery) ||
      device.category.toLowerCase().includes(lowerQuery) ||
      device.provider.name.toLowerCase().includes(lowerQuery) ||
      device.description.toLowerCase().includes(lowerQuery)
    );
  };

  const getDevicesByCategory = (category) => {
    return devices.filter(device => device.category === category);
  };

  const getTopRatedDevices = () => {
    return [...devices].sort((a, b) => b.rating - a.rating).slice(0, 5);
  };

  const addReview = async (deviceId, review) => {
    const device = devices.find(d => d.id === deviceId);
    if (!device) return null;

    const newReview = {
      ...review,
      id: Date.now().toString(),
      date: new Date().toISOString(),
    };

    const updatedDevice = {
      ...device,
      reviews: [...(device.reviews || []), newReview],
      rating: calculateNewRating(device, review.rating),
    };

    const newDevices = devices.map(d => 
      d.id === deviceId ? updatedDevice : d
    );
    
    setDevices(newDevices);
    await AsyncStorage.setItem('devices', JSON.stringify(newDevices));
    return updatedDevice;
  };

  const calculateNewRating = (device, newRating) => {
    const currentReviews = device.reviews || [];
    const totalRatings = currentReviews.length + 1;
    const sumRatings = currentReviews.reduce((sum, review) => sum + review.rating, 0) + newRating;
    return Math.round((sumRatings / totalRatings) * 10) / 10;
  };

  // NEW: Get order by ID
  const getOrderById = (orderId) => {
    return orders.find(order => order.id === orderId);
  };

  // NEW: Get orders count by status
  const getOrdersCount = () => {
    return {
      total: orders.length,
      active: getActiveOrders().length,
      pending: getPendingOrders().length,
      completed: getCompletedOrders().length,
      cancelled: getCancelledOrders().length,
    };
  };

  return (
    <DeviceContext.Provider value={{
      devices,
      orders,
      favorites,
      isLoading,
      addDevice,
      updateDevice, // Added this
      deleteDevice, // Added this
      createOrder,
      updateOrderStatus,
      cancelOrder,
      completeOrder,
      extendOrder,
      clearRentalHistory,
      toggleFavorite,
      isFavorite,
      getOrdersByStatus,
      getActiveOrders,
      getPendingOrders,
      getCompletedOrders,
      getCancelledOrders,
      getDeviceById,
      getOrderById,
      getOrdersCount,
      searchDevices,
      getDevicesByCategory,
      getTopRatedDevices,
      addReview,
    }}>
      {children}
    </DeviceContext.Provider>
  );
};