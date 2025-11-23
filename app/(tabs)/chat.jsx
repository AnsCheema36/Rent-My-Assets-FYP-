import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/context/theme-context";
import { useUser } from "@/context/user-context";
import { fetchChats } from "@/util/api";
import { useFocusEffect, useRouter } from "expo-router";
import Colors from "../../constants/Colors";
import { icons } from "../../constants/icons";
import { Loader } from "lucide-react-native";

const screenWidth = Dimensions.get("window").width;

// ChatItem component remains mostly unchanged but with updated colors:
const ChatItem = ({ chat, user, isDark, onPress }) => {
  const otherParticipant = chat.participants?.find((p) => p._id !== user?.id);
  const messageTime = chat.lastMessageTimestamp
    ? new Date(chat.lastMessageTimestamp)
    : null;

  return (
    <TouchableOpacity
      className={`flex-row items-center p-4 rounded-lg mb-2 border shadow-sm active:opacity-80`}
      style={{
        backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
        borderColor: isDark ? Colors.dark.border : Colors.light.border,
      }}
      onPress={onPress}
    >
      {otherParticipant?.profileImage ? (
        <Image
          source={{ uri: otherParticipant.profileImage }}
          className="w-12 h-12 rounded-full"
          style={{ backgroundColor: Colors.light.card }}
        />
      ) : (
        <Image
          source={icons.profile} // fallback image if needed
          className="w-12 h-12 rounded-full"
          style={{
            tintColor: isDark ? Colors.dark.text : Colors.light.text,
            backgroundColor: Colors.light.card,
          }}
        />
      )}

      <View className="flex-1 ml-4">
        <Text
          className="font-bold text-base"
          style={{ color: isDark ? Colors.dark.text : Colors.light.text }}
          numberOfLines={1}
        >
          {otherParticipant?.username || "Unknown User"}
        </Text>
        <Text
          className="text-sm mt-1"
          style={{
            color: isDark
              ? Colors.dark.secondaryText
              : Colors.light.secondaryText,
          }}
          numberOfLines={1}
        >
          {chat.lastMessage || "No messages yet"}
        </Text>
      </View>

      <View className="items-end ml-2">
        {messageTime && (
          <Text
            className="text-xs"
            style={{
              color: isDark
                ? Colors.dark.secondaryText
                : Colors.light.secondaryText,
            }}
          >
            {messageTime.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        )}
        {chat.unreadCount > 0 && (
          <View
            className="min-w-5 h-5 rounded-full justify-center items-center mt-1 px-2"
            style={{
              backgroundColor: isDark ? Colors.primaryDark : Colors.primary,
            }}
          >
            <Text className="text-white text-xs">{chat.unreadCount}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

// EmptyState component with updated colors:
const EmptyState = ({ isDark, isError, errorMessage }) => (
  <View className="flex-1 items-center justify-center mt-10 px-4">
    <Image
      source={isError ? icons.error : icons.empty}
      className="w-20 h-20 mb-4"
      style={{
        tintColor: isDark
          ? Colors.dark.secondaryText
          : Colors.light.secondaryText,
      }}
    />
    <Text
      className="text-lg text-center"
      style={{ color: isDark ? Colors.dark.text : Colors.light.text }}
    >
      {isError ? "Something went wrong" : "No conversations found"}
    </Text>
    <Text
      className="text-sm text-center mt-2"
      style={{
        color: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText,
      }}
    >
      {isError
        ? errorMessage
        : "Start a conversation by contacting a renter or buyer!"}
    </Text>
  </View>
);

const Chat = () => {
  const { user, token } = useUser();
  const { isDark } = useTheme();
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [chats, setChats] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter chats based on search query
  const filteredChats = chats.filter((chat) => {
    const otherParticipant = chat.participants?.find((p) => p._id !== user?.id);
    return otherParticipant?.username
      ?.toLowerCase()
      .includes(search.toLowerCase());
  });

  const loadChats = async (showLoadingIndicator = true) => {
    if (!user?.id) {
      setChats([]);
      setLoading(false);
      return;
    }
    if (showLoadingIndicator) {
      setLoading(true);
    }
    try {
      const fetchedChats = await fetchChats(user.id, token);
      setChats(fetchedChats || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching chats.", err);
      setError(err.message || "Failed to load conversations");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadChats();
    }
  }, [user?.id]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadChats(false);
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      loadChats();
    }, [user])
  );

  if (loading) {
    return (
      <View
        style={{
          backgroundColor: isDark
            ? Colors.dark.background
            : Colors.light.background,
        }}
        className="flex-1 justify-center items-center"
      >
        <Loader
          size={48}
          color={isDark ? Colors.primaryDark : Colors.primaryLight}
        />
        <Text
          style={{
            marginTop: 16,
            color: isDark
              ? Colors.dark.secondaryText
              : Colors.light.secondaryText,
          }}
        >
          Loading messages...
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{
        backgroundColor: isDark
          ? Colors.dark.background
          : Colors.light.background,
      }}
      className="flex-1"
    >
      <View className="p-4 flex-1">
        <View
          className="flex-row items-center rounded-lg p-3 border shadow-sm mb-4"
          style={{
            backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
            borderColor: isDark ? Colors.dark.border : Colors.light.border,
          }}
        >
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search conversations"
            placeholderTextColor={isDark ? "#64748B" : "#94A3B8"}
            className="flex-1"
            style={{ color: isDark ? Colors.dark.text : Colors.light.text }}
            returnKeyType="search"
          />
          <TouchableOpacity className="ml-2 p-2">
            <Image
              source={icons.searchblack}
              style={{
                width: screenWidth * 0.05,
                height: screenWidth * 0.05,
                tintColor: isDark ? Colors.dark.text : Colors.light.text,
              }}
            />
          </TouchableOpacity>
        </View>

        <FlatList
          data={filteredChats}
          keyExtractor={(item) => item._id || Math.random().toString()}
          renderItem={({ item }) => (
            <ChatItem
              chat={item}
              user={user}
              isDark={isDark}
              onPress={() => router.push(`/chat-details?chatId=${item._id}`)}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[isDark ? Colors.dark.text : Colors.light.text]}
              tintColor={isDark ? Colors.dark.text : Colors.light.text}
            />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          ListEmptyComponent={
            <EmptyState
              isDark={isDark}
              isError={!!error}
              errorMessage={error}
            />
          }
        />
      </View>
    </View>
  );
};

export default Chat;
