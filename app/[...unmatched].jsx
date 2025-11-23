import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTheme } from "../context/theme-context";
import { images } from "../constants/images";
import { Dimensions } from "react-native";

const screenWidth = Dimensions.get("window").width;

// 404 page for when a route is not found
const NotFound = () => {
  const router = useRouter();
  const { isDark } = useTheme();

  return (
    <SafeAreaView
      className={`flex-1 ${isDark ? "bg-background-dark" : "bg-gray-100"}`}
    >
      <View className="flex-1 items-center justify-center p-5">
        <Image
          source={images.logo}
          style={{
            width: screenWidth * 0.4,
            height: screenWidth * 0.4 * 0.5,
            tintColor: isDark ? "#FFFFFF" : undefined,
          }}
          className="mb-8"
        />

        <Text
          className={`text-4xl font-bold mb-2 ${
            isDark ? "text-primary-dark" : "text-primary"
          }`}
        >
          404
        </Text>

        <Text
          className={`text-xl mb-6 text-center ${
            isDark ? "text-primary-dark" : "text-gray-700"
          }`}
        >
          Oops! Page not found
        </Text>

        <Text
          className={`text-base mb-8 text-center ${
            isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
          }`}
        >
          The page you're looking for doesn't exist or has been moved
        </Text>

        <TouchableOpacity
          onPress={() => router.replace("/home")}
          className={`px-6 py-3 rounded-lg ${
            isDark ? "bg-primary-dark" : "bg-primary"
          }`}
        >
          <Text className="text-white font-medium">Return Home</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default NotFound;
