import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, ActivityIndicator, RefreshControl, TouchableOpacity, ScrollView, Dimensions} from "react-native";
import { useTheme } from "../../context/theme-context";
import { fetchCategory, fetchFeaturedItems, fetchItems } from "../../util/api";
import { useFocusEffect, useRouter } from "expo-router";
import { SearchBar } from "../../components/ui/SearchBar";
import { ImageCarousel } from "../../components/home/ImageCarousel";
import { CategoryCard } from "../../components/home/CategoryCard";
import { ItemCard } from "../../components/card-item";

const carouselImages = [
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
];

const Home = () => {
  const router = useRouter();
  const { isDark } = useTheme();

  // State management
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [featuredItems, setFeaturedItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch featured items
  const _fetchFeaturedItems = useCallback(async () => {
    try {
      setLoadingItems(true);
      setError(null);
      const fetchedItems = await fetchFeaturedItems();
      if (!fetchedItems || fetchedItems.length === 0) {
        throw new Error("No items found");
      }
      setFeaturedItems(fetchedItems);
    } catch (error) {
      setError("Failed to load featured items. Please try again later.");
      console.error("Error fetching featured items");
    } finally {
      setLoadingItems(false);
      setRefreshing(false);
    }
  }, []);

  // Fetch all items
  const _fetchAllItems = useCallback(async () => {
    try {
      setLoadingItems(true);
      setError(null);
      const fetchedItems = await fetchItems();
      if (!fetchedItems || fetchedItems.length === 0) {
        throw new Error("No items found");
      }
      setItems(fetchedItems);
    } catch (error) {
      setError("Failed to load items. Please try again later.");
      console.error("Error fetching items");
    } finally {
      setLoadingItems(false);
      setRefreshing(false);
    }
  }, []);

  // Fetch categories
  const fetchAllCategories = useCallback(async () => {
    try {
      setLoadingCategories(true);
      setError(null);
      const response = await fetchCategory();
      if (!response || response.length === 0) {
        throw new Error("No categories found");
      }
      setCategories(response);
    } catch (error) {
      setError("Failed to load categories. Please try again later.");
      console.error("Error fetching categories");
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  // Refresh action
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    _fetchFeaturedItems();
    _fetchAllItems();
    fetchAllCategories();
  }, [_fetchFeaturedItems, _fetchAllItems, fetchAllCategories]);

  // Initial data fetch
  useEffect(() => {
    _fetchFeaturedItems();
    _fetchAllItems();
    fetchAllCategories();
  }, [_fetchFeaturedItems, _fetchAllItems, fetchAllCategories]);

  // Fetch on focus
  useFocusEffect(
    useCallback(() => {
      _fetchFeaturedItems();
      _fetchAllItems();
      fetchAllCategories();
    }, [])
  );

  return (
    <View
      className={`flex-1 ${
        isDark ? "bg-dark-background" : "bg-light-background"
      }`}
    >

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-3">
         
          <SearchBar className="w-full" placeholder="Search for assets" value={searchQuery} onSearch={setSearchQuery}/>

           
        </View>
        <View className="px-4 mb-6">
          <ImageCarousel images={carouselImages} />
        </View>
        <View className="mb-6">
          <View className="px-4 mb-4 flex-row justify-between items-center">
            <Text
              className={`text-lg font-bold ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Categories
            </Text>
            <TouchableOpacity onPress={() => router.push("/category")}>
              <Text className="text-primary font-semibold">See All</Text>
            </TouchableOpacity>
          </View>
          <View className="px-4 flex-row flex-wrap justify-between">
            {categories.slice(0, 4).map((category) => (
              <CategoryCard
                key={category._id}
                category={category}
                onPress={() =>
                  router.push(`/all-items?category=${category._id}`)
                }
              />
            ))}
          </View>
        </View>
        <View className="mb-6">
          <View className="px-4 mb-4 flex-row justify-between items-center">
            <Text
              className={`text-lg font-bold ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              New Arrivals
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/all-items")}
            >
              <Text className="text-primary font-semibold">See All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={items}
            renderItem={({ item }) => (
              <View className="mb-4">
                <ItemCard item={item} />
              </View>
            )}
            keyExtractor={(item) => item._id}
            horizontal
            showsHorizontalScrollIndicator={false}
            className="pl-4 pr-2"
            ItemSeparatorComponent={() => <View className="w-4" />}
          />
        </View>
        <View className="mb-6">
          <View className="px-4 mb-4 flex-row justify-between items-center">
            <Text
              className={`text-lg font-bold ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Popular Products
            </Text>
            <TouchableOpacity onPress={() => router.push("/all-items")}>
              <Text className="text-primary font-semibold">See All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={featuredItems}
            renderItem={({ item }) => (
              <View className="mb-4">
                <ItemCard item={item} />
              </View>
            )}
            keyExtractor={(item) => item._id}
            horizontal
            showsHorizontalScrollIndicator={false}
            className="pl-4 pr-2"
            ItemSeparatorComponent={() => <View className="w-4" />}
          />
        </View>
        <View className="h-20" />
      </ScrollView>
    </View>
  );
};

export default Home;
