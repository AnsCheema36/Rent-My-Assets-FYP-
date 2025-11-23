import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import FontAwesome from "react-native-vector-icons/FontAwesome";

type SocialAuthButtonProps = {
  provider: "google" | "facebook" | "apple";
  onPress: () => void;
  delay?: number;
};

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

export default function SocialAuthButton({
  provider,
  onPress,
  delay = 0,
}: SocialAuthButtonProps) {
  const getProviderStyles = () => {
    switch (provider) {
      case "google":
        return {
          bgColor: "red",
          iconName: "google",
          iconColor: "white",
        };
      case "facebook":
        return {
          bgColor: "blue",
          iconName: "facebook",
          iconColor: "white",
        };
      case "apple":
        return { bgColor: "black", iconName: "apple", iconColor: "white" };
      default:
        return {
          bgColor: "bg-gray-600",
          iconName: "question",
          iconColor: "white",
        };
    }
  };

  const { bgColor, iconName, iconColor } = getProviderStyles();

  return (
    <AnimatedTouchableOpacity
      style={[{ backgroundColor: bgColor }]}
      className={`flex flex-row items-center w-full h-14 mb-4 rounded-lg shadow-md p-3`}
      onPress={onPress}
      entering={FadeIn.delay(delay).duration(500)}
    >
      <View className="ml-3">
        <FontAwesome name={iconName} size={20} color={iconColor} />
      </View>

      <Text className="text-white text-base font-medium flex-1 text-center">
        Continue with {provider.charAt(0).toUpperCase() + provider.slice(1)}
      </Text>
    </AnimatedTouchableOpacity>
  );
}
