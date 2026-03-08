import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import DeviceCard from '../components/DeviceCard';
import UserCard from '../components/UserCard';
import CategoryButton from '../components/CategoryButton';
import { useDevices } from '../context/DeviceContext';
import { useAuth } from '../context/AuthContext';
import { categories } from '../utils/constants';
import { colors } from '../utils/constants';

const SearchScreen = ({ navigation, route }) => {
  const initialQuery = route.params?.initialQuery || '';
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState('all');
  const [recentSearches, setRecentSearches] = useState([]);
  const [searchResults, setSearchResults] = useState({
    devices: [],
    users: [],
  });
  
  const { devices, searchDevices, isLoading } = useDevices();
  const { user } = useAuth();

  // Extract unique users from devices
  const allUsers = Array.from(
    new Map(devices.map(device => [device.provider.id, device.provider])).values()
  );

  useEffect(() => {
    loadRecentSearches();
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    } else {
      setSearchResults({ devices: [], users: [] });
    }
  }, [searchQuery]);

  const loadRecentSearches = async () => {
    // In a real app, load from AsyncStorage
    const recent = ['Laptop', 'Camera', 'Calculator', 'Acer', 'Lenovo'];
    setRecentSearches(recent);
  };

  const performSearch = (query) => {
    const lowerQuery = query.toLowerCase();
    
    // Search devices
    const deviceResults = devices.filter(device =>
      device.name.toLowerCase().includes(lowerQuery) ||
      device.category.toLowerCase().includes(lowerQuery) ||
      device.description.toLowerCase().includes(lowerQuery) ||
      device.provider.name.toLowerCase().includes(lowerQuery)
    );
    
    // Search users
    const userResults = allUsers.filter(user =>
      user.name.toLowerCase().includes(lowerQuery) ||
      user.bio.toLowerCase().includes(lowerQuery)
    );
    
    setSearchResults({
      devices: deviceResults,
      users: userResults,
    });
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleRecentSearch = (search) => {
    setSearchQuery(search);
  };

  const handleCategoryPress = (categoryId) => {
    setActiveCategory(categoryId);
    if (categoryId === 'all') {
      setSearchResults({
        devices: devices,
        users: allUsers,
      });
    } else {
      const categoryName = categories.find(cat => cat.id === categoryId)?.name;
      const filteredDevices = devices.filter(device => device.category === categoryName);
      const filteredUsers = allUsers.filter(user => 
        devices.some(device => 
          device.provider.id === user.id && device.category === categoryName
        )
      );
      setSearchResults({
        devices: filteredDevices,
        users: filteredUsers,
      });
    }
  };

  const handleDevicePress = (deviceId) => {
    navigation.navigate('Home', { 
      screen: 'DeviceDetail',
      params: { deviceId }
    });
  };

  const handleUserPress = (userId) => {
    const userDevices = devices.filter(device => device.provider.id === userId);
    // Navigate to user's devices or profile
    navigation.navigate('Home', {
      screen: 'HomeMain',
      params: { 
        userFilter: userId,
        title: allUsers.find(u => u.id === userId)?.name 
      }
    });
  };

  const addToRecentSearches = (search) => {
    if (!recentSearches.includes(search)) {
      const newRecent = [search, ...recentSearches.slice(0, 4)];
      setRecentSearches(newRecent);
      // Save to AsyncStorage in real app
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      {/* Header - REMOVED CUSTOM HEADER */}
      {/* The header will be handled by navigation */}
      
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search devices, users, categories..."
          placeholderTextColor={colors.gray}
          value={searchQuery}
          onChangeText={handleSearch}
          autoFocus={!initialQuery}
          onSubmitEditing={() => {
            if (searchQuery.trim()) {
              addToRecentSearches(searchQuery);
            }
          }}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={handleClearSearch}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Recent Searches */}
          {!searchQuery.trim() && recentSearches.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recent Searches</Text>
              <View style={styles.recentContainer}>
                {recentSearches.map((search, index) => (
                  <TouchableOpacity 
                    key={index}
                    style={styles.recentChip}
                    onPress={() => handleRecentSearch(search)}
                  >
                    <Text style={styles.recentText}>{search}</Text>
                    <Text style={styles.closeIcon}>✕</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Categories */}
          {!searchQuery.trim() && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Browse Categories</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.categoriesScroll}
              >
                <TouchableOpacity 
                  style={[styles.categoryButton, activeCategory === 'all' && styles.activeCategory]}
                  onPress={() => handleCategoryPress('all')}
                >
                  <Text style={[styles.categoryButtonText, activeCategory === 'all' && styles.activeCategoryText]}>
                    All
                  </Text>
                </TouchableOpacity>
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
          )}

          {/* Search Results */}
          {searchQuery.trim() && (
            <>
              {/* Devices Results */}
              {searchResults.devices.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>
                    Devices ({searchResults.devices.length})
                  </Text>
                  {searchResults.devices.map((device) => (
                    <DeviceCard
                      key={device.id}
                      device={device}
                      onPress={() => handleDevicePress(device.id)}
                      compact
                    />
                  ))}
                </View>
              )}

              {/* Users Results */}
              {searchResults.users.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>
                    Users ({searchResults.users.length})
                  </Text>
                  {searchResults.users.map((user) => (
                    <UserCard
                      key={user.id}
                      user={user}
                      deviceCount={devices.filter(d => d.provider.id === user.id).length}
                      onPress={() => handleUserPress(user.id)}
                    />
                  ))}
                </View>
              )}

              {/* No Results */}
              {searchResults.devices.length === 0 && searchResults.users.length === 0 && (
                <View style={styles.emptyContainer}>
                  <Text style={styles.searchEmptyIcon}>🔍</Text>
                  <Text style={styles.emptyText}>No results found for "{searchQuery}"</Text>
                  <Text style={styles.emptySubtext}>Try different keywords or browse categories</Text>
                </View>
              )}
            </>
          )}

          {/* Suggested when no search */}
          {!searchQuery.trim() && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Popular Searches</Text>
              <View style={styles.suggestedContainer}>
                {['Gaming Laptop', 'DSLR Camera', 'Graphing Calculator', 'iPad Pro', 'MacBook Air'].map((item, index) => (
                  <TouchableOpacity 
                    key={index}
                    style={styles.suggestedChip}
                    onPress={() => handleRecentSearch(item)}
                  >
                    <Text style={styles.trendingIcon}>📈</Text>
                    <Text style={styles.suggestedText}>{item}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View style={styles.bottomSpacing} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginTop: 20, // Added margin top since header is removed
    marginBottom: 20,
    paddingHorizontal: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.lightGray,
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
    color: colors.dark,
  },
  clearIcon: {
    fontSize: 20,
    color: colors.gray,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 15,
  },
  recentContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  recentText: {
    fontSize: 14,
    color: colors.dark,
    marginRight: 6,
  },
  closeIcon: {
    fontSize: 14,
    color: colors.gray,
  },
  categoriesScroll: {
    flexDirection: 'row',
    paddingVertical: 5,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.lightGray,
    marginRight: 10,
  },
  activeCategory: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryButtonText: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: '500',
  },
  activeCategoryText: {
    color: '#FFF',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  searchEmptyIcon: {
    fontSize: 60,
    color: '#D1D5DB',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.dark,
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.gray,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  suggestedContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  suggestedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginRight: 10,
    marginBottom: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  trendingIcon: {
    fontSize: 16,
    color: colors.primary,
    marginRight: 6,
  },
  suggestedText: {
    fontSize: 14,
    color: colors.dark,
  },
  bottomSpacing: {
    height: 30,
  },
});

export default SearchScreen;