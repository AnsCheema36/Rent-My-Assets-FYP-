import { router } from "expo-router";
import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, Pressable, Dimensions, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useUser } from "../../context/user-context";
import { loginUser } from "../../util/api";
import { Eye, EyeOff, Mail, Lock, ArrowLeft, Loader} from "lucide-react-native";
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSequence, withDelay, interpolateColor, Easing, FadeIn, FadeInDown, FadeInUp} from "react-native-reanimated";
import Colors from "../../constants/Colors";
import SocialAuthButton from "@/components/ui/SocialAuthButton";
import OrDivider from "../../components/ui/OrDivider";
import { useTheme } from "../../context/theme-context";

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

const SignIn = () => {
  const { isDark } = useTheme();

  // State management
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Animation values
  const emailFocus = useSharedValue(0);
  const passwordFocus = useSharedValue(0);
  const buttonScale = useSharedValue(1);
  const logoScale = useSharedValue(1);
  const logoRotate = useSharedValue(0);

  // Context
  const { updateUser, updateToken } = useUser();

  // Logo animation
  useEffect(() => {
    logoScale.value = withSequence(
      withTiming(1.2, { duration: 400, easing: Easing.out(Easing.exp) }),
      withTiming(1, { duration: 300, easing: Easing.inOut(Easing.quad) })
    );

    logoRotate.value = withSequence(
      withTiming(0.05, { duration: 200 }),
      withTiming(-0.05, { duration: 200 }),
      withTiming(0, { duration: 200 })
    );

    const intervalId = setInterval(() => {
      logoScale.value = withSequence(
        withTiming(1.05, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) })
      );
    }, 3000);

    return () => clearInterval(intervalId);
  }, []);

  // Check if user is already logged in
  useEffect(() => {
    checkLoggedIn();
  }, []);

  const checkLoggedIn = async () => {
    setIsLoading(true);

    try {
      const token = await AsyncStorage.getItem("authToken");

      if (token) {
        const isExpired = isTokenExpired(token);

        if (isExpired) {
          await AsyncStorage.removeItem("authToken");
        } else {
          router.replace("/home"); 
        }
      }
    } catch (error) {
      setEmailError("Failed to check login status");
      console.error("Error checking login status:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Check if token is expired
  const isTokenExpired = (token) => {
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(atob(base64));

      const currentTime = Math.floor(Date.now() / 1000);

      return payload.exp < currentTime;
    } catch (error) {
      console.error("Error decoding token:", error);
      // If we can't decode the token, consider it expired for safety
      return true;
    }
  };

  // Validate email
  const validateEmail = (text) => {
    setEmail(text);

    if (!text.trim()) {
      setEmailError("Email is required");
      return false;
    } else if (!/^\S+@\S+\.\S+$/.test(text)) {
      setEmailError("Please enter a valid email address");
      return false;
    } else {
      setEmailError("");
      return true;
    }
  };

  // Validate password
  const validatePassword = (text) => {
    setPassword(text);

    if (!text.trim()) {
      setPasswordError("Password is required");
      return false;
    } else if (text.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      return false;
    } else {
      setPasswordError("");
      return true;
    }
  };

  // Handle login
  const handleLogin = async () => {
    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);

    if (!isEmailValid || !isPasswordValid) {
      buttonScale.value = withSequence(
        withTiming(1.05, { duration: 100 }),
        withTiming(0.95, { duration: 100 }),
        withTiming(1.05, { duration: 100 }),
        withTiming(0.95, { duration: 100 }),
        withTiming(1, { duration: 100 })
      );
      return;
    }

    setIsAuthenticating(true);

    try {
      const data = await loginUser({ email, password });

      // Update user context and token
      updateUser({ username: data.username, email: email, id: data.id });
      updateToken(data.token);

      console.log("Sign in successful");
      router.replace("/home");
    } catch (error) {
      console.error("Error signing in");
      setEmailError(
        error.response?.data?.message || "Failed to sign in. Please try again."
      );
    } finally {
      setIsAuthenticating(false);
    }
  };

  // Handle social login
  const handleSocialLogin = (provider) => {
    setIsAuthenticating(true);

    // Implement your social login logic here
    // This is just a placeholder
    setTimeout(() => {
      setIsAuthenticating(false);
      router.replace("/home");
    }, 1500);
  };
  
  const navigateToSignup = () => {
    router.push("sign-up");
  };

  const navigateToForgotPassword = () => {
    router.push("/forgot-password");
  };

  const goBack = () => {
    router.back();
  };

  // Animated styles
  const emailContainerStyle = useAnimatedStyle(() => {
    return {
      borderColor: interpolateColor(
        emailFocus.value,
        [0, 1],
        [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
      ),
      borderWidth: 1,
      backgroundColor: isDark
        ? Colors.dark.inputBackground
        : Colors.light.inputBackground,
      transform: [
        {
          scale: withTiming(emailError ? 1.02 : 1, { duration: 200 }),
        },
      ],
    };
  });

  const passwordContainerStyle = useAnimatedStyle(() => {
    return {
      borderColor: interpolateColor(
        passwordFocus.value,
        [0, 1],
        [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
      ),
      borderWidth: 1,
      backgroundColor: isDark
        ? Colors.dark.inputBackground
        : Colors.light.inputBackground,
      transform: [
        {
          scale: withTiming(passwordError ? 1.02 : 1, { duration: 200 }),
        },
      ],
    };
  });

  const buttonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
      backgroundColor: isAuthenticating ? Colors.primaryDark : Colors.primary,
    };
  });

  const logoStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: logoScale.value },
        { rotate: `${logoRotate.value}rad` },
      ],
    };
  });

  if (isLoading) {
    return (
      <View
        className={`flex-1 items-center justify-center ${
          isDark ? "bg-dark-background" : "bg-light-background"
        }`}
      >
        <Loader size={48} color={Colors.primary} />
        <Text
          className={`mt-4 ${isDark ? "text-dark-text" : "text-light-text"}`}
        >
          Loading...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 w-[95%] mx-auto"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
    >
      <ScrollView
        className="flex-grow py-6 pb-10"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          className="flex-row items-center mb-6"
          entering={FadeIn.delay(200).duration(500)}
        >
          <TouchableOpacity
            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              isDark ? "bg-dark-card" : "bg-light-card"
            }`}
            onPress={goBack}
          >
            <ArrowLeft
              size={20}
              color={isDark ? Colors.dark.text : Colors.light.text}
            />
          </TouchableOpacity>
        </Animated.View>

        <Animated.View
          className="items-center mb-8"
          style={logoStyle}
          entering={FadeInDown.delay(200).duration(800).springify()}
        >
          <View className="w-20 h-20 rounded-3xl bg-primary/10 items-center justify-center mb-3">
            <View className="w-16 h-16 rounded-2xl bg-primary-dark items-center justify-center shadow-lg shadow-primary">
              <View className="w-12 h-12 rounded-xl bg-primary items-center justify-center">
                <Text className="text-4xl font-extrabold text-white">R</Text>
              </View>
            </View>
          </View>
          <View className="flex-row">
            <Text
              className={`text-2xl font-bold ${
                isDark ? "text-white" : "text-black"
              }`}
            >
              Rent My
            </Text>
            <Text className="text-2xl font-bold text-primary"> Assets</Text>
          </View>
        </Animated.View>

        <Animated.Text
          className={`text-3xl font-bold text-center ${
            isDark ? "text-dark-text" : "text-light-text"
          }`}
          entering={FadeInUp.delay(400).duration(800).springify()}
        >
          Welcome Back!
        </Animated.Text>
        <Animated.Text
          className={`text-lg mt-2 text-center ${
            isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
          }`}
          entering={FadeInUp.delay(500).duration(800).springify()}
        >
          Sign in to your account to continue
        </Animated.Text>

        <Animated.View
          className="px-6 mt-8"
          entering={FadeInUp.delay(600).duration(1000).springify()}
        >
          <View className="mb-5">
            <Text
              className={`text-lg font-semibold mb-2 ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Email
            </Text>
            <Animated.View
              className="flex-row items-center rounded-xl px-4 h-16"
              style={[
                emailContainerStyle,
                {
                  borderColor: isDark
                    ? Colors.dark.border
                    : Colors.light.border,
                },
              ]}
            >
              <Mail
                size={20}
                color={
                  emailFocused
                    ? Colors.primary
                    : isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                className="mr-3"
              />

              <AnimatedTextInput
                className={`flex-1 text-lg h-full placeholder:ml-3 placeholder:mb-1.5 ${
                  isDark ? "text-dark-text" : "text-light-text"
                }`}
                placeholder="Enter your Email address"
                placeholderTextColor={
                  isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                value={email}
                onChangeText={validateEmail}
                keyboardType="email-address"
                onFocus={() => {
                  setEmailFocused(true);
                  emailFocus.value = withTiming(1, { duration: 200 });
                }}
                onBlur={() => {
                  setEmailFocused(false);
                  emailFocus.value = withTiming(0, { duration: 200 });
                  validateEmail(email);
                }}
              />
              {email.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    setEmail("");
                    setEmailError("");
                  }}
                  className="p-1"
                >
                  <View className="w-6 h-6 rounded-full bg-gray-700 items-center justify-center">
                    <Text className="text-sm font-bold text-center text-white">
                      X
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            </Animated.View>
            {emailError ? (
              <Animated.Text
                className="text-xs text-common-error mt-1 ml-1"
                entering={FadeIn.duration(300)}
              >
                {emailError}
              </Animated.Text>
            ) : null}
          </View>
          <View className="mb-5">
            <Text
              className={`text-lg font-semibold mb-2 ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Password
            </Text>
            <Animated.View
              className="flex-row items-center rounded-xl px-4 h-16"
              style={[
                passwordContainerStyle,
                {
                  borderColor: isDark
                    ? Colors.dark.border
                    : Colors.light.border,
                },
              ]}
            >
              <Lock
                size={20}
                color={
                  passwordFocused
                    ? Colors.primary
                    : isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                className="mr-3"
              />
              <AnimatedTextInput
                className={`flex-1 text-lg h-full placeholder:ml-3 placeholder:mb-1.5 ${
                  isDark ? "text-dark-text" : "text-light-text"
                }`}
                placeholder="Enter your password"
                placeholderTextColor={
                  isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                value={password}
                onChangeText={validatePassword}
                secureTextEntry={!showPassword}
                onFocus={() => {
                  setPasswordFocused(true);
                  passwordFocus.value = withTiming(1, { duration: 200 });
                }}
                onBlur={() => {
                  setPasswordFocused(false);
                  passwordFocus.value = withTiming(0, { duration: 200 });
                  validatePassword(password);
                }}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                className="p-1"
              >
                {showPassword ? (
                  <EyeOff
                    size={20}
                    color={
                      isDark
                        ? Colors.dark.secondaryText
                        : Colors.light.secondaryText
                    }
                  />
                ) : (
                  <Eye
                    size={20}
                    color={
                      isDark
                        ? Colors.dark.secondaryText
                        : Colors.light.secondaryText
                    }
                  />
                )}
              </TouchableOpacity>
            </Animated.View>
            {passwordError ? (
              <Animated.Text
                className="text-xs text-common-error mt-1 ml-1"
                entering={FadeIn.duration(300)}
              >
                {passwordError}
              </Animated.Text>
            ) : null}
          </View>

          <AnimatedTouchableOpacity
            className="items-end mb-6"
            entering={FadeInUp.delay(600).duration(800)}
            onPress={navigateToForgotPassword}
          >
            <Text className="text-primary text-md font-semibold">
              Forgot Password?
            </Text>
          </AnimatedTouchableOpacity>

          <Animated.View
            entering={FadeInUp.delay(700).duration(800).springify()}
          >
            <AnimatedPressable
              className="h-16 rounded-xl items-center justify-center mb-6"
              style={buttonStyle}
              onPress={handleLogin}
              disabled={isAuthenticating}
              onPressIn={() => {
                buttonScale.value = withTiming(0.95, { duration: 100 });
              }}
              onPressOut={() => {
                buttonScale.value = withTiming(1, { duration: 100 });
              }}
            >
              {isAuthenticating ? (
                <View className="flex-row items-center space-x-2">
                  <ActivityIndicator color="white" size="small" />
                  <Text className="text-common-white text-lg font-semibold ml-2">
                    Signing in...
                  </Text>
                </View>
              ) : (
                <Text className="text-common-white text-lg font-semibold">
                  Sign In
                </Text>
              )}
            </AnimatedPressable>
          </Animated.View>

          <OrDivider delay={750} />

          <Animated.View
            className="w-full mb-6"
            entering={FadeInUp.delay(800).duration(800).springify()}
          >
            <SocialAuthButton
              provider="google"
              onPress={() => handleSocialLogin("google")}
              delay={850}
            />
            <SocialAuthButton
              provider="facebook"
              onPress={() => handleSocialLogin("facebook")}
              delay={900}
            />
            {Platform.OS === "ios" && (
              <SocialAuthButton
                provider="apple"
                onPress={() => handleSocialLogin("apple")}
                delay={950}
              />
            )}
          </Animated.View>

          <Animated.View
            className="flex-row items-center justify-center mb-20"
            entering={FadeInUp.delay(1000).duration(800).springify()}
          >
            <Text
              className={`text-base mr-1 ${
                isDark
                  ? "text-dark-secondary-text"
                  : "text-light-secondary-text"
              }`}
            >
              Don't have an account?
            </Text>
            <TouchableOpacity onPress={navigateToSignup}>
              <Text className="text-base text-primary font-semibold">
                Sign Up
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SignIn;
