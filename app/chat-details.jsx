import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Image,
  ActivityIndicator,
  Animated,
  Keyboard,
  LayoutAnimation,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/theme-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { icons } from "../constants/icons";
import { fetchChatMessages, sendMessage } from "../util/api";
import { useUser } from "../context/user-context";
import { Dimensions } from "react-native";
import { AlertCircle, Send, ArrowLeft } from "lucide-react-native";
import Colors from "../constants/Colors";

const screenWidth = Dimensions.get("window").width;

const ChatDetails = () => {
  const router = useRouter();
  const { isDark } = useTheme();
  const { chatId } = useLocalSearchParams();
  const [messageInput, setMessageInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const flatListRef = useRef(null);
  const { user, token } = useUser();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  // Load chat messages
  const loadMessages = async (showRefresh = false) => {
    try {
      if (!showRefresh) setLoading(true);
      const messages = await fetchChatMessages(chatId, token);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setChatMessages(messages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [chatId]);

  const handleSendMessage = async () => {
    if (messageInput.trim()) {
      Keyboard.dismiss();
      setSending(true);
      try {
        const userId = user?.id;
        await sendMessage(chatId, userId, messageInput, token);
        const newMessage = {
          _id: Date.now().toString(), // Temporary ID
          sender: { _id: userId, username: user.username },
          text: messageInput,
          timestamp: new Date(),
          chatId,
          status: "sent",
        };
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setChatMessages((prevMessages) => [...prevMessages, newMessage]);
        setMessageInput("");
      } catch (err) {
        console.error("Error sending message:", err);
        // Show error toast here
      } finally {
        setSending(false);
      }
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
    return () => clearTimeout(timeout);
  }, [chatMessages]);

  const renderMessage = ({ item }) => {
    const isOwnMessage = item.sender._id === user?.id;
    return (
      <Animated.View
        style={{ opacity: fadeAnim }}
        className={`flex-row my-2 ${
          isOwnMessage ? "justify-end" : "justify-start"
        }`}
      >
        <View
          className={`px-4 py-2 rounded-2xl max-w-[80%] 
          ${
            isOwnMessage
              ? isDark
                ? "bg-primary-dark"
                : "bg-primary"
              : isDark
              ? "bg-dark-card"
              : "bg-light-card"
          }`}
        >
          <Text
            className={`text-sm ${
              isOwnMessage ? "text-white" : isDark ? "text-white" : "text-black"
            }`}
          >
            {item.text}
          </Text>

          <View className="flex-row items-center justify-end mt-1">
            <Text className="text-xs text-gray-400">
              {new Date(item.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Text>
          </View>
        </View>
      </Animated.View>
    );
  };

  const renderHeader = () => (
    <View
      className={`p-4 border-b flex-row items-center justify-between ${
        isDark
          ? "bg-dark-card border-dark-border"
          : "bg-light-card border-light-border"
      }`}
    >
      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={() => router.back()}
          className="mr-4 p-2 rounded-full active:opacity-70"
        >
          <ArrowLeft size={24} color={isDark ? "#FFFFFF" : "#000000"} />
        </TouchableOpacity>

        <View>
          <Text
            className={`text-lg font-bold ${
              isDark ? "text-primary-dark" : "text-primary-light"
            }`}
          >
            {chatMessages[0]?.sender.username || "Chat"}
          </Text>

          <Text
            className={`text-sm ${
              isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
            }`}
          >
            Active now
          </Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View
        className={`flex-1 ${
          isDark ? "bg-dark-background" : "bg-light-background"
        }`}
      >
        {renderHeader()}
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator
            size="large"
            color={isDark ? "#FFFFFF" : "#000000"}
          />

          <Text
            className={`mt-4 ${
              isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
            }`}
          >
            Loading messages...
          </Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View
        className={`flex-1 ${
          isDark ? "bg-dark-background" : "bg-light-background"
        }`}
      >
        {renderHeader()}
        <View className="flex-1 justify-center items-center px-4">
          <AlertCircle size={48} color={isDark ? "#EF4444" : "#DC2626"} />

          <Text
            className={`text-lg mt-4 text-center ${
              isDark ? "text-red-400" : "text-red-600"
            }`}
          >
            {error}
          </Text>

          <TouchableOpacity
            className={`mt-4 px-6 py-3 rounded-lg ${
              isDark ? "bg-primary-dark" : "bg-primary"
            }`}
            onPress={() => loadMessages()}
          >
            <Text className="text-white font-semibold">Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View
      className={`flex-1 ${
        isDark ? "bg-dark-background" : "bg-light-background"
      }`}
    >
      {renderHeader()}

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={chatMessages}
          keyExtractor={(item) => item._id}
          renderItem={renderMessage}
          contentContainerStyle={{
            padding: 10,
            paddingBottom: 20,
            flexGrow: 1,
            justifyContent: chatMessages.length === 0 ? "center" : "flex-end",
          }}
          onRefresh={() => {
            setIsRefreshing(true);
            loadMessages(true);
          }}
          refreshing={isRefreshing}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center px-4">
              <Image
                source={icons.empty}
                className="w-24 h-24 mb-4"
                style={{
                  tintColor: isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText,
                }}
              />
              <Text
                className={`text-xl font-semibold mb-2 ${
                  isDark ? "text-primary-dark" : "text-primary-light"
                }`}
              >
                No Messages Yet
              </Text>
              <Text
                className={`text-sm ${
                  isDark
                    ? "text-dark-secondary-text"
                    : "text-light-secondary-text"
                } text-center`}
              >
                Start the conversation by typing a message below.
              </Text>
            </View>
          }
        />

        <View
          className={`flex-row items-center p-4 border-t ${
            isDark
              ? "bg-dark-card border-dark-border"
              : "bg-light-card border-light-border"
          }`}
          style={{
            paddingBottom: Platform.OS === "ios" ? 20 : 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 3,
            elevation: 5,
          }}
        >
          <TextInput
            value={messageInput}
            onChangeText={setMessageInput}
            placeholder="Type a message..."
            placeholderTextColor={
              isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
            }
            className={`flex-1 px-4 py-3 rounded-2xl mr-2 ${
              isDark
                ? "bg-dark-background text-dark-secondary-text"
                : "bg-light-background text-light-secondary-text"
            }`}
            multiline
            maxHeight={100}
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.1,
              shadowRadius: 2,
              elevation: 2,
            }}
          />
          <TouchableOpacity
            onPress={handleSendMessage}
            disabled={sending || !messageInput.trim()}
            className={`p-3 rounded-full ${
              isDark ? "bg-primary-dark" : "bg-primary"
            } ${!messageInput.trim() || sending ? "opacity-50" : ""}`}
          >
            {sending ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Send size={20} color="white" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default ChatDetails;
