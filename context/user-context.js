import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const UserContext = createContext({
  user: null,
  token: null,
  setUser: () => {},
  setToken: () => {},
});

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const storedUser = await AsyncStorage.getItem('user');
        const storedToken = await AsyncStorage.getItem('authToken');
        
        if (storedUser) setUser(JSON.parse(storedUser));
        if (storedToken) setToken(storedToken);
      } catch (error) {
        console.error('Error loading user data:', error);
      }
    };
    
    loadUserData();
  }, []);

  const updateUser = async (userData) => {
    try {
      setUser(userData);
      if (userData) {
        await AsyncStorage.setItem('user', JSON.stringify(userData));
      } else {
        await AsyncStorage.removeItem('user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const updateToken = async (newToken) => {
    try {
      setToken(newToken);
      if (newToken) {
        await AsyncStorage.setItem('authToken', newToken);
      } else {
        await AsyncStorage.removeItem('authToken');
      }
    } catch (error) {
      console.error('Error updating token:', error);
    }
  };

  const login = async (userData, authToken) => {
    try {
      await updateUser(userData);
      await updateToken(authToken);
    } catch (error) {
      console.error('Error during login:', error);
    }
  };

  const logout = async () => {
    try {

      setUser(null);
      setToken(null);
      await AsyncStorage.removeItem('user');
      await AsyncStorage.removeItem('authToken');
      
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const value = { user, token, updateUser, updateToken, login, logout};

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};