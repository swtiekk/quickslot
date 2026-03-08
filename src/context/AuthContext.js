import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]); // Store all registered users
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load current logged in user
      const userData = await AsyncStorage.getItem('currentUser');
      if (userData) {
        setUser(JSON.parse(userData));
      }

      // Load all registered users
      const allUsersData = await AsyncStorage.getItem('registeredUsers');
      if (allUsersData) {
        setUsers(JSON.parse(allUsersData));
      } else {
        // Initialize with an empty array if no users exist
        await AsyncStorage.setItem('registeredUsers', JSON.stringify([]));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      // Load all registered users
      const allUsersData = await AsyncStorage.getItem('registeredUsers');
      const allUsers = allUsersData ? JSON.parse(allUsersData) : [];
      
      // Find user with matching email
      const foundUser = allUsers.find(user => 
        user.email.toLowerCase() === email.toLowerCase() && 
        user.password === password // In real app, compare hashed passwords
      );
      
      if (foundUser) {
        // Remove password from user object before storing
        const { password, ...userWithoutPassword } = foundUser;
        const userToStore = {
          ...userWithoutPassword,
          token: 'mock-jwt-token',
        };
        
        await AsyncStorage.setItem('currentUser', JSON.stringify(userToStore));
        setUser(userToStore);
        return { success: true, user: userToStore };
      } else {
        return { 
          success: false, 
          error: 'Invalid email or password. Please register first.' 
        };
      }
    } catch (error) {
      return { success: false, error: 'Login failed. Please try again.' };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    setIsLoading(true);
    try {
      // Load all registered users
      const allUsersData = await AsyncStorage.getItem('registeredUsers');
      const allUsers = allUsersData ? JSON.parse(allUsersData) : [];
      
      // Check if email already exists
      const emailExists = allUsers.some(user => 
        user.email.toLowerCase() === userData.email.toLowerCase()
      );
      
      if (emailExists) {
        return { 
          success: false, 
          error: 'Email already registered. Please use a different email or login.' 
        };
      }
      
      const newUser = {
        id: Date.now().toString(),
        ...userData,
        createdAt: new Date().toISOString(),
      };
      
      // Add to users array
      const updatedUsers = [...allUsers, newUser];
      await AsyncStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
      setUsers(updatedUsers);
      
      // Auto-login after registration (remove password before storing)
      const { password, ...userWithoutPassword } = newUser;
      const userToStore = {
        ...userWithoutPassword,
        token: 'mock-jwt-token',
      };
      
      await AsyncStorage.setItem('currentUser', JSON.stringify(userToStore));
      setUser(userToStore);
      
      return { success: true, user: userToStore };
    } catch (error) {
      return { success: false, error: 'Registration failed. Please try again.' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('currentUser');
      await AsyncStorage.removeItem('cart');
      setUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      // Update current user
      const updatedUser = { ...user, ...profileData };
      await AsyncStorage.setItem('currentUser', JSON.stringify(updatedUser));
      setUser(updatedUser);
      
      // Also update in registered users list
      const allUsersData = await AsyncStorage.getItem('registeredUsers');
      if (allUsersData) {
        const allUsers = JSON.parse(allUsersData);
        const updatedUsers = allUsers.map(u => 
          u.id === updatedUser.id ? { ...u, ...profileData } : u
        );
        await AsyncStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
        setUsers(updatedUsers);
      }
      
      return { success: true, user: updatedUser };
    } catch (error) {
      return { success: false, error: 'Update failed' };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      users,
      isLoading,
      login,
      register,
      logout,
      updateProfile,
      isAuthenticated: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
};