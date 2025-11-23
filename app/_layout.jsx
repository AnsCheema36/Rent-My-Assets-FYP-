import React from "react";
import { Stack } from "expo-router";
import "../global.css";
import { ThemeProvider, useTheme } from "../context/theme-context";
import { UserProvider } from "../context/user-context";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SafeAreaView } from "react-native-safe-area-context";
import { NavigationContext } from "@react-navigation/native";

const RootLayout = () => {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <UserProvider>
          <RootLayoutContent />
        </UserProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
};

const RootLayoutContent = () => {
  const { isDark } = useTheme();
  return (

    <SafeAreaView className={`flex-1 ${ isDark ? "bg-dark-background border-t-dark-border": "bg-light-background border-t-light-border" }`}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="category" options={{ headerShown: false }} />
        <Stack.Screen name="item-details" options={{ headerShown: false }} />
        <Stack.Screen name="chat-details" options={{ headerShown: false }} />
        <Stack.Screen name="all-items" options={{ headerShown: false }} />
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="help" options={{ headerShown: false }} />
        <Stack.Screen name="terms" options={{ headerShown: false }} />
        <Stack.Screen name="edit-profile" options={{ headerShown: false }} />
        <Stack.Screen name="[...unmatched]" options={{ headerShown: false }} />
        <Stack.Screen name="wishlist" options={{ headerShown: false }} />
      </Stack>
    </SafeAreaView>
    
  );
};

export default RootLayout;
