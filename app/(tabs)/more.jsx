import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../context/theme-context";
import { icons } from "../../constants/icons";
import { useUser } from "../../context/user-context";
import { fetchUserProfile } from "../../util/api";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";
import {
  User,
  ShoppingBag,
  Heart,
  MapPin,
  CreditCard,
  Bell,
  HelpCircle,
  LogOut,
  Moon,
  FileText,
  Loader,
} from "lucide-react-native";
import Colors from "../../constants/Colors";

const More = () => {
  // Context
  const { isDark, toggleTheme } = useTheme();
  const { user, logout, token } = useUser();
  const router = useRouter();

  // State management
  const [loading, setLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const [profileData, setProfileData] = useState({
    username: user?.username || "",
    profileImage: null,
    email: user?.email || "guest@example.com",
  });

  // Fetch user profile that is currently logged in
  const fetchProfile = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      // Sending token as this request needs to be authenticated
      const profile = await fetchUserProfile(user.id, token);
      setProfileData({
        username: profile.username,
        profileImage: profile.profileImage,
        email: profile.email || user.email || "guest@example.com",
      });
    } catch (error) {
      console.error("Error fetching profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = (screen) => {
    const routes = {
      home: "/(tabs)",
      categories: "/(tabs)/categories",
      cart: "/(tabs)/cart",
      profile: "/(tabs)/profile",
    };
    router.push(routes[screen] || "/(tabs)");
  };

  // Initial fetch of user profile
  useEffect(() => {
    fetchProfile();
  }, []);

  // Fetching user profile on every focus as it might have changed
  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [user])
  );

  // Function to handle logout
  const handleLogout = useCallback(async () => {
    try {
      setLogoutLoading(true);
      await logout();
      router.replace("sign-in");
    } catch (error) {
      console.error("Error logging out");
    } finally {
      setLogoutLoading(false);
    }
  }, [logout, router]);

  // Function to confirm logout action
  const confirmLogout = useCallback(() => {
    Alert.alert("Confirm Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", onPress: handleLogout, style: "destructive" },
    ]);
  }, [handleLogout]);

  // Render menu item function (from the first file)
  const renderMenuItem = (icon, title, onPress, isDestructive = false) => (
    <TouchableOpacity
      className={`flex-row items-center py-4 px-4 mx-4 mb-2 rounded-xl ${
        isDark ? "bg-[#1a1a1a]" : "bg-white"
      }`}
      onPress={onPress}
    >
      {icon}
      <Text
        className={`ml-4 text-base ${
          isDestructive ? "text-red-500" : isDark ? "text-white" : "text-black"
        }`}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );

  // Render menu item with switch
  const renderMenuItemWithSwitch = (icon, title, value, onValueChange) => (
    <View
      className={`flex-row items-center justify-between py-4 px-4 mx-4 mb-2 rounded-xl ${
        isDark ? "bg-[#1a1a1a]" : "bg-white"
      }`}
    >
      <View className="flex-row items-center">
        {icon}
        <Text
          className={`ml-4 text-base ${isDark ? "text-white" : "text-black"}`}
        >
          {title}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{
          false: isDark ? "#404040" : "#D1D5DB",
          true: isDark ? "#3B5998" : "#3B5998",
        }}
        thumbColor={isDark ? "#FFFFFF" : "#FFFFFF"}
        ios_backgroundColor="#3e3e3e"
      />
    </View>
  );

  if (loading || logoutLoading) {
    return (
      <View
        className={`flex-1 items-center justify-center ${
          isDark ? "bg-dark-background" : "bg-light-background"
        }`}
      >
        <Loader
          size={48}
          color={isDark ? Colors.primaryDark : Colors.primaryLight}
        />
        <Text
          className={`mt-4 text-base ${
            isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
          }`}
        >
          {logoutLoading ? "Logging out..." : "Loading profile..."}
        </Text>
      </View>
    );
  }

  const primaryColor = isDark ? "#FFFFFF" : "#50C878";
  const errorColor = "#FF3B30";

  return (
    <View
      className={`flex-1 ${
        isDark ? "bg-dark-background" : "bg-light-background"
      }`}
    >
      <ScrollView className="flex-1">
        <View className="flex-row items-center px-4 py-6">
          <View
            className={`w-20 h-20 rounded-full items-center justify-center ${
              isDark ? "bg-[#1a1a1a]" : "bg-white"
            }`}
          >
            {profileData.profileImage ? (
              <Image
                source={{ uri: profileData.profileImage }}
                className="w-20 h-20 rounded-full"
                onLoadStart={() => setImageLoading(true)}
                onLoadEnd={() => setImageLoading(false)}
                onError={() => setImageLoading(false)}
              />
            ) : (
              <User size={40} color={primaryColor} />
            )}
            {imageLoading && profileData.profileImage && (
              <ActivityIndicator
                className="absolute"
                color={isDark ? "#FFFFFF" : "#000000"}
              />
            )}
          </View>

          <View className="flex-1 ml-4">
            <Text
              className={`text-xl font-bold ${
                isDark ? "text-white" : "text-black"
              }`}
            >
              {profileData.username || "Guest"}
            </Text>
            <Text
              className={`text-sm ${
                isDark ? "text-gray-400" : "text-gray-500"
              }`}
            >
              {profileData.email || "Sign in to access all features"}
            </Text>
          </View>

          {user ? (
            <TouchableOpacity
              className="px-4 py-2 rounded-full bg-[#50C878]"
              onPress={() => router.push("/edit-profile")}
            >
              <Text className="text-white font-semibold">Edit</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              className="px-4 py-2 rounded-full bg-[#50C878]"
              onPress={() => router.push("sign-in")}
            >
              <Text className="text-white font-semibold">Sign In</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Account Section */}
        {user && (
          <View className="mb-6">
            <Text
              className={`text-lg font-bold mx-4 mb-3 ${
                isDark ? "text-white" : "text-black"
              }`}
            >
              My Account
            </Text>

            {renderMenuItem(
              <ShoppingBag size={24} color={primaryColor} />,
              "Orders",
              () => {}
            )}

            {renderMenuItem(
              <Heart size={24} color={primaryColor} />,
              "Wishlist",
              () => router.push("/wishlist")
            )}

            {renderMenuItem(
              <MapPin size={24} color={primaryColor} />,
              "Addresses",
              () => {}
            )}

            {renderMenuItem(
              <CreditCard size={24} color={primaryColor} />,
              "Payment Methods",
              () => {}
            )}
          </View>
        )}

        {/* Settings Section */}
        <View className="mb-6">
          <Text
            className={`text-lg font-bold mx-4 mb-3 ${
              isDark ? "text-white" : "text-black"
            }`}
          >
            Settings
          </Text>

          {renderMenuItemWithSwitch(
            <Moon size={24} color={primaryColor} />,
            "Dark Mode",
            isDark,
            toggleTheme
          )}

          {renderMenuItem(
            <Bell size={24} color={primaryColor} />,
            "Notifications",
            () => router.push("/pages/notifications")
          )}

          {renderMenuItem(
            <HelpCircle size={24} color={primaryColor} />,
            "Help Center",
            () => router.push("/help")
          )}

          {renderMenuItem(
            <FileText size={24} color={primaryColor} />,
            "Terms & Conditions",
            () => router.push("/terms")
          )}
        </View>

        {/* Logout Button */}
        {user && (
          <TouchableOpacity
            className={`flex-row items-center py-4 px-4 mx-4 mb-2 rounded-xl ${
              isDark ? "bg-[#1a1a1a]" : "bg-white"
            }`}
            onPress={confirmLogout}
          >
            <LogOut size={24} color={errorColor} />
            <Text className="ml-4 text-base text-red-500">Logout</Text>
          </TouchableOpacity>
        )}

        <View className="h-20" />
      </ScrollView>
    </View>
  );
};

export default More;
