import React, { useState, useEffect, useRef } from "react";
import { View, Text, Image, ScrollView, TouchableOpacity, Modal, Dimensions, ActivityIndicator, Animated, Alert, TextInput} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { useTheme } from "../context/theme-context";
import { useUser } from "../context/user-context";
import { deleteItem, fetchItemById, updateItem, addToWishlist, startChat ,removeFromWishlist, fetchWishlist } from "../util/api";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { AlertCircle, ChevronLeft, X, MapPin, MessageCircle, MoreVertical, Edit, Heart } from "lucide-react-native";

const { width, height } = Dimensions.get("window");

// Star rating component
const StarRating = ({ rating = 0, size = 24, showNumber = true }) => {
  const stars = [...Array(5)].map((_, index) => {
    const starValue = index + 1;
    const isFullStar = starValue <= rating;
    const isHalfStar = !isFullStar && starValue - 0.5 <= rating;

    return (
      <MaterialIcons
        key={`star-${index}`}
        name={isFullStar ? "star" : isHalfStar ? "star-half" : "star-outline"}
        size={size}
        color="#FFD700"
        style={{ marginRight: 2 }}
      />
    );
  });

  return (
    <View className="flex-row items-center">
      {stars}
      {showNumber && (
        <Text className="ml-2 text-gray-600 text-base font-medium">
          ({rating.toFixed(1)})
        </Text>
      )}
    </View>
  );
};

// Image viewer component
const ImageViewer = ({ images, visible, onClose, initialIndex = 0 }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent={true} onRequestClose={onClose}>
      <Animated.View className="flex-1 bg-black" style={{ opacity: fadeAnim }}>
        <SafeAreaView className="flex-1">
          <View className="flex-row justify-between items-center p-4 absolute top-0 left-0 right-0 z-10">
            <View className="px-4 py-2 bg-black/50 rounded-full">
              <Text className="text-white font-medium">
                {currentIndex + 1}/{images?.length || 1}
              </Text>
            </View>
            <TouchableOpacity
              className="p-2 bg-black/50 rounded-full"
              onPress={onClose}
            >
              <X color="white" size={24} />
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            className="flex-1"
            onScroll={(event) => {
              const newIndex = Math.round(
                event.nativeEvent.contentOffset.x / width
              );
              setCurrentIndex(newIndex);
            }}
            scrollEventThrottle={16}
          >
            {images?.map((img, index) => (
              <View
                key={index}
                className="justify-center items-center"
                style={{ width, height: height * 0.8 }}
              >
                <Image
                  source={{ uri: img }}
                  style={{ width: width * 0.9, height: height * 0.7 }}
                  resizeMode="contain"
                />
              </View>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Animated.View>
    </Modal>
  );
};


// Edit Item Modal Component
const EditItemModal = ({ item, visible, onClose, onSave, isDark }) => {

  const [title, setTitle] = useState(item?.title || "");
  const [price, setPrice] = useState(item?.price?.toString() || "0");
  const [description, setDescription] = useState(item?.description || "");
  const [location, setLocation] = useState(item?.location || "");
  const [features, setFeatures] = useState(item?.features?.join(", ") || "");
  const [images, setImages] = useState(item?.image || []);
  const [status, setStatus] = useState(item?.status || "Available");

  const [saving, setSaving] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Reset state when modal opens
      setTitle(item?.title || "");
      setPrice(item?.price?.toString() || "0");
      setDescription(item?.description || "");
      setLocation(item?.location || "");
      setFeatures(item?.features?.join(", ") || "");
      setImages(item?.image || []);
      setStatus(item?.status || "Available");

      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true}).start();
    }
  }, [visible, item]);

  const pickImages = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Please allow access to your photo library to upload images."
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        base64: true,
      });
      if (!result.canceled && result.assets) {
        const convertedImages = await Promise.all(
          result.assets.map(async (asset) => {
            const base64 = await FileSystem.readAsStringAsync(asset.uri, {
              encoding: FileSystem.EncodingType.Base64,
            });
            return `data:image/jpeg;base64,${base64}`;
          })
        );
        setImages((prev) => [...prev, ...convertedImages].slice(0, 5));
      }
    } catch (error) {
      Alert.alert("Error", "Failed to upload images. Please try again.");
    }
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Title cannot be empty");
      return;
    }

    setSaving(true);
    try {
      const updatedItem = {
        ...item,
        title,
        price: parseFloat(price),
        description,
        location,
        features: features.split(",").map((feature) => feature.trim()).filter(Boolean),
        image: images,
        status
      };

      await onSave(updatedItem);
      onClose();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to update item");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <Animated.View
        className="flex-1"
        style={{
          opacity: fadeAnim,
          backgroundColor: isDark
          ? "rgba(0,0,0,0.98)" 
          : "rgba(255,255,255,0.98)" 
        }}
      >
        <SafeAreaView className="flex-1">
          <View
            className="flex-row justify-between items-center p-4 border-b"
            style={{ borderColor: isDark ? "#333" : "#eee" }}
          >
            <TouchableOpacity onPress={onClose}>
              <X color={isDark ? "white" : "black"} size={24} />
            </TouchableOpacity>
            <Text
              className={`text-lg font-bold ${
                isDark ? "text-white" : "text-black"
              }`}
            >
              Edit Item
            </Text>
            <TouchableOpacity onPress={handleSave} disabled={saving}>
              <Text
                className={`font-bold ${
                  isDark ? "text-primary-dark" : "text-primary"
                } ${saving ? "opacity-50" : ""}`}
              >
                {saving ? "Saving..." : "Save"}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView className="flex-1 px-4">
            <View className="my-4">
              <Text
                className={`font-medium mb-1 ${
                  isDark ? "text-gray-300" : "text-gray-700"
                }`}
              >
                Title
              </Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                className={`p-3 rounded-lg border ${
                  isDark
                    ? "bg-gray-800 border-gray-700 text-white"
                    : "bg-white border-gray-300 text-black"
                }`}
                placeholder="Item title"
                placeholderTextColor={isDark ? "#888" : "#aaa"}
              />
            </View>

            <View className="my-4">
              <Text
                className={`font-medium mb-1 ${
                  isDark ? "text-gray-300" : "text-gray-700"
                }`}
              >
                Price (per day)
              </Text>
              <TextInput
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
                className={`p-3 rounded-lg border ${
                  isDark
                    ? "bg-gray-800 border-gray-700 text-white"
                    : "bg-white border-gray-300 text-black"
                }`}
                placeholder="Price"
                placeholderTextColor={isDark ? "#888" : "#aaa"}
              />
            </View>

            <View className="my-4">
              <Text
                className={`font-medium mb-1 ${
                  isDark ? "text-gray-300" : "text-gray-700"
                }`}
              >
                Location
              </Text>
              <TextInput
                value={location}
                onChangeText={setLocation}
                className={`p-3 rounded-lg border ${
                  isDark
                    ? "bg-gray-800 border-gray-700 text-white"
                    : "bg-white border-gray-300 text-black"
                }`}
                placeholder="Location"
                placeholderTextColor={isDark ? "#888" : "#aaa"}
              />
            </View>

            <View className="my-4">
              <Text
                className={`font-medium mb-1 ${
                  isDark ? "text-gray-300" : "text-gray-700"
                }`}
              >
                Description
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className={`p-3 rounded-lg border ${
                  isDark
                    ? "bg-gray-800 border-gray-700 text-white"
                    : "bg-white border-gray-300 text-black"
                }`}
                placeholder="Item description"
                placeholderTextColor={isDark ? "#888" : "#aaa"}
              />
            </View>

            <View className="my-4 mb-8">
              <Text
                className={`font-medium mb-1 ${
                  isDark ? "text-gray-300" : "text-gray-700"
                }`}
              >
                Features (comma separated)
              </Text>
              <TextInput
                value={features}
                onChangeText={setFeatures}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                className={`p-3 rounded-lg border ${
                  isDark
                    ? "bg-gray-800 border-gray-700 text-white"
                    : "bg-white border-gray-300 text-black"
                }`}
                placeholder="Feature 1, Feature 2, Feature 3"
                placeholderTextColor={isDark ? "#888" : "#aaa"}
              />
            </View>

            <View className="my-4">
              <Text
                className={`font-medium mb-1 ${
                  isDark ? "text-gray-300" : "text-gray-700"
                }`}
              >
                Status
              </Text>
              <View 
                className={`border rounded-lg overflow-hidden ${
                  isDark ? "border-gray-700" : "border-gray-300"
                }`}
              >
                {["Available", "Rented", "Unavailable"].map((statusOption, index) => (
                  <TouchableOpacity
                    key={statusOption}
                    onPress={() => setStatus(statusOption)}
                    className={`p-3 flex-row items-center justify-between ${
                      index !== 0 ? "border-t" : ""
                    } ${
                      isDark 
                        ? `bg-gray-800 ${index !== 0 ? "border-gray-700" : ""}`
                        : `bg-white ${index !== 0 ? "border-gray-300" : ""}`
                    }`}
                  >
                    <Text className={isDark ? "text-white" : "text-black"}>
                      {statusOption}
                    </Text>
                    {status === statusOption && (
                      <MaterialIcons
                        name="check-circle"
                        size={20}
                        color={isDark ? "#60A5FA" : "#3B82F6"}
                      />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View className="my-4">
              <Text
                className={`font-medium mb-1 ${
                  isDark ? "text-gray-300" : "text-gray-700"
                }`}
              >
                Images
              </Text>
              <TouchableOpacity
                onPress={pickImages}
                className="w-full rounded-lg border p-4 mb-2"
                style={{
                  backgroundColor: isDark ? "#1F2937" : "#F9FAFB",
                  borderColor: isDark ? "#374151" : "#E5E7EB",
                }}
              >
                <Text
                  className={`text-center ${
                    isDark ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Tap to add images (max 5)
                </Text>
              </TouchableOpacity>
              
              {images.length > 0 && (
                <View className="flex-row flex-wrap">
                  {images.map((uri, index) => (
                    <View key={index} className="relative m-1">
                      <Image
                        source={{ uri }}
                        className="w-20 h-20 rounded-lg"
                        style={{ resizeMode: "cover" }}
                      />
                      <TouchableOpacity
                        onPress={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center"
                      >
                        <Text className="text-white font-bold">×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Animated.View>
    </Modal>
  );
};

const ItemDetails = () => {
  const router = useRouter();
  const { user, token } = useUser();
  const { isDark } = useTheme();
  const { itemId } = useLocalSearchParams();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [deletingItem, setDeletingItem] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [startingChat, setStartingChat] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Menu component
  const OptionsMenu = () => (
    <Modal
      visible={menuVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setMenuVisible(false)}
    >
      <TouchableOpacity
        style={{ flex: 1 }}
        activeOpacity={1}
        onPress={() => setMenuVisible(false)}
      >
        <View
          className="absolute top-16 right-4 rounded-xl shadow-lg overflow-hidden"
          style={{
            backgroundColor: isDark ? "#333" : "white",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
          }}
        >
          <TouchableOpacity
            className="flex-row items-center px-4 py-3"
            onPress={() => {
              setMenuVisible(false);
              setEditModalVisible(true);
            }}
          >
            <Edit size={20} color={isDark ? "#FFF" : "#333"} />
            <Text className={`ml-3 ${isDark ? "text-white" : "text-gray-800"}`}>
              Edit Item
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-row items-center px-4 py-3 border-t"
            style={{ borderColor: isDark ? "#444" : "#eee" }}
            onPress={() => {
              setMenuVisible(false);
              handleDeleteItem();
            }}
          >
            <MaterialIcons
              name="delete-outline"
              size={22}
              color={isDark ? "#FF6B6B" : "#DC2626"}
            />
            <Text
              className={`ml-3 ${isDark ? "text-red-400" : "text-red-600"}`}
            >
              Delete Item
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );

  // Check if item is in wishlist
  const checkWishlist = async () => {
    if (!user?.id || !itemId) return;
    try {
      const wishlist = await fetchWishlist(user.id, token);
      if (!Array.isArray(wishlist)) throw new Error("Invalid response");
      setIsWishlisted(wishlist.some((wishlistItem) => wishlistItem._id === itemId));
    } catch (error) {
      if (error.response?.status === 404) {
        setIsWishlisted(false);
      } else {
        console.error("Error checking wishlist:", error);
      }
    }
  };

  // Handle wishlist action (add/remove)
  const handleWishlist = async () => {
    if (!user?.id || !itemId || wishlistLoading) return;

    setWishlistLoading(true);
    try {
      if (isWishlisted) {
        await removeFromWishlist(user.id, itemId, token);
        setIsWishlisted(false);
        Alert.alert("Success", "Item removed from wishlist");
      } else {
        await addToWishlist(user.id, itemId, token);
        setIsWishlisted(true);
        Alert.alert("Success", "Item added to wishlist");
      }
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to update wishlist");
    } finally {
      setWishlistLoading(false);
    }
  };

  // Delete item
  const handleDeleteItem = async () => {
    Alert.alert(
      "Delete Item",
      "Are you sure you want to delete this item? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeletingItem(true);
            try {
              const response = await deleteItem(itemId, token);
              Alert.alert("Success", response.message, [
                { text: "OK", onPress: () => router.push("home") },
              ]);
            } catch (error) {
              Alert.alert("Error", error.message || "Failed to delete item");
            } finally {
              setDeletingItem(false);
            }
          },
        },
      ]
    );
  };

  // Update item
  const handleUpdateItem = async (updatedItem) => {
    try {
      const response = await updateItem(itemId, updatedItem, token);
      setItem(response.item);
      Alert.alert("Success", "Item updated successfully");
      return response;
    } catch (error) {
      console.error("Update error:", error);
      throw error;
    }
  };

   // Handle starting a chat with the owner
  const handleStartChat = async () => {
    if (!user || !token) {
      Alert.alert("Login Required", "Please login to contact the renter.");
      return;
    }

    setStartingChat(true);
    try {
      const response = await startChat(user.id, item.owner._id, itemId, token);
      console.log(response)
      
      // Navigate to chat screen with the created/existing chat
      router.push({
        pathname: "/chat-details",
        params: { chatId: response.chat._id }
      });

    } catch (error) {
      Alert.alert("Error", error.message || "Failed to start chat. Please try again.");
    } finally {
      setStartingChat(false);
    }
  };



  // Intital fetch item details
  useEffect(() => {
    const fetchItemDetails = async () => {
      try {
        const fetchedItem = await fetchItemById(itemId);
        if (!fetchedItem) throw new Error("Item not found");

        setItem(fetchedItem);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();
      } catch (error) {
        setError(error.message || "Error fetching item");
      } finally {
        setLoading(false);
      }
    };
    fetchItemDetails();
    checkWishlist();
  }, [itemId]);

  if (loading) {
    return (
      <SafeAreaView
        className={`flex-1 justify-center items-center ${
          isDark ? "bg-background-dark" : "bg-gray-100"
        }`}
      >
        <ActivityIndicator
          size="large"
          color={isDark ? "#FFFFFF" : "#000000"}
        />
        <Text
          className={`mt-4 ${
            isDark ? "text-text-primary-dark" : "text-gray-600"
          }`}
        >
          Loading item details...
        </Text>
      </SafeAreaView>
    );
  }

  if (error || !item) {
    return (
      <SafeAreaView
        className={`flex-1 justify-center items-center ${
          isDark ? "bg-background-dark" : "bg-gray-100"
        }`}
      >
        <AlertCircle size={48} color={isDark ? "#EF4444" : "#DC2626"} />
        <Text
          className={`mt-4 text-lg text-center ${
            isDark ? "text-text-primary-dark" : "text-primary"
          }`}
        >
          {error || "Item not found"}
        </Text>
        <TouchableOpacity
          className={`mt-6 px-6 py-3 rounded-lg ${
            isDark ? "bg-primary-dark" : "bg-primary"
          }`}
          onPress={() => router.back()}
        >
          <Text className="text-white font-semibold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isOwner = user?.id === item?.owner._id;

  return (
    <SafeAreaView
      className={`flex-1 ${isDark ? "bg-background-dark" : "bg-gray-100"}`}
    >
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="relative">
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                setCurrentImageIndex(0);
                setImageViewerVisible(true);
              }}
            >
              <Image
                source={{ uri: item.image?.[0] }}
                className="w-full h-96"
                resizeMode="cover"
              />
              {item.image?.length > 1 && (
                <View className="absolute bottom-4 right-4 flex-row items-center bg-black/60 px-4 py-2 rounded-full">
                  <MaterialIcons name="photo-library" size={18} color="white" />
                  <Text className="text-white text-sm ml-2 font-medium">
                    {item.image.length} photos
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <View className="absolute top-4 left-0 right-0 flex-row justify-between px-4">
              <TouchableOpacity
                className="p-3 rounded-full bg-black/30 backdrop-blur-md"
                onPress={() => router.back()}
              >
                <ChevronLeft color="white" size={24} />
              </TouchableOpacity>

              {isOwner && (
                <TouchableOpacity
                  className="p-3 rounded-full bg-black/30 backdrop-blur-md"
                  onPress={() => setMenuVisible(true)}
                >
                  <MoreVertical color="white" size={24} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View
            className={`-mt-10 rounded-t-3xl p-6 ${
              isDark ? "bg-card-dark" : "bg-white"
            }`}
          >
            <View className="mb-6">
              <Text
                className={`text-2xl font-bold mb-2 ${
                  isDark ? "text-text-primary-dark" : "text-gray-900"
                }`}
              >
                {item.title || "Untitled Item"}
              </Text>

              <View className="flex-row items-center justify-between mb-4">
                <StarRating rating={item.rating || 0} />
                <Text
                  className={`text-xl font-bold ${
                    isDark ? "text-text-primary-dark" : "text-primary"
                  }`}
                >
                  Rs. {item.price || 0}/day
                </Text>
              </View>

              <View className="flex-row items-center mb-2">
                <MapPin size={18} color={isDark ? "#A0AEC0" : "#718096"} />
                <Text
                  className={`ml-2 ${
                    isDark ? "text-text-muted-dark" : "text-gray-600"
                  }`}
                >
                  {item.location || "Location not specified"}
                </Text>
              </View>

              <View className="flex-row items-center">
                <View
                  className={`px-3 py-1 rounded-full ${
                    isDark ? "bg-border-dark" : "bg-gray-200"
                  }`}
                >
                  <Text
                    className={
                      isDark ? "text-text-secondary-dark" : "text-gray-700"
                    }
                  >
                    {item.category?.name || "Uncategorized"}
                  </Text>
                </View>
              </View>
            </View>

            <View className="flex-row items-center mt-2">
              <View
                className={`px-3 py-1 rounded-full ${
                  item.status === "Available"
                    ? isDark 
                      ? "bg-green-800" 
                      : "bg-green-100"
                    : item.status === "Rented"
                    ? isDark
                      ? "bg-yellow-800"
                      : "bg-yellow-100"
                    : isDark
                      ? "bg-red-800"
                      : "bg-red-100"
                }`}
              >
                <Text
                  className={`${
                    item.status === "Available"
                      ? isDark 
                        ? "text-green-200" 
                        : "text-green-800"
                      : item.status === "Rented"
                      ? isDark
                        ? "text-yellow-200"
                        : "text-yellow-800"
                      : isDark
                        ? "text-red-200"
                        : "text-red-800"
                        
                  }`}
                >
                  {item.status || "Available"}
                </Text>
              </View>
            </View>

            <View className="mb-6">
              <Text
                className={`text-lg font-semibold mb-2 ${
                  isDark ? "text-text-primary-dark" : "text-gray-900"
                }`}
              >
                Description
              </Text>
              <Text
                className={`leading-6 ${
                  isDark ? "text-text-secondary-dark" : "text-gray-700"
                }`}
              >
                {item.description || "No description available"}
              </Text>
            </View>

            {item.features?.length > 0 && (
              <View className="mb-6">
                <Text
                  className={`text-lg font-semibold mb-3 ${
                    isDark ? "text-text-primary-dark" : "text-gray-900"
                  }`}
                >
                  Features
                </Text>
                <View className="flex-row flex-wrap">
                  {item.features.map((feature, index) => (
                    <View
                      key={index}
                      className={`mr-2 mb-2 px-4 py-2 rounded-full ${
                        isDark ? "bg-border-dark" : "bg-gray-100"
                      }`}
                    >
                      <Text
                        className={
                          isDark ? "text-text-secondary-dark" : "text-gray-700"
                        }
                      >
                        {feature}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
            
            {!isOwner && (
              <View className="mb-4">
                <TouchableOpacity
                  className={`rounded-xl py-4 flex-row justify-center items-center space-x-2 ${
                    isDark ? "bg-primary-dark" : "bg-primary"
                  } ${wishlistLoading ? "opacity-50" : ""}`}
                  onPress={handleWishlist}
                  disabled={wishlistLoading}
                >
                  <Heart
                    color="white"
                    size={20}
                    fill={isWishlisted ? "white" : "none"}
                  />
                  <Text className="text-white text-center text-lg font-bold">
                    {isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {isOwner ? (
              <TouchableOpacity
                className={`rounded-xl py-4 flex-row justify-center items-center space-x-2 ${
                  isDark ? "bg-primary-dark" : "bg-primary"
                }`}
                onPress={() => setEditModalVisible(true)}
              >
                <Edit color="white" size={20} />
                <Text className="text-white text-center text-lg font-bold">
                  Edit Item
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                className={`rounded-xl py-4 flex-row justify-center items-center space-x-2 ${
                  isDark ? "bg-primary-dark" : "bg-primary"
                }`}
                onPress={handleStartChat}
                disabled={startingChat}
              >
                <MessageCircle color="white" size={20} />
                <Text className="text-white text-center text-lg font-bold">
                {startingChat ? "Starting Chat..." : "Contact Renter"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>

        <ImageViewer
          images={item.image}
          visible={imageViewerVisible}
          onClose={() => setImageViewerVisible(false)}
          initialIndex={currentImageIndex}
        />

        <OptionsMenu />

        <EditItemModal
          item={item}
          visible={editModalVisible}
          onClose={() => setEditModalVisible(false)}
          onSave={handleUpdateItem}
          isDark={isDark}
        />
      </Animated.View>
    </SafeAreaView>
  );
};

export default ItemDetails;