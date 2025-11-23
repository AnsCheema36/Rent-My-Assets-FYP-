import React, { useState, useEffect } from "react";
import { TextInput, TouchableOpacity } from "react-native";
import Animated, { useSharedValue, withTiming, useAnimatedStyle, interpolateColor} from "react-native-reanimated";
import { Search, X } from "lucide-react-native";
import Colors from "../../constants/Colors";
import { useTheme } from "../../context/theme-context";

interface SearchBarProps {
  placeholder?: string;
  onSearch?: (text: string) => void;
  className?: string;
  style?: any;
  autoFocus?: boolean;
  value?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = "Search...",
  onSearch,
  style,
  autoFocus = false,
  value: externalValue,
}) => {
  const [searchText, setSearchText] = useState(externalValue || "");
  const { isDark } = useTheme();
  const focusAnim = useSharedValue(0);

  useEffect(() => {
    if (externalValue !== undefined) {
      setSearchText(externalValue);
    }
  }, [externalValue]);

  const handleClear = () => {
    setSearchText("");
    onSearch?.("");
  };

  const handleChangeText = (text: string) => {
    setSearchText(text);
    onSearch?.(text);
  };

  const handleFocus = () => {
    focusAnim.value = withTiming(1, { duration: 150 });
  };

  const handleBlur = () => {
    focusAnim.value = withTiming(0, { duration: 150 });
  };

  const containerAnimatedStyle = useAnimatedStyle(() => {
    return {
      borderColor: interpolateColor(
        focusAnim.value,
        [0, 1],
        [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
      ),
      shadowOpacity: 0.1 * focusAnim.value,
    };
  });

  const iconAnimatedStyle = useAnimatedStyle(() => {
    return {
      color: interpolateColor(
        focusAnim.value,
        [0, 1],
        [
          isDark ? Colors.dark.secondaryText : Colors.light.secondaryText,
          Colors.primary,
        ]
      ),
    };
  });

  return (
    <Animated.View
      className="flex-row items-center rounded-xl h-12 px-4"
      style={[
        style,
        {
          backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
          borderWidth: 1.5,
          shadowColor: isDark ? Colors.dark.text : Colors.light.text,
          shadowOffset: { width: 0, height: 2 },
          shadowRadius: 8,
        },
        containerAnimatedStyle,
      ]}
    >
      <Animated.View>
        <Animated.Text style={iconAnimatedStyle}>
          <Search size={20} color={Colors.primary} />
        </Animated.Text>
      </Animated.View>

      <TextInput
        className="flex-1 text-base h-full mx-3"
        style={{
          color: isDark ? Colors.dark.text : Colors.light.text,
          fontFamily: "Inter-Medium",
        }}
        placeholder={placeholder}
        placeholderTextColor={
          isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
        }
        value={searchText}
        onChangeText={handleChangeText}
        autoFocus={autoFocus}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />

      {searchText.length > 0 && (
        <TouchableOpacity
          onPress={handleClear}
          className="p-1 active:opacity-70"
        >
          <X
            size={18}
            color={
              isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
            }
          />
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

export default SearchBar;
