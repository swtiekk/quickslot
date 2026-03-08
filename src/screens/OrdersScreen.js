import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  RefreshControl,
  Modal,
  TextInput, // ADD THIS IMPORT
} from 'react-native';
import OrderCard from '../components/OrderCard';
import { useDevices } from '../context/DeviceContext';
import { useAuth } from '../context/AuthContext';
import { formatDate, calculateRemainingTime } from '../utils/helpers';
import { colors } from '../utils/constants';

const OrdersScreen = ({ navigation, route }) => {
  const [activeTab, setActiveTab] = useState('active');
  const [refreshing, setRefreshing] = useState(false);
  const [showClearHistoryModal, setShowClearHistoryModal] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [selectionMode, setSelectionMode] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [orderToRate, setOrderToRate] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  
  const { 
    orders, 
    getActiveOrders, 
    getPendingOrders, 
    getCompletedOrders,
    cancelOrder,
    completeOrder,
    updateOrderStatus,
    extendOrder,
    clearRentalHistory,
    addReview,
    isLoading,
    getDeviceById,
  } = useDevices();
  
  const { user } = useAuth();

  // Check if we need to auto-switch tab
  useEffect(() => {
    if (route.params?.autoSwitchTab) {
      setActiveTab(route.params.autoSwitchTab);
    }
  }, [route.params]);

  const filteredOrders = activeTab === 'active' 
    ? getActiveOrders() 
    : activeTab === 'pending' 
    ? getPendingOrders()
    : getCompletedOrders();

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setRefreshing(false);
      setSelectedOrders([]);
      setSelectionMode(false);
    }, 1000);
  };

  const handleOrderPress = (order) => {
    if (selectionMode) {
      handleSelectOrder(order);
    } else {
      navigation.navigate('OrderDetail', { order });
    }
  };

  const handleSelectOrder = (order) => {
    setSelectedOrders(prev => {
      if (prev.includes(order.id)) {
        return prev.filter(id => id !== order.id);
      } else {
        return [...prev, order.id];
      }
    });
  };

  const toggleSelectionMode = () => {
    if (selectionMode) {
      setSelectedOrders([]);
    }
    setSelectionMode(!selectionMode);
  };

  const handleCancelOrder = async (orderId) => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order? This action cannot be undone.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelOrder(orderId);
              Alert.alert('Success', 'Order cancelled and removed successfully');
              setSelectedOrders(prev => prev.filter(id => id !== orderId));
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel order');
            }
          },
        },
      ]
    );
  };

  // Mark as Picked Up - SIMPLE VERSION
  const handleMarkAsPickedUp = async (orderId) => {
    Alert.alert(
      'Mark as Picked Up',
      'Have you picked up the device? This will start your rental period.',
      [
        { text: 'Not Yet', style: 'cancel' },
        {
          text: 'Yes, Picked Up',
          onPress: async () => {
            try {
              await updateOrderStatus(orderId, 'active');
              Alert.alert(
                'Success', 
                'Rental started! Device marked as picked up.',
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      // Auto-switch to Active Rentals tab
                      setActiveTab('active');
                      setSelectedOrders(prev => prev.filter(id => id !== orderId));
                    }
                  }
                ]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to mark as picked up');
            }
          },
        },
      ]
    );
  };

  // Mark as Returned - UPDATED WITH RATING OPTION
  const handleMarkAsReturned = async (orderId) => {
    Alert.alert(
      'Mark as Returned',
      'Have you returned the device? This will complete your rental.',
      [
        { text: 'Not Yet', style: 'cancel' },
        {
          text: 'Yes, Returned',
          onPress: async () => {
            try {
              const order = orders.find(o => o.id === orderId);
              if (order) {
                setOrderToRate(order);
                setShowRatingModal(true);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to mark as returned');
            }
          },
        },
      ]
    );
  };

  // Submit rating and complete order
  const handleSubmitRating = async () => {
    if (!orderToRate) return;

    try {
      // First complete the order
      await completeOrder(orderToRate.id);
      
      // Then add review if rating is provided
      if (rating > 0) {
        const review = {
          rating: rating,
          comment: reviewText.trim(),
          userId: user?.id,
          userName: user?.name,
          date: new Date().toISOString(),
        };
        
        await addReview(orderToRate.device.id, review);
        
        Alert.alert(
          'Success', 
          'Device returned successfully! Thank you for your rating.',
          [
            {
              text: 'OK',
              onPress: () => {
                setShowRatingModal(false);
                setRating(5);
                setReviewText('');
                setOrderToRate(null);
                // Auto-switch to Rental History tab
                setActiveTab('completed');
                setSelectedOrders(prev => prev.filter(id => id !== orderToRate.id));
              }
            }
          ]
        );
      } else {
        Alert.alert(
          'Success', 
          'Device returned successfully!',
          [
            {
              text: 'OK',
              onPress: () => {
                setShowRatingModal(false);
                setRating(5);
                setReviewText('');
                setOrderToRate(null);
                // Auto-switch to Rental History tab
                setActiveTab('completed');
                setSelectedOrders(prev => prev.filter(id => id !== orderToRate.id));
              }
            }
          ]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to complete return process');
    }
  };

  // Handle rate button in completed orders
  const handleRateDevice = (order) => {
    const device = getDeviceById(order.device.id) || order.device;
    setOrderToRate(order);
    setShowRatingModal(true);
  };

  const handleExtendRental = (order) => {
    Alert.alert(
      'Extend Rental',
      'How many additional hours would you like to add?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: '1 hour', onPress: () => handleExtendHours(order.id, 1) },
        { text: '2 hours', onPress: () => handleExtendHours(order.id, 2) },
        { text: '3 hours', onPress: () => handleExtendHours(order.id, 3) },
        { text: 'Custom', onPress: () => handleCustomExtend(order.id) },
      ]
    );
  };

  const handleExtendHours = async (orderId, hours) => {
    try {
      await extendOrder(orderId, hours);
      Alert.alert('Success', `Rental extended by ${hours} hour${hours > 1 ? 's' : ''}`);
      setSelectedOrders(prev => prev.filter(id => id !== orderId));
    } catch (error) {
      Alert.alert('Error', 'Failed to extend rental');
    }
  };

  const handleCustomExtend = (orderId) => {
    Alert.prompt(
      'Extend Rental',
      'Enter number of hours to extend:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Extend',
          onPress: (hours) => {
            const hoursNum = parseInt(hours);
            if (hoursNum && hoursNum > 0) {
              handleExtendHours(orderId, hoursNum);
            } else {
              Alert.alert('Error', 'Please enter a valid number of hours');
            }
          },
        },
      ],
      'plain-text',
      '',
      'numeric'
    );
  };

  // Clear Rental History
  const handleClearRentalHistory = () => {
    setShowClearHistoryModal(true);
  };

  const confirmClearHistory = async () => {
    try {
      await clearRentalHistory();
      setShowClearHistoryModal(false);
      Alert.alert('Success', 'Rental history cleared successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to clear history');
    }
  };

  // Batch Actions
  const handleBatchPickup = () => {
    if (selectedOrders.length === 0) {
      Alert.alert('No Orders Selected', 'Please select orders to mark as picked up');
      return;
    }

    Alert.alert(
      'Mark Selected as Picked Up',
      `Mark ${selectedOrders.length} order(s) as picked up?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark Selected',
          onPress: async () => {
            try {
              for (const orderId of selectedOrders) {
                await updateOrderStatus(orderId, 'active');
              }
              Alert.alert('Success', `${selectedOrders.length} order(s) marked as picked up`);
              setSelectedOrders([]);
              setSelectionMode(false);
              setActiveTab('active');
            } catch (error) {
              Alert.alert('Error', 'Failed to mark some orders as picked up');
            }
          },
        },
      ]
    );
  };

  const handleBatchReturn = () => {
    if (selectedOrders.length === 0) {
      Alert.alert('No Orders Selected', 'Please select orders to mark as returned');
      return;
    }

    Alert.alert(
      'Mark Selected as Returned',
      `Mark ${selectedOrders.length} rental(s) as returned?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Return Selected',
          onPress: async () => {
            try {
              for (const orderId of selectedOrders) {
                await completeOrder(orderId);
              }
              Alert.alert('Success', `${selectedOrders.length} rental(s) marked as returned`);
              setSelectedOrders([]);
              setSelectionMode(false);
              setActiveTab('completed');
            } catch (error) {
              Alert.alert('Error', 'Failed to mark some rentals as returned');
            }
          },
        },
      ]
    );
  };

  const getOrderCardProps = (order) => {
    const device = getDeviceById(order.device.id) || order.device;
    const isSelected = selectedOrders.includes(order.id);
    
    const baseProps = {
      order: {
        ...order,
        deviceName: device.name,
        specs: device.specs,
        price: device.price,
      },
      type: activeTab,
      onPress: () => handleOrderPress(order),
      isSelected: selectionMode && isSelected,
      selectionMode: selectionMode,
    };

    if (activeTab === 'active') {
      return {
        ...baseProps,
        remainingTime: order.endTime ? calculateRemainingTime(order.endTime) : '1 hour',
        onCancel: () => handleCancelOrder(order.id),
        onExtend: () => handleExtendRental(order),
        onComplete: () => handleMarkAsReturned(order.id),
      };
    } else if (activeTab === 'pending') {
      return {
        ...baseProps,
        pickupTime: order.pickupTime || 'Anytime today',
        onCancel: () => handleCancelOrder(order.id),
        onPickup: () => handleMarkAsPickedUp(order.id),
      };
    } else {
      return {
        ...baseProps,
        date: formatDate(order.completedAt || order.createdAt),
        onRate: () => handleRateDevice(order),
      };
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {selectionMode ? `Selected: ${selectedOrders.length}` : 'My Orders'}
        </Text>
        <View style={styles.headerRight}>
          {activeTab === 'completed' && getCompletedOrders().length > 0 && !selectionMode && (
            <TouchableOpacity 
              style={styles.clearHistoryButton}
              onPress={handleClearRentalHistory}
            >
              <Text style={styles.clearHistoryIcon}>🗑️</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={styles.selectionButton}
            onPress={toggleSelectionMode}
          >
            <Text style={styles.selectionIcon}>
              {selectionMode ? '✕' : '☐'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tab Bar */}
      {!selectionMode && (
        <View style={styles.tabBar}>
          {[
            { key: 'pending', label: 'Pending Pickup' },
            { key: 'active', label: 'Active Rentals' },
            { key: 'completed', label: 'Rental History' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.activeTab]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
                {tab.label}
              </Text>
              {activeTab === tab.key && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          ))}
        </View>
      )}

      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Orders List */}
        <View style={styles.content}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading orders...</Text>
            </View>
          ) : filteredOrders.length > 0 ? (
            filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                {...getOrderCardProps(order)}
              />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>
                {activeTab === 'pending' ? '⏰' : 
                 activeTab === 'active' ? '⚡' : 
                 '✅'}
              </Text>
              <Text style={styles.emptyTitle}>There's nothing here</Text>
              <Text style={styles.emptyText}>
                {activeTab === 'pending' ? 'No pending pickups' :
                 activeTab === 'active' ? 'No active rentals' :
                 'No rental history yet'}
              </Text>
              {activeTab === 'completed' ? (
                <TouchableOpacity 
                  style={styles.browseButton}
                  onPress={() => navigation.navigate('Home')}
                >
                  <Text style={styles.browseButtonText}>Browse Devices</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity 
                  style={styles.browseButton}
                  onPress={() => navigation.navigate('Home')}
                >
                  <Text style={styles.browseButtonText}>Rent a Device</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Selection Mode Actions */}
      {selectionMode && selectedOrders.length > 0 && (
        <View style={styles.selectionActions}>
          <Text style={styles.selectionCount}>
            {selectedOrders.length} selected
          </Text>
          
          <View style={styles.selectionButtons}>
            {activeTab === 'pending' && (
              <TouchableOpacity 
                style={styles.selectionActionButton}
                onPress={handleBatchPickup}
              >
                <Text style={styles.selectionActionIcon}>✅</Text>
                <Text style={styles.selectionActionText}>Pickup</Text>
              </TouchableOpacity>
            )}
            
            {activeTab === 'active' && (
              <TouchableOpacity 
                style={styles.selectionActionButton}
                onPress={handleBatchReturn}
              >
                <Text style={styles.selectionActionIcon}>🏁</Text>
                <Text style={styles.selectionActionText}>Return</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity 
              style={[styles.selectionActionButton, styles.cancelSelectionButton]}
              onPress={() => {
                setSelectedOrders([]);
                setSelectionMode(false);
              }}
            >
              <Text style={styles.selectionActionIcon}>✕</Text>
              <Text style={styles.selectionActionText}>Clear</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Quick Actions (when not in selection mode) */}
      {!selectionMode && filteredOrders.length > 0 && (
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.quickActionIcon}>➕</Text>
            <Text style={styles.quickActionText}>New Rental</Text>
          </TouchableOpacity>
          
          {activeTab === 'pending' && filteredOrders.length > 0 && (
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => {
                Alert.alert(
                  'Mark All as Picked Up',
                  'Mark all pending orders as picked up?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Mark All',
                      onPress: async () => {
                        try {
                          for (const order of filteredOrders) {
                            await updateOrderStatus(order.id, 'active');
                          }
                          Alert.alert('Success', 'All orders marked as picked up');
                          setActiveTab('active');
                        } catch (error) {
                          Alert.alert('Error', 'Failed to mark some orders as picked up');
                        }
                      },
                    },
                  ]
                );
              }}
            >
              <Text style={styles.quickActionIcon}>✅</Text>
              <Text style={styles.quickActionText}>Pickup All</Text>
            </TouchableOpacity>
          )}
          
          {activeTab === 'active' && filteredOrders.length > 0 && (
            <TouchableOpacity 
              style={styles.quickActionButton}
              onPress={() => {
                Alert.alert(
                  'Return All',
                  'Mark all active rentals as returned?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Return All',
                      onPress: async () => {
                        try {
                          for (const order of filteredOrders) {
                            await completeOrder(order.id);
                          }
                          Alert.alert('Success', 'All rentals marked as returned');
                          setActiveTab('completed');
                        } catch (error) {
                          Alert.alert('Error', 'Failed to return some rentals');
                        }
                      },
                    },
                  ]
                );
              }}
            >
              <Text style={styles.quickActionIcon}>🏁</Text>
              <Text style={styles.quickActionText}>Return All</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Clear History Modal */}
      <Modal
        visible={showClearHistoryModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowClearHistoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Clear Rental History</Text>
            <Text style={styles.modalText}>
              Are you sure you want to clear all your rental history? 
              This action cannot be undone.
            </Text>
            <Text style={styles.modalWarning}>
              {getCompletedOrders().length} completed rental(s) will be removed
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => setShowClearHistoryModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalConfirmButton}
                onPress={confirmClearHistory}
              >
                <Text style={styles.modalConfirmText}>Clear History</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Rating Modal */}
      <Modal
        visible={showRatingModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setShowRatingModal(false);
          setRating(5);
          setReviewText('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.ratingModalContent}>
            <Text style={styles.ratingModalTitle}>Rate Your Experience</Text>
            <Text style={styles.ratingModalSubtitle}>
              {orderToRate ? `How was your experience with "${orderToRate.device.name}"?` : 'Rate your rental experience'}
            </Text>
            
            {/* Star Rating */}
            <View style={styles.starRatingContainer}>
              <Text style={styles.starRatingLabel}>Rating:</Text>
              <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setRating(star)}
                    style={styles.starButton}
                  >
                    <Text style={styles.starIcon}>
                      {star <= rating ? '⭐' : '☆'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.ratingText}>{rating}/5</Text>
            </View>
            
            {/* Review Text Input */}
            <View style={styles.reviewInputContainer}>
              <Text style={styles.reviewLabel}>Your Review (Optional):</Text>
              <View style={styles.textInputContainer}>
                <TextInput
                  style={styles.reviewInput}
                  placeholder="Share your experience with this device..."
                  value={reviewText}
                  onChangeText={setReviewText}
                  multiline
                  numberOfLines={4}
                  placeholderTextColor={colors.gray}
                />
              </View>
            </View>
            
            <View style={styles.ratingModalButtons}>
              <TouchableOpacity 
                style={styles.ratingModalCancelButton}
                onPress={() => {
                  setShowRatingModal(false);
                  setRating(5);
                  setReviewText('');
                  setOrderToRate(null);
                }}
              >
                <Text style={styles.ratingModalCancelText}>Skip Rating</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.ratingModalSubmitButton}
                onPress={handleSubmitRating}
              >
                <Text style={styles.ratingModalSubmitText}>Submit & Complete Return</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 15,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.dark,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  clearHistoryButton: {
    padding: 5,
  },
  clearHistoryIcon: {
    fontSize: 22,
    color: colors.danger,
  },
  selectionButton: {
    padding: 5,
  },
  selectionIcon: {
    fontSize: 22,
    color: colors.primary,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    position: 'relative',
  },
  tabText: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: colors.primary,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: colors.gray,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 60,
    color: '#D1D5DB',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.dark,
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.gray,
    textAlign: 'center',
    marginBottom: 20,
  },
  browseButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  bottomSpacing: {
    height: 30,
  },
  quickActions: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    flexDirection: 'row',
    gap: 10,
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  quickActionIcon: {
    fontSize: 20,
    color: '#FFF',
  },
  quickActionText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  selectionActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectionCount: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: '500',
  },
  selectionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  selectionActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  cancelSelectionButton: {
    backgroundColor: colors.danger,
  },
  selectionActionIcon: {
    fontSize: 16,
    color: '#FFF',
  },
  selectionActionText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 16,
  },
  modalText: {
    fontSize: 16,
    color: colors.gray,
    marginBottom: 12,
    lineHeight: 22,
  },
  modalWarning: {
    fontSize: 14,
    color: colors.danger,
    marginBottom: 24,
    fontWeight: '500',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
  },
  modalCancelText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  modalConfirmButton: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalConfirmText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  // Rating Modal Styles
  ratingModalContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  ratingModalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 8,
    textAlign: 'center',
  },
  ratingModalSubtitle: {
    fontSize: 16,
    color: colors.gray,
    marginBottom: 24,
    textAlign: 'center',
  },
  starRatingContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  starRatingLabel: {
    fontSize: 16,
    color: colors.dark,
    marginBottom: 12,
    fontWeight: '500',
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  starButton: {
    padding: 5,
  },
  starIcon: {
    fontSize: 32,
  },
  ratingText: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold',
  },
  reviewInputContainer: {
    marginBottom: 24,
  },
  reviewLabel: {
    fontSize: 16,
    color: colors.dark,
    marginBottom: 8,
    fontWeight: '500',
  },
  textInputContainer: {
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 8,
    backgroundColor: '#FFF',
  },
  reviewInput: {
    minHeight: 100,
    padding: 12,
    fontSize: 16,
    color: colors.dark,
    textAlignVertical: 'top',
  },
  ratingModalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  ratingModalCancelButton: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray,
    alignItems: 'center',
  },
  ratingModalCancelText: {
    color: colors.gray,
    fontSize: 16,
    fontWeight: '600',
  },
  ratingModalSubmitButton: {
    flex: 2,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  ratingModalSubmitText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default OrdersScreen;