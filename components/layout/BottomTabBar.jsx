import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import {
  HomeIcon,
  LayoutGrid,
  Plus,
  MessageCircle,
  User,
} from "lucide-react-native";
import { useTheme } from "../../context/theme-context";
import Colors from "../../constants/Colors";
import Badge from "../ui/Badge";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";
import { fetchUserItems } from "../../util/api";
import { useUser } from "@/context/user-context";
import { useRouter } from "expo-router";

const TabBarItem = ({
  route,
  isFocused,
  onPress,
  isDark,
  itemsCount,
  label,
  navigation
}) => {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSpring(isFocused ? 1.05 : 1, {
      damping: 15,
      stiffness: 120,
    });
  }, [isFocused]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const labelOpacity = useSharedValue(isFocused ? 1 : 0.7);

  useEffect(() => {
    labelOpacity.value = withTiming(isFocused ? 1 : 0.7, { duration: 200 });
  }, [isFocused]);

  const animatedLabelStyle = useAnimatedStyle(() => ({
    opacity: labelOpacity.value,
  }));

  const getIcon = () => {
    const iconColor = isFocused
      ? Colors.primary
      : isDark
      ? Colors.dark.secondaryText
      : Colors.light.secondaryText;
    const size = 22;

    switch (route.name) {
      case "home":
        return (
          <HomeIcon
            size={size}
            color={iconColor}
            fill={isFocused ? Colors.primary : "transparent"}
            strokeWidth={isFocused ? 2.5 : 1.5}
          />
        );
      case "items":
        return (
          <View className="relative">
            <LayoutGrid
              size={size}
              color={iconColor}
              fill={isFocused ? Colors.primary : "transparent"}
              strokeWidth={isFocused ? 2.5 : 1.5}
            />
            {itemsCount > 0 && (
              <Animated.View
                entering={FadeIn.duration(300)}
                exiting={FadeOut.duration(200)}
                className="absolute -top-4 -right-4"
              >
                <Badge
                  className="min-w-[22px] min-h-[22px] border-2 text-xs font-bold"
                  style={{
                    borderColor: isDark ? Colors.dark.card : Colors.light.card,
                    shadowColor: isDark ? Colors.dark.text : Colors.light.text,
                    shadowOpacity: 0.2,
                    shadowRadius: 3,
                    shadowOffset: { width: 0, height: 2 },
                  }}
                  label={itemsCount > 9 ? "9+" : itemsCount.toString()}
                  variant="primary"
                  size="small"
                  labelStyle={{
                    color: Colors.light.text,
                  }}
                />
              </Animated.View>
            )}
          </View>
        );
      case "create":
        return (
          <Plus
            size={size}
            color={iconColor}
            fill={isFocused ? Colors.primary : "transparent"}
            strokeWidth={isFocused ? 2.5 : 1.5}
          />
        );
      case "chat":
        return (
          <MessageCircle
            size={size}
            color={iconColor}
            fill={isFocused ? Colors.primary : "transparent"}
            strokeWidth={isFocused ? 2.5 : 1.5}
          />
        );
      case "account":
        return (
          <User
            size={size}
            color={iconColor}
            fill={isFocused ? Colors.primary : "transparent"}
            strokeWidth={isFocused ? 2.5 : 1.5}
          />
        );
      default:
        return (
          <HomeIcon
            size={size}
            color={iconColor}
            fill={isFocused ? Colors.primary : "transparent"}
            strokeWidth={isFocused ? 2.5 : 1.5}
          />
        );
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="flex-1 items-center justify-center py-2"
    >
      <Animated.View style={animatedStyle}>
        <View
          className={`p-2 rounded-xl items-center justify-center ${
            isDark ? "bg-black/70" : "bg-white/70"
          } ${isFocused && "border border-primary"}`}
        >
          {getIcon()}
        </View>
      </Animated.View>
      <Animated.Text
        className={`mt-1 text-xs font-semibold ${
          isFocused
            ? "text-primary"
            : isDark
            ? "text-dark-secondary-text"
            : "text-light-secondary-text"
        }`}
        style={animatedLabelStyle}
        numberOfLines={1}
      >
        {label}
      </Animated.Text>
      {isFocused && (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
          className="mt-1 bg-primary rounded-full"
          style={{ width: 20, height: 2 }}
        />
      )}
    </TouchableOpacity>
  );
};

export const BottomTabBar = React.memo(({ state, descriptors, navigation }) => {
  
  const { isDark } = useTheme();
  const { user, token } = useUser();
  const [itemsCount, setItemsCount] = useState(0);
  const router = useRouter();


  useEffect(() => {
    const fetchItems = async () => {
      try {
        if (user?.id && token) {
          const data = await fetchUserItems(user.id, token);
          setItemsCount(data.count);
        }
      } catch (error) {
        console.error("Failed to fetch user items:", error);
        setItemsCount(0);
      }
    };

    fetchItems();
  }, [user?.id, token]); // Refetch when user or token changes

  return (
    <View
      className={`absolute bottom-2 left-6 right-6 flex-row rounded-3xl py-1 ${
        isDark ? "bg-dark-card/95" : "bg-light-card/95"
      }`}
    >
      {state.routes.map((route) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel || options.title || route.name;
        const isFocused = state.index === state.routes.indexOf(route);
        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
            //router.push(route.name);
          }
        };

        return (
          <TabBarItem
            key={route.key}
            route={route}
            options={options}
            isFocused={isFocused}
            onPress={onPress}
            isDark={isDark}
            itemsCount={route.name === "items" ? itemsCount : 0} // Pass itemsCount only for the "Items" tab
            label={label}
            navigation={navigation}
          />
        );
      })}
    </View>
  );
});
