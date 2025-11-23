import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/theme-context";
import { useRouter } from "expo-router";
import { fetchCategory } from "../util/api";
import { AlertCircle } from "lucide-react-native";

const Category = () => {
  const [categories, setCategories] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const { isDark } = useTheme();
  const router = useRouter();

  const fetchAllCategories = async () => {
    try {
      setError(null);
      const categories = await fetchCategory();
      setCategories(categories);
    } catch (error) {
      setError("Failed to load categories. Please try again.");
      console.error("Error fetching categories:", error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllCategories();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAllCategories();
  }, []);

  const renderContent = () => {
    if (isLoading) {
      return (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator
            size="large"
            color={isDark ? "#ffffff" : "#0F172A"}
          />

          <Text
            className={`mt-4 ${
              isDark ? "text-text-primary-dark" : "text-primary"
            }`}
          >
            Loading categories...
          </Text>
        </View>
      );
    }

    if (error) {
      return (
        <View className="flex-1 justify-center items-center px-4">
          <AlertCircle size={48} color={isDark ? "#EF4444" : "#DC2626"} />

          <Text
            className={`text-lg mt-4 text-center ${
              isDark ? "text-red-400" : "text-red-600"
            }`}
          >
            {error}
          </Text>

          <TouchableOpacity
            className={`mt-4 px-6 py-3 rounded-lg ${
              isDark ? "bg-primary-dark" : "bg-primary"
            }`}
            onPress={fetchAllCategories}
          >
            <Text className="text-white font-semibold">Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (categories.length === 0) {
      return (
        <View className="flex-1 justify-center items-center px-4">
          <Text
            className={`text-lg text-center ${
              isDark ? "text-primary-dark" : "text-primary"
            }`}
          >
            No categories found
          </Text>
        </View>
      );
    }

    return (
      <View className="grid grid-cols-2 gap-3">
        {categories.map((category, index) => (
          <TouchableOpacity
            key={index}
            className={`p-4 rounded-lg ${
              isDark ? "bg-primary-dark" : "bg-primary"
            } shadow-sm ${isDark ? "shadow-white/10" : "shadow-black/10"}`}
            onPress={() => router.push(`/all-items?category=${category._id}`)}
            style={{ elevation: 2 }}
          >
            <Text className="text-white font-semibold text-base text-center">
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView
      className={`flex-1 ${
        isDark ? "bg-dark-background" : "bg-light-background"
      }`}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        className={`px-4 py-6 ${
          isDark ? "bg-dark-background" : "bg-light-background"
        }`}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View className="flex-row justify-between items-center mb-6">
          <Text
            className={`text-2xl font-bold ${
              isDark ? "text-primary-dark" : "text-primary"
            }`}
          >
            Browse Categories
          </Text>

          <Text
            className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            {categories.length}{" "}
            {categories.length === 1 ? "category" : "categories"}
          </Text>
        </View>

        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Category;
