import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, ScrollView, ActivityIndicator, TextInput, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft, X, Filter } from "lucide-react-native";
import { useTheme } from "../context/theme-context";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import SearchBar from "../components/ui/SearchBar";
import { ItemCard } from "../components/card-item";
import { fetchItems, fetchCategory } from "../util/api";
import clsx from "clsx";

// Define colors object to match original file
const Colors = {
  primary: "#3b82f6", // Assuming this is the primary color in your app
  dark: {
    text: "#FFFFFF",
    secondaryText: "#A0AEC0",
    background: "#1A202C",
    card: "#2D3748",
    inputBackground: "#4A5568",
    border: "#2D3748",
  },
  light: {
    text: "#1A202C",
    secondaryText: "#4A5568",
    background: "#F7FAFC",
    card: "#FFFFFF",
    inputBackground: "#EDF2F7",
    border: "#E2E8F0",
  },
};

const ViewAll = () => {

  // Context
  const { isDark } = useTheme();

  // Get initial category from URL params
  const params = useLocalSearchParams();
  const categoryParam = params.category;
  const searchParam = params.search;

  // State Management
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(categoryParam || "");
  const [filteredItems, setFilteredItems] = useState([]);
  const [categories, setCategories] = useState([{ id: "all", name: "All" }]);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [sortOption, setSortOption] = useState("default");
  const [showSortOptions, setShowSortOptions] = useState(false);
  const [priceRange, setPriceRange] = useState([0, Infinity]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {

    if (categoryParam) { setSelectedCategory(categoryParam) };
    if (searchParam) { setSearchQuery(searchParam) };

  }, [categoryParam, searchParam]);

  // Fetch items with error handling
  const fetchAllItems = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const fetchedItems = await fetchItems();

      if (!fetchedItems) {
        throw new Error("No items found");
      }

      setItems(fetchedItems);
      filterAndSortItems(fetchedItems);
    } catch (err) {
      setError("Failed to load items. Please try again later.");
      console.error("Error fetching items:", err);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery, selectedCategory, sortOption, priceRange]);

  // Fetch categories with error handling
  const fetchAllCategories = useCallback(async () => {
    try {
      setLoadingCategories(true);
      setError(null);
      const response = await fetchCategory();

      if (!response) {
        throw new Error("Failed to fetch categories");
      }

      // Format categories to match the structure in first file
      const formattedCategories = [
        { id: "all", name: "All" },
        ...response.map((category, index) => ({
          id: category._id || `category-${index}`,
          name: category.name,
        })),
      ];
      setCategories(formattedCategories);
    } catch (err) {
      setError("Failed to load categories.");
      console.error("Error fetching categories:", err);
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  // Filter and sort items
  const filterAndSortItems = useCallback((itemsToFilter = items) => {
      let filtered = [...itemsToFilter];

      // Filter by category
      if (selectedCategory && selectedCategory !== "all") {
        filtered = filtered.filter(
          (item) =>
            item.category._id === selectedCategory ||
            item.category.id === selectedCategory
        );
      }

      // Filter by search
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(
          (item) =>
            item.title.toLowerCase().includes(query) ||
            item.description?.toLowerCase().includes(query) ||
            item.category.name?.toLowerCase().includes(query)
        );
      }

      // Filter by price
      filtered = filtered.filter(
        (item) =>
          item.price >= priceRange[0] &&
          (priceRange[1] === Infinity || item.price <= priceRange[1])
      );

      // Sort products
      switch (sortOption) {
        case "price_asc":
          filtered = [...filtered].sort((a, b) => a.price - b.price);
          break;
        case "price_desc":
          filtered = [...filtered].sort((a, b) => b.price - a.price);
          break;
        case "rating":
          filtered = [...filtered].sort(
            (a, b) => (b.rating || 0) - (a.rating || 0)
          );
          break;
        default:
          break;
      }

      setFilteredItems(filtered);
    },
    [items, selectedCategory, searchQuery, priceRange, sortOption]
  );

  // Apply filters when dependencies change
  useEffect(() => {
    const timer = setTimeout(() => {
      filterAndSortItems();
    }, 500);
    return () => clearTimeout(timer);
  }, [
    selectedCategory,
    searchQuery,
    sortOption,
    priceRange,
    filterAndSortItems,
  ]);

  // Initial data fetch
  useEffect(() => {
    fetchAllItems();
    fetchAllCategories();
  }, []);

  // Handle category selection
  const handleCategoryPress = (category) => {
    setSelectedCategory(category.id);
    setShowFilters(false);
  };

  const handleNavigate = (screen) => {
    switch (screen) {
      case "home":
        router.push("/(tabs)");
        break;
      case "categories":
        router.push("/(tabs)/categories");
        break;
      case "cart":
        router.push("/(tabs)/cart");
        break;
      case "profile":
        router.push("/(tabs)/profile");
        break;
      default:
        break;
    }
  };

  // Handle item press
  const handleItemPress = (item) => {
    router.push({
      pathname: `/pages/[id]`,
      params: { id: item._id || item.id },
    });
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSelectedCategory(null);
    setSearchQuery("");
    setSortOption("default");
    setPriceRange([0, Infinity]);
    setShowFilters(false);
    setShowSortOptions(false);
  };

  // Refresh handler
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAllItems();
    fetchAllCategories();
  }, [fetchAllItems, fetchAllCategories]);

  // UI Components
  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity
      className={clsx(
        "px-4 py-2 rounded-full mr-3 border",
        selectedCategory === item.id ? "border-primary" : "border-transparent",
        isDark ? "bg-dark-card" : "bg-light-card"
      )}
      onPress={() => handleCategoryPress(item)}
    >
      <Text
        className={clsx(
          "font-medium",
          selectedCategory === item.id ? "text-primary font-semibold" : "",
          isDark ? "text-dark-text" : "text-light-text"
        )}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderSortOptions = () => (
    <View
      className={clsx(
        "absolute top-36 right-4 w-48 rounded-xl p-3 shadow-lg z-10",
        isDark ? "bg-dark-card" : "bg-light-card"
      )}
    >
      <Text
        className={clsx(
          "text-base font-semibold mb-3",
          isDark ? "text-dark-text" : "text-light-text"
        )}
      >
        Sort By
      </Text>

      {["default", "price_asc", "price_desc", "rating"].map((option) => (
        <TouchableOpacity
          key={option}
          className={clsx(
            "py-2 rounded-lg",
            sortOption === option && "bg-primary/10"
          )}
          onPress={() => {
            setSortOption(option);
            setShowSortOptions(false);
          }}
        >
          <Text
            className={clsx(
              "text-sm",
              sortOption === option ? "text-primary font-semibold" : "",
              isDark ? "text-dark-text" : "text-light-text"
            )}
          >
            {option === "price_asc" && "Price: Low to High"}
            {option === "price_desc" && "Price: High to Low"}
            {option === "rating" && "Highest Rated"}
            {option === "default" && "Default"}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderFilterPanel = () => (
    <View
      className={clsx(
        "absolute top-36 left-4 right-4 rounded-xl p-4 shadow-lg z-10",
        isDark ? "bg-dark-card" : "bg-light-card"
      )}
    >
      <View className="flex-row justify-between items-center mb-4">
        <Text
          className={clsx(
            "text-lg font-bold",
            isDark ? "text-dark-text" : "text-light-text"
          )}
        >
          Filters
        </Text>
        <TouchableOpacity onPress={() => setShowFilters(false)}>
          <X size={24} color={isDark ? Colors.dark.text : Colors.light.text} />
        </TouchableOpacity>
      </View>

      <Text
        className={clsx(
          "text-base font-semibold mb-3",
          isDark ? "text-dark-text" : "text-light-text"
        )}
      >
        Price Range
      </Text>

      <View className="flex-row items-center mb-4">
        <View
          className={clsx(
            "flex-row items-center flex-1 px-3 py-2 rounded-lg mr-2",
            isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground"
          )}
        >
          <Text
            className={
              isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
            }
          >
            Rs.
          </Text>
          <TextInput
            className={clsx(
              "flex-1 ml-1",
              isDark ? "text-dark-text" : "text-light-text"
            )}
            value={priceRange[0] === 0 ? "" : priceRange[0].toString()}
            onChangeText={(text) =>
              setPriceRange([Number(text) || 0, priceRange[1]])
            }
            keyboardType="numeric"
            placeholder="Min"
            placeholderTextColor={
              isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
            }
          />
        </View>

        <Text
          className={clsx(
            "mx-2",
            isDark ? "text-dark-text" : "text-light-text"
          )}
        >
          to
        </Text>

        <View
          className={clsx(
            "flex-row items-center flex-1 px-3 py-2 rounded-lg",
            isDark ? "bg-dark-inputBackground" : "bg-light-inputBackground"
          )}
        >
          <Text
            className={
              isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
            }
          >
            Rs.
          </Text>
          <TextInput
            className={clsx(
              "flex-1 ml-1",
              isDark ? "text-dark-text" : "text-light-text"
            )}
            value={priceRange[1] === Infinity ? "" : priceRange[1].toString()}
            onChangeText={(text) =>
              setPriceRange([
                priceRange[0],
                text === "" ? Infinity : Number(text),
              ])
            }
            keyboardType="numeric"
            placeholder="Max"
            placeholderTextColor={
              isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
            }
          />
        </View>
      </View>

      <Text
        className={clsx(
          "text-base font-semibold mb-3 mt-4",
          isDark ? "text-dark-text" : "text-light-text"
        )}
      >
        Categories
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="py-2"
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            className={clsx(
              "px-4 py-2 rounded-full mr-3 border",
              selectedCategory === category.id
                ? "border-primary"
                : "border-transparent",
              isDark ? "bg-dark-input-bg" : "bg-light-input-bg"
            )}
            onPress={() => setSelectedCategory(category.id)}
          >
            <Text
              className={clsx(
                selectedCategory === category.id
                  ? "text-primary font-semibold"
                  : "",
                isDark ? "text-dark-text" : "text-light-text"
              )}
            >
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View className="flex-row mt-6">
        <TouchableOpacity
          className={clsx(
            "flex-1 items-center py-3 rounded-lg mr-2 border",
            isDark ? "border-dark-border" : "border-light-border"
          )}
          onPress={handleClearFilters}
        >
          <Text className={isDark ? "text-dark-text" : "text-light-text"}>
            Clear All
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-1 items-center py-3 rounded-lg bg-primary"
          onPress={() => setShowFilters(false)}
        >
          <Text className="text-white">Apply Filters</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View
      className={clsx(
        "flex-1",
        isDark ? "bg-dark-background" : "bg-light-background"
      )}
    >
      <Header onMenuPress={() => {}} />

      <Sidebar
        isVisible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        onNavigate={handleNavigate}
      />

      <SafeAreaView className="flex-1">
        <View className="flex-1">
          <View className="px-4 py-3">
            <SearchBar
              placeholder="Search categories and products"
              onSearch={setSearchQuery}
              value={searchQuery}
            />
          </View>

          <View className="flex-row justify-between items-center px-4 mb-2">
            <Text
              className={clsx(
                "text-2xl font-bold",
                isDark ? "text-dark-text" : "text-light-text"
              )}
            >
              Browse Items
            </Text>

            <View className="flex-row items-center">
              <TouchableOpacity
                className={clsx(
                  "flex-row items-center px-3 py-2 rounded-lg mr-2",
                  isDark ? "bg-dark-card" : "bg-light-card"
                )}
                onPress={() => {
                  setShowSortOptions(!showSortOptions);
                  setShowFilters(false);
                }}
              >
                <Text className={isDark ? "text-dark-text" : "text-light-text"}>
                  Sort
                </Text>
                <ChevronLeft
                  size={16}
                  color={isDark ? Colors.dark.text : Colors.light.text}
                  style={{
                    transform: [
                      { rotate: showSortOptions ? "90deg" : "-90deg" },
                    ],
                  }}
                />
              </TouchableOpacity>

              <TouchableOpacity
                className={clsx(
                  "flex-row items-center px-3 py-2 rounded-lg",
                  isDark ? "bg-dark-card" : "bg-light-card"
                )}
                onPress={() => {
                  setShowFilters(!showFilters);
                  setShowSortOptions(false);
                }}
              >
                <Filter
                  size={16}
                  color={isDark ? Colors.dark.text : Colors.light.text}
                />
                <Text
                  className={clsx(
                    "ml-1",
                    isDark ? "text-dark-text" : "text-light-text"
                  )}
                >
                  Filter
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {showSortOptions && renderSortOptions()}
          {showFilters && renderFilterPanel()}

          <Text
            className={clsx(
              "px-4 text-base mb-2",
              isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
            )}
          >
            {filteredItems.length}{" "}
            {filteredItems.length === 1 ? "item" : "items"} found
          </Text>

          {!loadingCategories && (
            <FlatList
              data={categories}
              renderItem={renderCategoryItem}
              keyExtractor={(item) => item.id}
              horizontal
              style={{ maxHeight: 50 }}
              showsHorizontalScrollIndicator={false}
              className="py-2 px-4"
            />
          )}

          <View className="flex-1 mt-2">
            {selectedCategory && selectedCategory !== "all" ? (
              <View className="flex-row items-center px-4 mb-4">
                <TouchableOpacity
                  className="mr-2"
                  onPress={() => setSelectedCategory(null)}
                >
                  <ChevronLeft
                    size={20}
                    color={isDark ? Colors.dark.text : Colors.light.text}
                  />
                </TouchableOpacity>
                <Text
                  className={clsx(
                    "text-xl font-bold",
                    isDark ? "text-dark-text" : "text-light-text"
                  )}
                >
                  {categories.find((c) => c.id === selectedCategory)?.name ||
                    "Category"}
                </Text>
              </View>
            ) : (
              <Text
                className={clsx(
                  "text-xl font-bold px-4 mb-4",
                  isDark ? "text-dark-text" : "text-light-text"
                )}
              >
                {searchQuery ? "Search Results" : "All Items"}
              </Text>
            )}

            {isLoading ? (
              <View className="flex-1 justify-center items-center py-8">
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text
                  className={clsx(
                    "mt-4",
                    isDark ? "text-dark-text" : "text-light-text"
                  )}
                >
                  Loading Items...
                </Text>
              </View>
            ) : error ? (
              <View className="flex-1 justify-center items-center p-4">
                <Text className="text-red-500 text-center mb-4">{error}</Text>
                <TouchableOpacity
                  onPress={onRefresh}
                  className="px-6 py-3 rounded-lg bg-primary"
                >
                  <Text className="text-white font-medium">Try Again</Text>
                </TouchableOpacity>
              </View>
            ) : filteredItems.length > 0 ? (
              <FlatList
                data={filteredItems}
                renderItem={({ item }) => (
                  <View className="w-1/2 p-1 justify-center items-center">
                    <ItemCard
                      item={item}
                      onPress={() => handleItemPress(item)}
                      className="flex-1"
                    />
                  </View>
                )}
                keyExtractor={(item) => item._id || item.id}
                numColumns={2}
                contentContainerClassName="pb-16 px-1"
                columnWrapperStyle={{ marginHorizontal: 4 }}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={<View className="h-2" />}
                onRefresh={onRefresh}
                refreshing={refreshing}
                initialNumToRender={6}
                maxToRenderPerBatch={10}
                windowSize={5}
              />
            ) : (
              <View className="flex-1 justify-center items-center px-4 py-8">
                <Text
                  className={clsx(
                    "text-xl font-bold text-center mb-2",
                    isDark ? "text-dark-text" : "text-light-text"
                  )}
                >
                  🕵️♂️ No Items Found
                </Text>
                <Text
                  className={clsx(
                    "text-center mb-6 px-4",
                    isDark
                      ? "text-dark-secondary-text"
                      : "text-light-secondary-text"
                  )}
                >
                  Try adjusting your search terms or filters
                </Text>
                <TouchableOpacity
                  className="px-8 py-4 rounded-full bg-primary shadow-lg shadow-primary/30"
                  onPress={handleClearFilters}
                >
                  <Text className="text-white font-bold text-base">
                    Reset Filters
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default ViewAll;
