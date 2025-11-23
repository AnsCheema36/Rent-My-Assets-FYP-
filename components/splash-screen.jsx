import React, { useEffect } from "react";
import { View, Text } from "react-native";
import { router } from "expo-router";
import { useTheme } from "../context/theme-context";
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withSequence, withTiming, withRepeat, withDelay, Easing, } from "react-native-reanimated";

export default function SplashScreen() {
  const { isDark } = useTheme();
  const logoScale = useSharedValue(0.8);
  const logoOpacity = useSharedValue(1);
  const logoRotate = useSharedValue(0);
  const textProgress = useSharedValue(0);

  useEffect(() => {
    // Logo animation sequence
    logoScale.value = withSequence(
      withTiming(1.2, {
        duration: 600,
        easing: Easing.out(Easing.exp),
      }),
      withRepeat(
        withTiming(1.1, {
          duration: 1000,
          easing: Easing.inOut(Easing.quad),
        }),
        -1,
        true
      )
    );

    logoRotate.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 500 }),
        withTiming(5, { duration: 500 })
      ),
      -1,
      true
    );

    // Text reveal animation
    textProgress.value = withDelay(
      400,
      withTiming(1, { duration: 1200, easing: Easing.out(Easing.exp) })
    );

    const timer = setTimeout(() => {
      logoOpacity.value = withTiming(0, {
        duration: 500,
        easing: Easing.out(Easing.quad),
      });
      router.replace("/(auth)/sign-in");
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: logoScale.value },
      { rotate: `${logoRotate.value}deg` },
    ],
    opacity: logoOpacity.value,
  }));

  const letterStyle = (index) =>
    useAnimatedStyle(() => ({
      opacity: textProgress.value * (index + 1),
      transform: [
        {
          translateY: (1 - textProgress.value) * 50 * (index % 2 ? 1 : -1),
        },
        {
          scale: 0.8 + textProgress.value * 0.2,
        },
      ],
    }));

  return (
    <View
      className={`flex-1 items-center justify-center ${
        isDark ? "bg-dark-background" : "bg-light-background"
      }`}
    >
      <Animated.View
        className="items-center justify-center"
        style={logoStyle}
        entering={FadeIn.duration(800).springify()}
        exiting={FadeOut.duration(500)}
      >
        <View className="w-20 h-20 rounded-2xl bg-primary/20 backdrop-blur-lg items-center justify-center shadow-2xl shadow-primary/50">
          <View className="w-16 h-16 rounded-xl bg-white/10 backdrop-blur-xl items-center justify-center border border-white/20 shadow-xl shadow-primary/60">
            <Animated.View className="w-12 h-12 rounded-xl bg-primary items-center justify-center shadow-lg shadow-primary/80">
              <Text className="text-3xl font-extrabold text-white">R</Text>
            </Animated.View>
          </View>
        </View>
      </Animated.View>

      <View className="mt-5 flex-row">
        {"Rent My Assets".split("").map((char, index) => (
          <Animated.Text
            key={index}
            className={`text-4xl font-bold ${
              index >= 5 ? "text-primary" : isDark ? "text-white" : "text-black"
            }`}
            style={letterStyle(index)}
            entering={FadeIn.delay(200 + index * 50)}
          >
            {char}
          </Animated.Text>
        ))}
      </View>
    </View>
  );
}
