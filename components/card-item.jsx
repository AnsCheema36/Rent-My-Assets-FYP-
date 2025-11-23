import React, { useState, memo, useCallback } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../context/theme-context";
import { MaterialIcons } from "@expo/vector-icons";
import clsx from "clsx";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 32) / 2 - 8;

const StarRating = memo(({ rating }) => {
  return (
    <View className="flex-row items-center">
      <MaterialIcons name="star" size={14} color="#FFD700" />
      <Text className="text-sm ml-1 text-gray-600">
        {rating?.toFixed(1) || "0.0"}
      </Text>
    </View>
  );
});

const CategoryBadge = memo(({ category, isDark }) => (
  <View className="absolute top-2 left-2 z-10">
    <View
      className={`px-3 py-1 rounded-full ${
        isDark ? "bg-primary" : "bg-primary"
      }`}
    >
      <Text className="text-xs font-medium text-white">
        {category?.name || "Uncategorized"}
      </Text>
    </View>
  </View>
));

const styles = StyleSheet.create({
  cardContainer: {
    width: CARD_WIDTH,
    margin: 1,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
    overflow: "hidden",
    backgroundColor: "#f5f5f5",
  },
  image: {
    width: "100%",
    height: "100%",
  },
});

export const ItemCard = memo(({ item }) => {
  const router = useRouter();
  const { isDark } = useTheme();
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const scale = useSharedValue(1);

  const handleItemPress = useCallback(() => {
    if (item?._id) {
      router.push(`/item-details?itemId=${item._id}`);
    }
  }, [item?._id, router]);

  const handleAddToCart = () => {
    scale.value = withSpring(0.95, {}, () => (scale.value = withSpring(1)));
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (!item) return null;

  return (
    <Animated.View style={[animatedStyle, styles.cardContainer]}>
      <TouchableOpacity
        className={clsx(
          "rounded-xl overflow-hidden m-2 border border-transparent",
          isDark
            ? "bg-dark-card border-dark-border/5" // Very transparent border
            : "bg-light-card border-light-border/10 shadow-sm shadow-light-border/5"
        )}
        onPress={handleItemPress}
        activeOpacity={0.9}
        style={styles.cardContainer}
      >
        <View style={styles.imageContainer}>
          {imageLoading && (
            <View className="absolute inset-0 items-center justify-center">
              <ActivityIndicator color={isDark ? "#9CA3AF" : "#6B7280"} />
            </View>
          )}

          <Image
            source={
              imageError
                ? require("../assets/images/placeholder-image.jpg")
                : { uri: item?.image[0] }
            }
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageError(true)}
            onLoadStart={() => setImageLoading(true)}
            onLoadEnd={() => setImageLoading(false)}
          />

          {item.category && (
            <CategoryBadge category={item.category} isDark={isDark} />
          )}
        </View>

        <View className="p-3">
          <Text
            className={clsx(
              "text-lg font-extrabold mb-2",
              isDark ? "text-dark-text" : "text-light-text"
            )}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.title}
          </Text>

          <View className="flex-row justify-between items-center mb-1">
            <StarRating rating={item.rating} />

            <View className="flex-row items-baseline">
              <Text
                className={clsx(
                  "text-lg mr-1",
                  isDark ? "text-dark-text" : "text-light-text"
                )}
              >
                Rs.
              </Text>

              <Text
                className={clsx(
                  "text-lg font-bold",
                  isDark ? "text-dark-text" : "text-light-text"
                )}
              >
                {item.price.toLocaleString()}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center mb-3">
            <MaterialIcons
              name="location-on"
              size={14}
              color={isDark ? "#9CA3AF" : "#6B7280"}
            />
            <Text
              className={clsx(
                "text-sm ml-1",
                isDark
                  ? "text-dark-secondary-text"
                  : "text-light-secondary-text"
              )}
              numberOfLines={1}
            >
              {item.location}
            </Text>
          </View>

          <View className="flex-row gap-2 mt-2">
            <TouchableOpacity
              className="flex-1 py-2 rounded-lg bg-primary active:bg-primary-dark"
              onPress={handleItemPress}
              activeOpacity={0.8}
            >
              <Text className="text-white text-center font-semibold">
                Book Now
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

export default ItemCard;
