import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/context/theme-context";
import { useUser } from "@/context/user-context";
import { fetchWishlist } from "@/util/api";
import { useFocusEffect, useRouter } from "expo-router";
import { Header } from "@/components/layout/Header";
import { ItemCard } from "@/components/card-item";
import { Loader } from "lucide-react-native";
import Colors from "../constants/Colors";

const Wishlist = () => {
  const { isDark } = useTheme();
  const { user, token } = useUser();
  const router = useRouter();

  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchWishlistItems = useCallback(async () => {
    if (!user || !token) {
      setWishlistItems([]);
      setError("Please log in to view your wishlist.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await fetchWishlist(user.id, token);
      if (!response || !Array.isArray(response)) {
        throw new Error("No wishlist items found");
      }
      setWishlistItems(response);
    } catch (error) {
    //   setError("Failed to load your wishlist. Please try again later.");
    //   console.error("Error fetching wishlist", error);
        setWishlistItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, token]);

  useEffect(() => {
    fetchWishlistItems();
  }, [fetchWishlistItems]);

  useFocusEffect(
    useCallback(() => {
      fetchWishlistItems();
    }, [user, token])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchWishlistItems();
  }, [fetchWishlistItems]);

  const EmptyState = () => (
    <View className="flex-1 items-center justify-center p-8">
      <Text className={`text-xl font-semibold mb-2 ${isDark ? "text-white" : "text-black"}`}>Your Wishlist is Empty</Text>
      <Text className={`text-base mb-4 ${isDark ? "text-gray-400" : "text-gray-600"}`}>Start adding your favorite items!</Text>
      {!user && (
        <TouchableOpacity className={`px-6 py-3 rounded-lg ${isDark ? "bg-blue-700" : "bg-blue-500"}`} onPress={() => router.push("sign-in")}>  
          <Text className="text-white font-semibold">Log In</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const ErrorState = () => (
    <View className="flex-1 items-center justify-center p-8">
      <Text className={`text-lg text-center mb-4 ${isDark ? "text-red-300" : "text-red-600"}`}>{error}</Text>
      <TouchableOpacity onPress={onRefresh} className={`px-6 py-3 rounded-lg ${isDark ? "bg-blue-700" : "bg-blue-500"}`}>
        <Text className="text-white font-medium">Try Again</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView className={`flex-1 ${isDark ? "bg-dark-background" : "bg-light-background"}`}>
      <Header title="Wishlist" showBackButton />
      <View className="p-4 items-center justify-center">
        <Text className={`text-2xl font-bold ${isDark ? "text-white" : "text-black"}`}>Wishlist</Text>
      </View>
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={isDark ? Colors.primaryDark : Colors.primaryLight} />
          <Text className={`mt-4 text-base ${isDark ? "text-gray-400" : "text-gray-600"}`}>Loading your wishlist...</Text>
        </View>
      ) : error ? (
        <ErrorState />
      ) : (
        <FlatList
          data={wishlistItems}
          keyExtractor={(item) => item._id}
          numColumns={2}
          renderItem={({ item }) => (
            <View className="flex-1 m-2">
              <ItemCard item={item} />
            </View>
          )}
          columnWrapperStyle={{ justifyContent: "space-between", paddingHorizontal: 8 }}
          contentContainerStyle={{ paddingBottom: 20, paddingHorizontal: 8 }}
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
    </SafeAreaView>
  );
};

export default Wishlist;
