import React, { useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Menu, Sun, Moon } from "lucide-react-native";
import { useTheme } from "../../context/theme-context";
import Colors from "../../constants/Colors";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from "react-native-reanimated";

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

export const Header = ({ onMenuPress }) => {
  // Change 1: Removed unused 'theme' variable; now we only destructure isDark and toggleTheme.
  const { isDark, toggleTheme } = useTheme();
  const logoScale = useSharedValue(1);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  const handleLogoPress = () => {
    logoScale.value = withSequence(
      withSpring(1.1, { damping: 10 }),
      withSpring(1, { damping: 10 })
    );
  };

  return (
    <View
      // Change 2: Using conditional Tailwind classes for dynamic theming on background.
      className={`flex-row items-center justify-between px-6 py-4 ${
        isDark ? "bg-dark-background" : "bg-light-background"
      }`}
    >
      <TouchableOpacity onPress={onMenuPress} className="p-2">
        {/* <Menu size={24} color={isDark ? Colors.dark.text : Colors.light.text} /> */}
      </TouchableOpacity>

      <AnimatedTouchableOpacity
        className="flex-row items-center justify-center flex-wrap"
        style={logoStyle}
        onPress={handleLogoPress}
      >
        <View className="w-10 h-10 rounded-xl bg-primary/10 items-center justify-center mb-3">
          <View className="w-8 h-8 rounded-lg bg-primary-dark items-center justify-center shadow-sm shadow-primary">
            <View className="w-6 h-6 rounded-lg bg-primary items-center justify-center">
              <Text className="text-md font-extrabold text-white">R</Text>
            </View>
          </View>
        </View>
        <View className="flex-row ml-3">
          <Text
            // Change 3: Using conditional Tailwind classes for text color.
            className={`text-2xl font-bold ${
              isDark ? "text-white" : "text-black"
            }`}
          >
            Rent My
          </Text>
          <Text className="text-2xl font-bold text-primary ml-1">Assets</Text>
        </View>
      </AnimatedTouchableOpacity>

      <View className="flex-row items-center">
        <TouchableOpacity onPress={toggleTheme} className="p-2">
          {isDark ? (
            <Sun size={24} color={Colors.dark.text} />
          ) : (
            <Moon size={24} color={Colors.light.text} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Header;
