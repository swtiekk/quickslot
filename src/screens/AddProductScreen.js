import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDevices } from '../context/DeviceContext';
import { useAuth } from '../context/AuthContext'; // Added this import
import { colors } from '../utils/constants';

const AddProductScreen = () => {
  const navigation = useNavigation();
  const { addDevice } = useDevices();
  const { user } = useAuth(); // Get current user
  
  const [formData, setFormData] = useState({
    name: '',
    specs: '',
    price: '',
    category: 'Laptop',
    description: '',
    location: '',
    deposit: '',
    features: '',
  });

  const categories = ['Laptop', 'Camera', 'Calculator', 'Tablet', 'Phone', 'Printer', 'Speaker'];

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.name || !formData.price || !formData.category) {
      Alert.alert('Error', 'Please fill in required fields: Name, Price, Category');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'You must be logged in to list a device');
      return;
    }

    try {
      const newDevice = {
        name: formData.name,
        specs: formData.specs,
        price: parseInt(formData.price) || 0,
        category: formData.category,
        rating: 4.5,
        provider: {
          id: user.id, // Use current user's id
          name: user.name || 'Your Name', // Use current user's name
          email: user.email, // Add email for better matching
          rating: 4.5,
          bio: user.bio || 'Device owner',
        },
        images: [],
        availability: true,
        location: formData.location || 'Your Location',
        deposit: parseInt(formData.deposit) || 0,
        description: formData.description || 'No description provided',
        features: formData.features ? formData.features.split(',').map(f => f.trim()) : [],
      };

      await addDevice(newDevice);
      
      Alert.alert(
        'Success!',
        'Your device has been listed for rental',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Error adding device:', error);
      Alert.alert('Error', 'Failed to add device. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header - REMOVED THE CUSTOM HEADER */}
        {/* The header will be handled by navigation */}
        
        {/* Form */}
        <View style={styles.form}>
          {/* Device Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Device Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Acer Aspire Go 15"
              value={formData.name}
              onChangeText={(text) => handleChange('name', text)}
              placeholderTextColor={colors.gray}
            />
          </View>

          {/* Specifications */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Specifications</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              placeholder="e.g., 8GB RAM | 256GB SSD | Intel i5"
              value={formData.specs}
              onChangeText={(text) => handleChange('specs', text)}
              placeholderTextColor={colors.gray}
              multiline
            />
          </View>

          {/* Price & Category Row */}
          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
              <Text style={styles.label}>Price per Hour (₱) *</Text>
              <TextInput
                style={styles.input}
                placeholder="50"
                value={formData.price}
                onChangeText={(text) => handleChange('price', text)}
                placeholderTextColor={colors.gray}
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Category *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.categoryChip,
                      formData.category === category && styles.selectedCategoryChip,
                    ]}
                    onPress={() => handleChange('category', category)}
                  >
                    <Text style={[
                      styles.categoryText,
                      formData.category === category && styles.selectedCategoryText,
                    ]}>
                      {category}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          {/* Deposit */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Security Deposit (₱)</Text>
            <TextInput
              style={styles.input}
              placeholder="500"
              value={formData.deposit}
              onChangeText={(text) => handleChange('deposit', text)}
              placeholderTextColor={colors.gray}
              keyboardType="numeric"
            />
          </View>

          {/* Location */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Pickup Location</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., LRC Building, E-Library"
              value={formData.location}
              onChangeText={(text) => handleChange('location', text)}
              placeholderTextColor={colors.gray}
            />
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              placeholder="Describe your device (condition, accessories, etc.)"
              value={formData.description}
              onChangeText={(text) => handleChange('description', text)}
              placeholderTextColor={colors.gray}
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Features */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Features (comma separated)</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              placeholder="Wi-Fi 6, Backlit Keyboard, Fingerprint Reader"
              value={formData.features}
              onChangeText={(text) => handleChange('features', text)}
              placeholderTextColor={colors.gray}
              multiline
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitButtonText}>List Device for Rent</Text>
          </TouchableOpacity>

          <Text style={styles.infoText}>
            * Required fields. Your device will be available for rent immediately.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light,
  },
  form: {
    padding: 20,
    paddingTop: 20, // Added padding to top since header is removed
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.dark,
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
  categoryScroll: {
    flexDirection: 'row',
  },
  categoryChip: {
    backgroundColor: '#FFF',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.lightGray,
    marginRight: 8,
  },
  selectedCategoryChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    fontSize: 14,
    color: colors.gray,
  },
  selectedCategoryText: {
    color: '#FFF',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  infoText: {
    fontSize: 12,
    color: colors.gray,
    textAlign: 'center',
    marginTop: 10,
  },
});

export default AddProductScreen;