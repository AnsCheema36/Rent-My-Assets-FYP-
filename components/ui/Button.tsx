import React from "react";
import { TouchableOpacity, Text, ActivityIndicator } from "react-native";

import clsx from "clsx";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline";
  size?: "small" | "medium" | "large";
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  textClassName?: string;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  size = "medium",
  loading = false,
  disabled = false,
  className,
  textClassName,
  ...rest
}) => {
  const buttonClasses = clsx(
    "rounded-lg items-center justify-center",

    {
      "bg-primary": variant === "primary",
      "bg-dark-card dark:bg-light-card": variant === "secondary",
      "border border-primary bg-transparent": variant === "outline",
    },

    {
      "py-2 px-4": size === "small",
      "py-3 px-6": size === "medium",
      "py-4 px-8": size === "large",
    },

    disabled && "opacity-50",
    className
  );

  const textClasses = clsx(
    "font-semibold",

    {
      "text-white": variant === "primary",
      "text-dark-text dark:text-light-text": variant === "secondary",
      "text-primary": variant === "outline",
    },

    {
      "text-sm": size === "small",
      "text-base": size === "medium",
      "text-lg": size === "large",
    },
    textClassName
  );

  return (
    <TouchableOpacity
      className={buttonClasses}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={clsx({
            "text-white": variant === "primary",
            "text-dark-text dark:text-light-text": variant === "secondary",
            "text-primary": variant === "outline",
          })}
        />
      ) : (
        <Text className={textClasses}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

export default Button;
