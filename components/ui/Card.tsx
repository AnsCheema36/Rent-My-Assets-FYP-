import React from "react";
import {
  View,
  TouchableOpacity,
  TouchableOpacityProps,
  StyleProp,
  ViewStyle,
} from "react-native";
import { useTheme } from "../../context/theme-context";
import clsx from "clsx";

interface CardProps extends TouchableOpacityProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  elevation?: number;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  onPress,
  elevation = 2,
  ...rest
}) => {
  const { isDark } = useTheme();

  const cardClasses = clsx(
    "rounded-xl p-4",
    isDark
      ? "bg-dark-card shadow-[0_2px_6px_rgba(0,0,0,0.3)]"
      : "bg-light-card shadow-[0_2px_6px_rgba(0,0,0,0.1)]"
  );

  const androidElevation = { elevation };

  if (onPress) {
    return (
      <TouchableOpacity
        className={cardClasses}
        style={[androidElevation, style]}
        onPress={onPress}
        activeOpacity={0.9}
        {...rest}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View className={cardClasses} style={[androidElevation, style]}>
      {children}
    </View>
  );
};

export default Card;
