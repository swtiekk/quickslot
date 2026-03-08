import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  StatusBar,
  RefreshControl,
  Image,
} from 'react-native';
import DeviceCard from '../components/DeviceCard';
import UserCard from '../components/UserCard';
import CategoryButton from '../components/CategoryButton';
import { useCart } from '../context/CartContext';
import { useDevices } from '../context/DeviceContext';
import { useAuth } from '../context/AuthContext';
import { categories } from '../utils/constants';
import { colors } from '../utils/constants';

const HomeScreen = ({ navigation }) => {
  const [activeCategory, setActiveCategory] = useState('1');
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredDevices, setFilteredDevices] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  
  const { cartCount } = useCart();
  const { 
    devices, 
    getTopRatedDevices, 
    getDevicesByCategory,
    isLoading,
    searchDevices,
    favorites,
    toggleFavorite,
    isFavorite,
  } = useDevices();
  
  const { user } = useAuth();

  const topRatedDevices = getTopRatedDevices();
  const categoryDevices = getDevicesByCategory(
    categories.find(cat => cat.id === activeCategory)?.name || 'Laptop'
  );

  // Extract unique users from devices
  const users = Array.from(
    new Map(devices.map(device => [device.provider.id, device.provider])).values()
  );

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
    if (text.trim()) {
      const results = searchDevices(text);
      setFilteredDevices(results.slice(0, 3)); // Show top 3 results
      
      // Filter users by search
      const filtered = users.filter(user => 
        user.name.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredDevices([]);
      setFilteredUsers([]);
    }
  };

  const handleCategoryPress = (categoryId) => {
    setActiveCategory(categoryId);
  };

  const handleDevicePress = (deviceId) => {
    navigation.navigate('DeviceDetail', { deviceId });
  };

  const handleUserPress = (userId) => {
    // Navigate to user profile or filtered devices
    const userDevices = devices.filter(device => device.provider.id === userId);
    // You can navigate to a filtered view or user profile
    navigation.navigate('Search', { 
      screen: 'SearchMain',
      params: { initialQuery: users.find(u => u.id === userId)?.name }
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      {/* Header with Logo Only */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <Image 
            source={require('../../assets/images/icons/logo.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={styles.cartButton}
            onPress={() => navigation.navigate('Checkout')}
          >
            <Text style={styles.cartIcon}>🛒</Text>
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartCount}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          
          {/* ADD PRODUCT BUTTON */}
          <TouchableOpacity 
            style={styles.addProductButton}
            onPress={() => navigation.navigate('AddProduct')}
          >
            <Text style={styles.addProductIcon}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search devices or users..."
            placeholderTextColor={colors.gray}
            value={searchQuery}
            onChangeText={handleSearch}
            onSubmitEditing={() => {
              if (searchQuery.trim()) {
                navigation.navigate('Search', { initialQuery: searchQuery });
              }
            }}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Search Results */}
        {searchQuery.trim() && (
          <View style={styles.searchResults}>
            {filteredDevices.length > 0 && (
              <>
                <Text style={styles.searchResultsTitle}>Devices</Text>
                {filteredDevices.map((device) => (
                  <TouchableOpacity
                    key={device.id}
                    style={styles.searchResultItem}
                    onPress={() => handleDevicePress(device.id)}
                  >
                    <Text style={styles.deviceIcon}>💻</Text>
                    <Text style={styles.searchResultText}>{device.name}</Text>
                  </TouchableOpacity>
                ))}
              </>
            )}
            
            {filteredUsers.length > 0 && (
              <>
                <Text style={styles.searchResultsTitle}>Users</Text>
                {filteredUsers.map((user) => (
                  <TouchableOpacity
                    key={user.id}
                    style={styles.searchResultItem}
                    onPress={() => handleUserPress(user.id)}
                  >
                    <Text style={styles.userIcon}>👤</Text>
                    <Text style={styles.searchResultText}>{user.name}</Text>
                  </TouchableOpacity>
                ))}
              </>
            )}
            
            {filteredDevices.length === 0 && filteredUsers.length === 0 && (
              <Text style={styles.noResults}>No results found</Text>
            )}
          </View>
        )}

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>All Categories</Text>
            <TouchableOpacity onPress={() => alert('View all categories')}>
              <Text style={styles.seeAll}>See All ›</Text>
            </TouchableOpacity>
          </View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesScroll}
          >
            {categories.map((category) => (
              <CategoryButton
                key={category.id}
                icon={category.icon}
                label={category.name}
                active={activeCategory === category.id}
                onPress={() => handleCategoryPress(category.id)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Top Rated Devices */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Rated Devices</Text>
            <TouchableOpacity onPress={() => alert('View all top rated')}>
              <Text style={styles.seeAll}>See All ›</Text>
            </TouchableOpacity>
          </View>
          {isLoading ? (
            <Text style={styles.loadingText}>Loading devices...</Text>
          ) : topRatedDevices.length > 0 ? (
            topRatedDevices.map((device) => (
              <DeviceCard
                key={device.id}
                device={device}
                isFavorite={isFavorite(device.id)}
                onToggleFavorite={() => toggleFavorite(device.id)}
                onPress={() => handleDevicePress(device.id)}
              />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No devices available</Text>
              <TouchableOpacity 
                style={styles.addFirstDeviceButton}
                onPress={() => navigation.navigate('AddProduct')}
              >
                <Text style={styles.addFirstDeviceText}>Add Your First Device</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Popular in Category */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Popular in {categories.find(cat => cat.id === activeCategory)?.name || 'Laptop'}
            </Text>
            <TouchableOpacity onPress={() => alert('View all in category')}>
              <Text style={styles.seeAll}>See All ›</Text>
            </TouchableOpacity>
          </View>
          {isLoading ? (
            <Text style={styles.loadingText}>Loading...</Text>
          ) : categoryDevices.length > 0 ? (
            categoryDevices.slice(0, 3).map((device) => (
              <DeviceCard
                key={device.id}
                device={device}
                isFavorite={isFavorite(device.id)}
                onToggleFavorite={() => toggleFavorite(device.id)}
                onPress={() => handleDevicePress(device.id)}
              />
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No devices in this category</Text>
              <TouchableOpacity 
                style={styles.addDeviceButton}
                onPress={() => navigation.navigate('AddProduct')}
              >
                <Text style={styles.addDeviceText}>Add {categories.find(cat => cat.id === activeCategory)?.name} Device</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Top Providers */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Providers</Text>
            <TouchableOpacity onPress={() => alert('View all providers')}>
              <Text style={styles.seeAll}>See All ›</Text>
            </TouchableOpacity>
          </View>
          {users.slice(0, 2).map((user) => (
            <UserCard
              key={user.id}
              user={user}
              deviceCount={devices.filter(d => d.provider.id === user.id).length}
              onPress={() => handleUserPress(user.id)}
            />
          ))}
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Floating Add Button */}
      <TouchableOpacity 
        style={styles.floatingButton}
        onPress={() => navigation.navigate('AddProduct')}
      >
        <Text style={styles.floatingButtonText}>+</Text>
      </TouchableOpacity>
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
  },
  logoContainer: {
    justifyContent: 'center',
  },
  logo: {
    width: 120,
    height: 40,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartButton: {
    position: 'relative',
    padding: 5,
    marginRight: 10,
  },
  cartIcon: {
    fontSize: 24,
  },
  cartBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: colors.secondary, // Changed to blue
    borderRadius: 8,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartCount: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  addProductButton: {
    backgroundColor: colors.primary, // Changed to teal
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addProductIcon: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: -4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginTop: 15,
    marginBottom: 20,
    paddingHorizontal: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 10,
    color: colors.gray,
  },
  searchInput: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: colors.dark, // Changed to teal
  },
  clearIcon: {
    fontSize: 20,
    color: colors.gray,
  },
  searchResults: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  searchResultsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray,
    marginBottom: 10,
    marginTop: 5,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  deviceIcon: {
    fontSize: 20,
  },
  userIcon: {
    fontSize: 20,
  },
  searchResultText: {
    marginLeft: 10,
    fontSize: 14,
    color: colors.dark, // Changed to teal
    flex: 1,
  },
  noResults: {
    textAlign: 'center',
    color: colors.gray,
    paddingVertical: 20,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.dark, // Changed to teal
  },
  seeAll: {
    fontSize: 14,
    color: colors.secondary, // Changed to blue
    fontWeight: '600',
  },
  categoriesScroll: {
    flexDirection: 'row',
    paddingVertical: 5,
  },
  loadingText: {
    textAlign: 'center',
    color: colors.gray,
    paddingVertical: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.gray,
    marginBottom: 15,
    fontStyle: 'italic',
  },
  addFirstDeviceButton: {
    backgroundColor: colors.primary, // Changed to teal
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addFirstDeviceText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  addDeviceButton: {
    backgroundColor: colors.secondary, // Changed to blue
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addDeviceText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  bottomSpacing: {
    height: 100,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: colors.primary, // Changed to teal
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButtonText: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: -4,
  },
});

export default HomeScreen;