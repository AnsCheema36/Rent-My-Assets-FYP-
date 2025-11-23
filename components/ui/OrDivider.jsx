import React from "react";
import { View, Text } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useTheme } from "@/context/theme-context";
import Colors from "../../constants/Colors";

const OrDivider = ({ delay = 0 }) => {
  const { isDark } = useTheme();

  return (
    <Animated.View
      className="flex-row items-center my-6 w-full"
      entering={FadeIn.delay(delay).duration(500)}
    >
      {/* Left Divider */}
      <View
        className="flex-1 h-px"
        style={{
          backgroundColor: isDark ? Colors.dark.border : Colors.light.border,
        }}
      />

      {/* OR Text */}
      <Text
        className="text-sm font-medium mx-4"
        style={{
          color: isDark
            ? Colors.dark.secondaryText
            : Colors.light.secondaryText,
        }}
      >
        OR
      </Text>

      {/* Right Divider */}
      <View
        className="flex-1 h-px"
        style={{
          backgroundColor: isDark ? Colors.dark.border : Colors.light.border,
        }}
      />
    </Animated.View>
  );
};

export default OrDivider;
