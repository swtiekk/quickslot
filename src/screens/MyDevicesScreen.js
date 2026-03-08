// screens/MyDevicesScreen.js
import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  FlatList,
  Alert,
  Modal,
  TextInput,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDevices } from '../context/DeviceContext';
import { useAuth } from '../context/AuthContext';
import { colors } from '../utils/constants';

const MyDevicesScreen = ({ route }) => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { devices, updateDevice, deleteDevice } = useDevices();
  
  // Filter devices for current user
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
  
  const [editingDevice, setEditingDevice] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
  });

  const handleEditDevice = (device) => {
    setEditingDevice(device);
    setEditForm({
      name: device.name || '',
      price: device.price ? device.price.toString() : '',
      description: device.description || '',
      category: device.category || '',
    });
    setEditModalVisible(true);
  };

  const handleDeleteDevice = (device) => {
    setEditingDevice(device);
    setDeleteModalVisible(true);
  };

  const confirmDeleteDevice = () => {
    if (editingDevice && deleteDevice) {
      deleteDevice(editingDevice.id);
      Alert.alert('Success', 'Device deleted successfully');
      setDeleteModalVisible(false);
      setEditingDevice(null);
    }
  };

  const handleSaveEdit = () => {
    if (!editForm.name.trim()) {
      Alert.alert('Error', 'Please enter device name');
      return;
    }
    
    if (!editForm.price.trim() || isNaN(parseFloat(editForm.price))) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }
    
    if (!editForm.category.trim()) {
      Alert.alert('Error', 'Please enter device category');
      return;
    }
    
    if (editingDevice && updateDevice) {
      const updatedDevice = {
        ...editingDevice,
        name: editForm.name,
        price: parseFloat(editForm.price),
        description: editForm.description,
        category: editForm.category,
      };
      updateDevice(updatedDevice);
      Alert.alert('Success', 'Device updated successfully');
      setEditModalVisible(false);
      setEditingDevice(null);
    }
  };

  const renderDeviceItem = ({ item }) => (
    <View style={styles.deviceCard}>
      <View style={styles.deviceInfo}>
        <Text style={styles.deviceName}>{item.name}</Text>
        <Text style={styles.deviceCategory}>{item.category}</Text>
        <Text style={styles.devicePrice}>₱{item.price}/day</Text>
        <Text style={styles.deviceDescription} numberOfLines={2}>
          {item.description || 'No description provided'}
        </Text>
        <Text style={styles.deviceStatus}>
          Status: {item.availability ? 'Available' : 'Not Available'}
        </Text>
        {item.rating && (
          <Text style={styles.deviceRating}>Rating: {item.rating} ⭐</Text>
        )}
      </View>
      <View style={styles.deviceActions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]}
          onPress={() => handleEditDevice(item)}
        >
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteDevice(item)}
        >
          <Text style={styles.actionButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

      {/* REMOVED THE CUSTOM HEADER SECTION - Using native header instead */}
      
      <ScrollView style={styles.content}>
        {userDevices.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>💻</Text>
            <Text style={styles.emptyStateTitle}>No Devices Yet</Text>
            <Text style={styles.emptyStateText}>
              You haven't listed any devices for rent yet.
            </Text>
            <TouchableOpacity 
              style={styles.addDeviceButton}
              onPress={() => navigation.navigate('AddProduct')}
            >
              <Text style={styles.addDeviceButtonText}>List Your First Device</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.topSection}>
              <Text style={styles.sectionTitle}>
                Your Listed Devices ({userDevices.length})
              </Text>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => navigation.navigate('AddProduct')}
              >
                <Text style={styles.addButtonText}>+ Add Device</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={userDevices}
              renderItem={renderDeviceItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          </>
        )}
      </ScrollView>

      {/* Edit Device Modal */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Device</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Device Name *"
              value={editForm.name}
              onChangeText={(text) => setEditForm({...editForm, name: text})}
              placeholderTextColor={colors.gray}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Price per day (₱) *"
              value={editForm.price}
              onChangeText={(text) => setEditForm({...editForm, price: text})}
              keyboardType="numeric"
              placeholderTextColor={colors.gray}
            />
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Description"
              value={editForm.description}
              onChangeText={(text) => setEditForm({...editForm, description: text})}
              multiline
              numberOfLines={4}
              placeholderTextColor={colors.gray}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Category (e.g., Laptop, Camera) *"
              value={editForm.category}
              onChangeText={(text) => setEditForm({...editForm, category: text})}
              placeholderTextColor={colors.gray}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalSaveButton}
                onPress={handleSaveEdit}
              >
                <Text style={styles.modalSaveText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={deleteModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.deleteModalContent}>
            <Text style={styles.deleteModalTitle}>Delete Device</Text>
            <Text style={styles.deleteModalText}>
              Are you sure you want to delete "{editingDevice?.name}"? This action cannot be undone.
            </Text>
            <View style={styles.deleteModalButtons}>
              <TouchableOpacity 
                style={styles.deleteCancelButton}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.deleteCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.deleteConfirmButton}
                onPress={confirmDeleteDevice}
              >
                <Text style={styles.deleteConfirmText}>Delete</Text>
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  topSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.dark,
    flex: 1,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 10,
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 10,
  },
  emptyStateText: {
    fontSize: 16,
    color: colors.gray,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  addDeviceButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 12,
  },
  addDeviceButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  deviceCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  deviceInfo: {
    marginBottom: 15,
  },
  deviceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 5,
  },
  deviceCategory: {
    fontSize: 14,
    color: colors.primary,
    backgroundColor: 'rgba(31, 63, 62, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  devicePrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
  },
  deviceDescription: {
    fontSize: 14,
    color: colors.gray,
    lineHeight: 20,
    marginBottom: 8,
  },
  deviceStatus: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 4,
  },
  deviceRating: {
    fontSize: 12,
    color: colors.gray,
  },
  deviceActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: 'rgba(31, 63, 62, 0.1)',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  deleteButton: {
    backgroundColor: 'rgba(220, 38, 38, 0.1)',
    borderWidth: 1,
    borderColor: colors.danger,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  separator: {
    height: 12,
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
  closeIcon: {
    fontSize: 24,
    color: colors.dark,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
    color: colors.dark,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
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
  modalSaveText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteModalContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 15,
  },
  deleteModalText: {
    fontSize: 16,
    color: colors.gray,
    textAlign: 'center',
    marginBottom: 25,
    lineHeight: 22,
  },
  deleteModalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  deleteCancelButton: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray,
    alignItems: 'center',
  },
  deleteCancelText: {
    color: colors.gray,
    fontSize: 16,
    fontWeight: '600',
  },
  deleteConfirmButton: {
    flex: 1,
    backgroundColor: colors.danger,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  deleteConfirmText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MyDevicesScreen;