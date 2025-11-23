import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { useTheme } from "../../context/theme-context";

export const CategoryCard = ({ category, onPress }) => {
  const { isDark } = useTheme();

  return (
    <TouchableOpacity
      className={`mb-4 rounded-xl overflow-hidden  ${
        isDark ? "bg-dark-card" : "bg-light-card"
      }`}
      style={{ width: "48%", height: 120 }}
      onPress={() => onPress(category)}
      activeOpacity={0.8}
    >
      <Image
        source={{ uri: category.image }}
        className="absolute w-full h-full"
        style={{ borderRadius: 12 }}
        resizeMode="cover"
      />

      {/* Overlay for better text visibility */}
      <View
        className="absolute w-full h-full bg-black/40"
        style={{ borderRadius: 12 }}
      />

      {/* Category name */}
      <View className="w-full h-full justify-center items-center">
        <Text className={`font-semibold text-lg text-white`}>
          {category.name}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default CategoryCard;
