import React, { useState } from "react";
import { View } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { BottomTabBar } from "@/components/layout/BottomTabBar";
import Header from "../../components/layout/Header";
import Sidebar from "../../components/layout/Sidebar";

export default function TabLayout() {
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const router = useRouter();

  const handleNavigate = (screen) => {
    switch (screen) {
      case "home":
        router.push("/(tabs)");
        break;
      case "items":
        router.push("/(tabs)/items");
        break;
      case "create":
        router.push("/(tabs)/create");
        break;
      case "chat":
        router.push("/(tabs)/chat");
        break;
      case "more":
        router.push("/(tabs)/more");
        break;
      default:
        break;
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Sidebar
        isVisible={sidebarVisible}
        onClose={() => setSidebarVisible(false)}
        onNavigate={handleNavigate}
      />
      <Tabs
        screenOptions={{
          header: ({ navigation }) => (
            <Header onMenuPress={() => {}} />
          ),
        }}
        tabBar={(props) => <BottomTabBar {...props} />}
      >
        <Tabs.Screen name="home" options={{ title: "Home" }} />
        <Tabs.Screen name="items" options={{ title: "Items" }} />
        <Tabs.Screen name="create" options={{ title: "Create" }} />
        <Tabs.Screen name="chat" options={{ title: "Chat" }} />
        <Tabs.Screen name="more" options={{ title: "Account" }} />
      </Tabs>
    </View>
  );
}
