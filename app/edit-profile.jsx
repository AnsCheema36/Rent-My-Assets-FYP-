import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useUser } from "../context/user-context";
import { useTheme } from "../context/theme-context";
import { fetchUserProfile, updateUserProfile } from "../util/api";
import { icons } from "../constants/icons";

const EditProfile = () => {
  const { isDark } = useTheme();
  const { user, updateUser, token } = useUser();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [username, setUsername] = useState(user?.username || "");
  const [profileImage, setProfileImage] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const profile = await fetchUserProfile(user.id, token);
      setProfileImage(profile.profileImage);
      setUsername(profile.username);
    } catch (error) {
      Alert.alert("Error", "Failed to load profile");
    } finally {
      setIsLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Please grant camera roll permissions"
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
        base64: true,
      });

      if (!result.canceled) {
        const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
        setProfileImage(base64Image);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      const updatedProfile = await updateUserProfile(user.id, {
        username,
        profileImage,
      },token);

      updateUser({ ...user, username: updatedProfile.username });

      Alert.alert("Success", "Profile updated successfully", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert("Error", "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className={`flex-1 ${isDark ? "bg-black" : "bg-gray-100"}`}>
      <View className="p-5">
        <View className="flex-row items-center justify-between mb-6 ">
          <TouchableOpacity onPress={() => router.back()}>
            <Image
              source={icons.back}
              style={{
                width: 24,
                height: 24,
                tintColor: isDark ? "#FFFFFF" : "#000000",
              }}
            />
          </TouchableOpacity>

          <Text
            className={`text-2xl font-bold ${
              isDark ? "text-white" : "text-black"
            }`}
          >
            Edit Profile
          </Text>

          <View style={{ width: 24 }} />
        </View>

        <View className="items-center mb-6 ">
          <TouchableOpacity onPress={pickImage}>
            <View className="relative ">
              <Image
                source={profileImage ? { uri: profileImage } : icons.profile}
                style={{ width: 120, height: 120, borderRadius: 60 }}
                defaultSource={icons.profile}
              />

              <View className="absolute bottom-0 right-0 bg-primary p-2 rounded-full">
                <Image
                  source={icons.camera}
                  style={{ width: 20, height: 20, tintColor: "#FFFFFF" }}
                />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View
          className={`p-4 rounded-xl mb-4 ${
            isDark ? "bg-[#1a1a1a]" : "bg-white"
          }`}
        >
          <Text
            className={`text-sm mb-2 ${
              isDark ? "text-gray-400" : "text-gray-500"
            }`}
          >
            Username
          </Text>

          <TextInput
            value={username}
            onChangeText={setUsername}
            placeholder="Enter username"
            placeholderTextColor={isDark ? "#666666" : "#999999"}
            className={`text-lg ${isDark ? "text-white" : "text-black"}`}
          />
        </View>

        <TouchableOpacity
          onPress={handleSave}
          disabled={isLoading}
          className="bg-primary p-4 rounded-xl mt-4"
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-white text-center font-bold text-lg">
              Save Changes
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default EditProfile;
