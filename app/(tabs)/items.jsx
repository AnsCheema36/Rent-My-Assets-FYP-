import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/context/theme-context";
import { useUser } from "@/context/user-context";
import { fetchUserItems } from "@/util/api";
import { useFocusEffect, useRouter } from "expo-router";
import { Header } from "@/components/layout/Header";
import { ItemCard } from "@/components/card-item";
import { Loader } from "lucide-react-native";
import Colors from "../../constants/Colors";

const Items = () => {
  const { isDark } = useTheme();
  const { user, token } = useUser();
  const router = useRouter();

  // State management
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Fetch items for the logged-in user
  const fetchAllUserItems = useCallback(async () => {
    if (!user || !token) {
      setItems([]);
      setError("Please log in to view your items.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await fetchUserItems(user.id, token);
      if (!response || !Array.isArray(response.items)) {
        throw new Error("No items found");
      }
      setItems(response.items);
    } catch (error) {
      setError("Failed to load your items. Please try again later.");
      console.error("Error fetching user items", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, token]);

  // Initial data fetch and refresh on focus
  useEffect(() => {
    fetchAllUserItems();
  }, [fetchAllUserItems]);

  useFocusEffect(
    useCallback(() => {
      fetchAllUserItems();
    }, [user, token])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAllUserItems();
  }, [fetchAllUserItems]);

  // Empty state component
  const EmptyState = () => (
    <View className="flex-1 items-center justify-center p-8">
      <Text
        className={`text-lg font-medium mb-2 text-center ${
          isDark ? "text-white" : "text-black"
        }`}
      >
        No Items Yet
      </Text>
      <Text
        className={`text-base text-center mb-6 ${
          isDark ? "text-gray-300" : "text-gray-600"
        }`}
      >
        {user
          ? "Start adding items to build your collection!"
          : "Please log in to view and manage your items."}
      </Text>
      {!user && (
        <TouchableOpacity
          className={`px-6 py-3 rounded-lg ${
            isDark ? "bg-blue-700" : "bg-blue-500"
          }`}
          onPress={() => router.push("sign-in")}
        >
          <Text className="text-white font-medium">Log In</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  // Error state component
  const ErrorState = () => (
    <View className="flex-1 items-center justify-center p-8">
      <Text
        className={`text-base text-center mb-4 ${
          isDark ? "text-red-400" : "text-red-600"
        }`}
      >
        {error}
      </Text>
      <TouchableOpacity
        onPress={onRefresh}
        className={`px-6 py-3 rounded-lg ${
          isDark ? "bg-blue-700" : "bg-blue-500"
        }`}
      >
        <Text className="text-white font-medium">Try Again</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View
      className={`flex-1 ${
        isDark ? "bg-dark-background" : "bg-light-background"
      }`}
    >
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <Loader
            size={48}
            color={isDark ? Colors.primaryDark : Colors.primaryLight}
          />
          <Text
            className={`mt-4 text-base ${
              isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
            }`}
          >
            Loading your items...
          </Text>
        </View>
      ) : error ? (
        <ErrorState />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item._id}
          numColumns={2}
          renderItem={({ item }) => (
            <View className="flex-1 m-2">
              <ItemCard item={item} />
            </View>
          )}
          columnWrapperStyle={{
            justifyContent: "space-between",
            paddingHorizontal: 8,
          }}
          contentContainerStyle={{
            paddingBottom: 20,
            paddingHorizontal: 8,
          }}
          ListEmptyComponent={EmptyState}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[isDark ? "#fff" : "#000"]}
              tintColor={isDark ? "#fff" : "#000"}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

export default Items;
