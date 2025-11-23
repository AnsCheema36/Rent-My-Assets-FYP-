import React from "react";
import { View, Text, ViewStyle, TextStyle, StyleProp } from "react-native";
import Colors from "../../constants/Colors";
import { useTheme } from "../../context/theme-context";

interface BadgeProps {
  label: string | number;
  variant?: "primary" | "secondary" | "success" | "error" | "warning";
  size?: "small" | "medium" | "large";
  style?: ViewStyle;
  textStyle?: TextStyle;
  className?: string;
  labelStyle?: StyleProp<TextStyle>;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = "primary",
  size = "medium",
  style,
  textStyle,
  labelStyle,
  className,
}) => {
  const { isDark } = useTheme();

  const getBadgeStyle = () => {
    let badgeStyle: ViewStyle = {
      minWidth: 20,
    };

    switch (variant) {
      case "primary":
        badgeStyle = {
          backgroundColor: Colors.primary,
        };
        break;
      case "secondary":
        badgeStyle = {
          backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
        };
        break;
      case "success":
        badgeStyle = {
          backgroundColor: Colors.common.success,
        };
        break;
      case "error":
        badgeStyle = {
          backgroundColor: Colors.common.error,
        };
        break;
      case "warning":
        badgeStyle = {
          backgroundColor: Colors.common.warning,
        };
        break;
    }

    switch (size) {
      case "small":
        badgeStyle = {
          ...badgeStyle,
          paddingVertical: 2,
          paddingHorizontal: 6,
          borderRadius: 10,
          minWidth: 20,
        };
        break;
      case "medium":
        badgeStyle = {
          ...badgeStyle,
          paddingVertical: 4,
          paddingHorizontal: 8,
          borderRadius: 12,
          minWidth: 24,
        };
        break;
      case "large":
        badgeStyle = {
          ...badgeStyle,
          paddingVertical: 6,
          paddingHorizontal: 10,
          borderRadius: 14,
          minWidth: 28,
        };
        break;
    }

    return badgeStyle;
  };

  const getTextStyle = () => {
    let textStyleObj: TextStyle = {
      color: Colors.common.white,
      textAlign: "center",
      width: "100%",
    };

    if (variant === "secondary") {
      textStyleObj = {
        ...textStyleObj,
        color: isDark ? Colors.dark.text : Colors.light.text,
      };
    }

    switch (size) {
      case "small":
        textStyleObj = {
          ...textStyleObj,
          fontSize: 10,
        };
        break;
      case "medium":
        textStyleObj = {
          ...textStyleObj,
          fontSize: 12,
        };
        break;
      case "large":
        textStyleObj = {
          ...textStyleObj,
          fontSize: 14,
        };
        break;
    }

    return textStyleObj;
  };

  return (
    <View
      className="items-center justify-center "
      style={[getBadgeStyle(), style]}
    >
      <Text className="font-medium" style={[getTextStyle(), textStyle]}>
        {label}
      </Text>
    </View>
  );
};

export default Badge;
