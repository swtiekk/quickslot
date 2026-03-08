import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  Modal,
  TextInput,
  Switch,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useDevices } from '../context/DeviceContext';
import { useCart } from '../context/CartContext';
import { colors } from '../utils/constants';

const ProfileScreen = ({ navigation }) => {
  const { user, logout, updateProfile } = useAuth();
  const { favorites, devices, orders } = useDevices();
  const { cartCount, clearCart } = useCart();
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState('gcash');

  // Filter user's devices and orders - UPDATED FILTERING LOGIC
  const userDevices = devices.filter(device => {
    if (!device.provider || !user) return false;
    
    // Try multiple ways to match
    if (device.provider.id && user.id && device.provider.id === user.id) {
      return true;
    }
    
    if (device.provider.email && user.email && device.provider.email === user.email) {
      return true;
    }
    
    // Also check if provider name matches user name (fallback)
    if (device.provider.name && user.name && device.provider.name === user.name) {
      return true;
    }
    
    return false;
  });
  
  const userOrders = orders.filter(order => order.userId === user?.id);
  const activeOrders = userOrders.filter(order => order.status === 'active');
  const pendingOrders = userOrders.filter(order => order.status === 'pending');

  // Debug logging
  console.log('DEBUG - Current User:', user);
  console.log('DEBUG - User ID:', user?.id);
  console.log('DEBUG - User Email:', user?.email);
  console.log('DEBUG - Total Devices:', devices.length);
  console.log('DEBUG - User Devices found:', userDevices.length);
  console.log('DEBUG - Device providers:', devices.map(d => ({ 
    id: d.provider?.id, 
    name: d.provider?.name,
    email: d.provider?.email 
  })));

  const menuItems = [
    { 
      icon: '👤', 
      label: 'Personal Info',
      onPress: () => setShowEditModal(true),
    },
    { 
      icon: '📍', 
      label: 'Address',
      onPress: () => handleEditField('address', user?.address || ''),
    },
    { 
      icon: '📦', 
      label: 'My Orders',
      count: userOrders.length,
      onPress: () => navigation.navigate('Orders'),
    },
    { 
      icon: '❤️', 
      label: 'Favorites',
      count: favorites.length,
      onPress: () => handleFavorites(),
    },
    { 
      icon: '💬', 
      label: 'Messages',
      count: 5,
      onPress: () => handleMessages(),
    },
    { 
      icon: '❓', 
      label: 'FAQs',
      onPress: () => handleFAQs(),
    },
    { 
      icon: '⭐', 
      label: 'My Reviews',
      onPress: () => handleMyReviews(),
    },
    { 
      icon: '⚙️', 
      label: 'Settings',
      onPress: () => handleSettings(),
    },
  ];

  const stats = [
    { 
      label: 'My Devices', 
      value: userDevices.length > 0 ? userDevices.length.toString() : '0', 
      icon: '💻',
      onPress: () => handleMyDevices()
    },
    { 
      label: 'Active Rentals', 
      value: activeOrders.length.toString(), 
      icon: '⚡',
      onPress: () => navigation.navigate('Orders', { initialTab: 'active' })
    },
    { 
      label: 'Favorites', 
      value: favorites.length.toString(), 
      icon: '❤️',
      onPress: () => handleFavorites()
    },
    { 
      label: 'Cart Items', 
      value: cartCount.toString(), 
      icon: '🛒',
      onPress: () => navigation.navigate('Checkout')
    },
  ];

  const paymentMethods = [
    { id: 'gcash', name: 'GCash', icon: '📱', description: 'Pay via GCash mobile wallet' },
    { id: 'paymaya', name: 'PayMaya', icon: '💳', description: 'Pay via PayMaya card or wallet' },
    { id: 'cash', name: 'Cash on Pickup', icon: '💰', description: 'Pay with cash when you pickup' },
    { id: 'bank', name: 'Bank Transfer', icon: '🏦', description: 'Direct bank transfer' },
  ];

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  const handleEditField = (field, value) => {
    setEditingField(field);
    setEditValue(value);
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!editingField || !editValue.trim()) {
      Alert.alert('Error', 'Please enter a value');
      return;
    }

    setIsSaving(true);
    try {
      const updateData = { [editingField]: editValue };
      const result = await updateProfile(updateData);
      
      if (result.success) {
        Alert.alert('Success', 'Profile updated successfully');
        setShowEditModal(false);
        setEditingField(null);
        setEditValue('');
      } else {
        Alert.alert('Error', result.error || 'Failed to update profile');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleMyDevices = () => {
    if (userDevices.length > 0) {
      // Navigate to MyDevices screen
      navigation.navigate('MyDevices', { userDevices });
    } else {
      Alert.alert(
        'My Devices',
        'You haven\'t listed any devices yet.',
        [
          { 
            text: 'List a Device', 
            onPress: () => navigation.navigate('AddProduct') 
          },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    }
  };

  const handleFavorites = () => {
    if (favorites.length > 0) {
      navigation.navigate('Home', {
        screen: 'HomeMain',
        params: { showFavorites: true }
      });
    } else {
      Alert.alert(
        'Favorites',
        'You haven\'t added any favorites yet.',
        [
          { text: 'Browse Devices', onPress: () => navigation.navigate('Home') },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    }
  };

  const handleMessages = () => {
    navigation.navigate('Messages');
  };

  const handleFAQs = () => {
    navigation.navigate('FAQ');
  };

  const handleMyReviews = () => {
    Alert.alert(
      'My Reviews',
      'Feature coming soon! You\'ll be able to see all your reviews and ratings here.',
      [{ text: 'OK' }]
    );
  };

  const handleSettings = () => {
    Alert.alert(
      'Settings',
      'What would you like to do?',
      [
        { 
          text: 'Clear Cart', 
          onPress: () => {
            clearCart();
            Alert.alert('Success', 'Cart cleared successfully');
          }
        },
        { 
          text: 'Clear All Data', 
          onPress: () => handleClearAllData()
        },
        { 
          text: 'Contact Support', 
          onPress: () => navigation.navigate('Contact')
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleClearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will remove all your local data including favorites and cart items. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            clearCart();
            // Add more clear functions here if needed
            Alert.alert('Success', 'All data cleared successfully');
          },
        },
      ]
    );
  };

  const handlePaymentSelect = (paymentId) => {
    setSelectedPayment(paymentId);
    Alert.alert(
      'Payment Method Selected',
      `You selected ${paymentMethods.find(p => p.id === paymentId)?.name} as your preferred payment method.`,
      [{ text: 'OK' }]
    );
  };

  const getFieldLabel = (field) => {
    const labels = {
      name: 'Full Name',
      email: 'Email Address',
      phone: 'Phone Number',
      address: 'Address',
    };
    return labels[field] || field;
  };

  const getFieldPlaceholder = (field) => {
    const placeholders = {
      name: 'Enter your full name',
      email: 'Enter your email',
      phone: 'Enter your phone number',
      address: 'Enter your address',
    };
    return placeholders[field] || `Enter ${field}`;
  };

  const getKeyboardType = (field) => {
    if (field === 'email') return 'email-address';
    if (field === 'phone') return 'phone-pad';
    return 'default';
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity 
          style={styles.settingsButton}
          onPress={handleSettings}
        >
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Info */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || 'User Name'}</Text>
              <Text style={styles.profileEmail}>{user?.email || 'email@example.com'}</Text>
              <Text style={styles.profilePhone}>{user?.phone || '+63 912 345 6789'}</Text>
              <Text style={styles.memberSince}>Member since 2024</Text>
            </View>
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => setShowEditModal(true)}
            >
              <Text style={styles.editIcon}>✏️</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsSection}>
          {stats.map((stat, index) => (
            <TouchableOpacity
              key={index}
              style={styles.statCard}
              onPress={stat.onPress}
            >
              <View style={styles.statIcon}>
                <Text style={styles.statIconText}>{stat.icon}</Text>
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.quickAction}
            onPress={() => navigation.navigate('AddProduct')}
          >
            <Text style={styles.quickActionIcon}>➕</Text>
            <Text style={styles.quickActionText}>Add Device</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.quickAction}
            onPress={() => navigation.navigate('Orders')}
          >
            <Text style={styles.quickActionIcon}>📦</Text>
            <Text style={styles.quickActionText}>Track Orders</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Settings */}
        <View style={styles.settingsSection}>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🔔</Text>
              <Text style={styles.settingLabel}>Notifications</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: '#767577', true: colors.primary }}
            />
          </View>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🌙</Text>
              <Text style={styles.settingLabel}>Dark Mode</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#767577', true: colors.primary }}
            />
          </View>
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => setShowPaymentModal(true)}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>💳</Text>
              <View>
                <Text style={styles.settingLabel}>Payment Method</Text>
                <Text style={styles.settingSubtext}>
                  {paymentMethods.find(p => p.id === selectedPayment)?.name}
                </Text>
              </View>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
            >
              <View style={styles.menuItemLeft}>
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <Text style={styles.menuItemText}>{item.label}</Text>
              </View>
              <View style={styles.menuItemRight}>
                {item.count !== undefined && item.count > 0 && (
                  <View style={styles.menuBadge}>
                    <Text style={styles.menuBadgeText}>{item.count}</Text>
                  </View>
                )}
                <Text style={styles.chevron}>›</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowEditModal(false);
          setEditingField(null);
          setEditValue('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingField ? `Edit ${getFieldLabel(editingField)}` : 'Edit Profile'}
              </Text>
              <TouchableOpacity 
                onPress={() => {
                  setShowEditModal(false);
                  setEditingField(null);
                  setEditValue('');
                }}
              >
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            {!editingField ? (
              <>
                <TouchableOpacity
                  style={styles.editFieldButton}
                  onPress={() => handleEditField('name', user?.name || '')}
                >
                  <Text style={styles.editFieldLabel}>Full Name</Text>
                  <Text style={styles.editFieldValue}>{user?.name || 'Not set'}</Text>
                  <Text style={styles.chevron}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.editFieldButton}
                  onPress={() => handleEditField('email', user?.email || '')}
                >
                  <Text style={styles.editFieldLabel}>Email Address</Text>
                  <Text style={styles.editFieldValue}>{user?.email || 'Not set'}</Text>
                  <Text style={styles.chevron}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.editFieldButton}
                  onPress={() => handleEditField('phone', user?.phone || '')}
                >
                  <Text style={styles.editFieldLabel}>Phone Number</Text>
                  <Text style={styles.editFieldValue}>{user?.phone || 'Not set'}</Text>
                  <Text style={styles.chevron}>›</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.editFieldButton}
                  onPress={() => handleEditField('address', user?.address || '')}
                >
                  <Text style={styles.editFieldLabel}>Address</Text>
                  <Text style={styles.editFieldValue}>{user?.address || 'Not set'}</Text>
                  <Text style={styles.chevron}>›</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TextInput
                  style={styles.editInput}
                  placeholder={getFieldPlaceholder(editingField)}
                  value={editValue}
                  onChangeText={setEditValue}
                  keyboardType={getKeyboardType(editingField)}
                  autoFocus
                  placeholderTextColor={colors.gray}
                />
                
                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={styles.modalCancelButton}
                    onPress={() => {
                      setEditingField(null);
                      setEditValue('');
                    }}
                  >
                    <Text style={styles.modalCancelText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalSaveButton, isSaving && styles.disabledButton]}
                    onPress={handleSaveEdit}
                    disabled={isSaving}
                  >
                    <Text style={styles.modalSaveText}>
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Payment Methods Modal */}
      <Modal
        visible={showPaymentModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Payment Methods</Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>Select your preferred payment method:</Text>
            
            {paymentMethods.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.paymentMethod,
                  selectedPayment === method.id && styles.selectedPaymentMethod
                ]}
                onPress={() => handlePaymentSelect(method.id)}
              >
                <View style={styles.paymentLeft}>
                  <Text style={styles.paymentIcon}>{method.icon}</Text>
                  <View>
                    <Text style={styles.paymentName}>{method.name}</Text>
                    <Text style={styles.paymentDescription}>{method.description}</Text>
                  </View>
                </View>
                {selectedPayment === method.id && (
                  <Text style={styles.selectedCheck}>✓</Text>
                )}
              </TouchableOpacity>
            ))}

            <TouchableOpacity 
              style={styles.addPaymentButton}
              onPress={() => {
                setShowPaymentModal(false);
                Alert.alert('Add Payment', 'Feature coming soon!');
              }}
            >
              <Text style={styles.addPaymentIcon}>+</Text>
              <Text style={styles.addPaymentText}>Add New Payment Method</Text>
            </TouchableOpacity>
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
  settingsButton: {
    padding: 5,
  },
  settingsIcon: {
    fontSize: 24,
  },
  profileSection: {
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 25,
    marginTop: 15,
    marginHorizontal: 20,
    borderRadius: 12,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 70,
    height: 70,
    backgroundColor: colors.primary,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: 'bold',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 15,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 2,
  },
  profilePhone: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 2,
  },
  memberSince: {
    fontSize: 12,
    color: colors.gray,
    fontStyle: 'italic',
  },
  editButton: {
    padding: 10,
  },
  editIcon: {
    fontSize: 20,
  },
  statsSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  statIcon: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(31, 63, 62, 0.1)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statIconText: {
    fontSize: 20,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.gray,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 10,
  },
  quickAction: {
    flex: 1,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 5,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  quickActionIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  quickActionText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  settingsSection: {
    backgroundColor: '#FFF',
    marginTop: 20,
    marginHorizontal: 20,
    borderRadius: 12,
    paddingVertical: 5,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    fontSize: 22,
    width: 30,
  },
  settingLabel: {
    fontSize: 16,
    color: colors.dark,
    marginLeft: 10,
  },
  settingSubtext: {
    fontSize: 12,
    color: colors.gray,
    marginLeft: 10,
    marginTop: 2,
  },
  menuSection: {
    backgroundColor: '#FFF',
    marginTop: 20,
    marginHorizontal: 20,
    borderRadius: 12,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 22,
    width: 30,
  },
  menuItemText: {
    fontSize: 16,
    color: colors.dark,
    marginLeft: 5,
    fontWeight: '500',
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuBadge: {
    backgroundColor: colors.danger,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  menuBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  chevron: {
    fontSize: 20,
    color: colors.gray,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 30,
    paddingVertical: 18,
    borderRadius: 12,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  logoutIcon: {
    fontSize: 22,
    marginRight: 10,
  },
  logoutText: {
    fontSize: 16,
    color: colors.danger,
    fontWeight: '600',
  },
  bottomSpacing: {
    height: 30,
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
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.dark,
  },
  modalSubtitle: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 20,
  },
  closeIcon: {
    fontSize: 24,
    color: colors.dark,
  },
  editFieldButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  editFieldLabel: {
    fontSize: 16,
    color: colors.gray,
    flex: 1,
  },
  editFieldValue: {
    fontSize: 16,
    color: colors.dark,
    fontWeight: '500',
    marginRight: 10,
    flex: 2,
    textAlign: 'right',
  },
  editInput: {
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    color: colors.dark,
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
  modalSaveButton: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#A6C5C5',
  },
  modalSaveText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 12,
    marginBottom: 10,
  },
  selectedPaymentMethod: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(31, 63, 62, 0.1)',
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  paymentName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark,
    marginBottom: 2,
  },
  paymentDescription: {
    fontSize: 12,
    color: colors.gray,
  },
  selectedCheck: {
    fontSize: 20,
    color: colors.primary,
    fontWeight: 'bold',
  },
  addPaymentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    marginTop: 10,
  },
  addPaymentIcon: {
    fontSize: 20,
    color: colors.primary,
    marginRight: 8,
  },
  addPaymentText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
});

export default ProfileScreen;