import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { useTheme } from "../../context/theme-context";
import { useUser } from "../../context/user-context";
import { addItem, fetchCategory } from "../../util/api";
import Spinner from "react-native-loading-spinner-overlay";
import { Header } from "../../components/layout/Header";
import Colors from "../../constants/Colors"; // New: Import Colors

// Form input validation remains unchanged.
const validateForm = (form, selectedCategory, images) => {
  const errors = [];
  if (!form.title.trim()) errors.push("Title is required");
  if (!form.description.trim()) errors.push("Description is required");
  if (!form.price.trim()) errors.push("Price is required");
  if (isNaN(Number(form.price))) errors.push("Price must be a number");
  if (!form.location.trim()) errors.push("Location is required");
  if (!selectedCategory) errors.push("Please select a category");
  if (images.length === 0) errors.push("At least one image is required");
  return errors;
};

// Feature tag component
const FeatureTag = ({ feature, onRemove, isDark }) => (
  <View
    className="flex-row items-center m-1 px-3 py-2 rounded-lg"
    style={{ backgroundColor: isDark ? Colors.dark.card : Colors.light.card }}
  >
    <Text
      className="mr-2"
      style={{ color: isDark ? Colors.dark.text : Colors.light.text }}
    >
      {feature}
    </Text>
    <TouchableOpacity
      onPress={onRemove}
      className="p-1"
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Text style={{ color: Colors.common.error, fontWeight: "bold" }}>×</Text>
    </TouchableOpacity>
  </View>
);

// Form input component
const FormInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  numberOfLines,
  keyboardType,
  isDark,
}) => (
  <View className="mb-4">
    <Text
      className="text-base font-semibold mb-1"
      style={{
        color: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText,
      }}
    >
      {label}
    </Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      multiline={multiline}
      numberOfLines={numberOfLines}
      keyboardType={keyboardType}
      className={`w-full p-3 rounded-lg border ${
        multiline ? "min-h-[100]" : "h-12"
      }`}
      style={{
        backgroundColor: isDark ? Colors.dark.card : Colors.light.background,
        borderColor: isDark ? Colors.dark.border : Colors.light.border,
        color: isDark ? Colors.dark.text : Colors.light.text,
      }}
      placeholderTextColor={
        isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
      }
      textAlignVertical={multiline ? "top" : "center"}
    />
  </View>
);

const CreatePost = () => {
  const { isDark } = useTheme();
  const { user, token } = useUser();

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    location: "",
  });
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [features, setFeatures] = useState([]);
  const [featureInput, setFeatureInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const category = await fetchCategory();
      setCategories(category.filter((i) => i.name !== "All"));
      setError(null);
    } catch (error) {
      setError("Failed to load categories");
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    if (!user || !token) {
      setError("You need to be logged in to create a post");
    } else {
      setError(null);
    }
  }, [user, token]);

  const pickImages = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Please allow access to your photo library to upload images."
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        base64: true,
      });
      if (!result.canceled && result.assets) {
        const convertedImages = await Promise.all(
          result.assets.map(async (asset) => {
            const base64 = await FileSystem.readAsStringAsync(asset.uri, {
              encoding: FileSystem.EncodingType.Base64,
            });
            return `data:image/jpeg;base64,${base64}`;
          })
        );
        setImages((prev) => [...prev, ...convertedImages].slice(0, 5));
      }
    } catch (error) {
      Alert.alert("Error", "Failed to upload images. Please try again.");
      console.error("Error picking images:", error);
    }
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const addFeature = () => {
    if (featureInput.trim() && features.length < 10) {
      setFeatures([...features, featureInput.trim()]);
      setFeatureInput("");
    }
  };

  const handlePost = async () => {
    const validationErrors = validateForm(form, selectedCategory, images);
    if (validationErrors.length > 0) {
      console.error("Validation Error.", validationErrors);
      Alert.alert("Validation Error", validationErrors.join("\n"));
      return;
    }
    try {
      setLoading(true);
      const response = await addItem(
        form,
        selectedCategory,
        features,
        images,
        token
      );
      Alert.alert("Success", response.message || "Item posted successfully", [
        {
          text: "OK",
          onPress: () => {
            setForm({ title: "", description: "", price: "", location: "" });
            setImages([]);
            setFeatures([]);
            setSelectedCategory(null);
            setFeatureInput("");
          },
        },
      ]);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Failed to post item. Please try again later.";
      Alert.alert("Error", errorMessage);
      console.error("Error posting item");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <Spinner
          visible={loading}
          textContent="Creating post..."
          textStyle={{ color: "#FFF" }}
        />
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
      <ScrollView
        className="p-5"
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <Text
          style={{ color: isDark ? Colors.dark.text : Colors.light.text }}
          className="text-2xl font-bold mb-5"
        >
          Create a Post
        </Text>
        {error && (
          <View
            style={{
              backgroundColor: Colors.common.error + "20",
              borderColor: Colors.common.error,
            }}
            className="mb-4 p-3 border rounded"
          >
            <Text style={{ color: Colors.common.error }}>{error}</Text>
          </View>
        )}
        <FormInput
          label="Title"
          value={form.title}
          onChangeText={(text) => setForm({ ...form, title: text })}
          placeholder="Enter title"
          isDark={isDark}
        />
        <FormInput
          label="Description"
          value={form.description}
          onChangeText={(text) => setForm({ ...form, description: text })}
          placeholder="Enter description"
          multiline
          numberOfLines={4}
          isDark={isDark}
        />
        <FormInput
          label="Price"
          value={form.price}
          onChangeText={(text) => setForm({ ...form, price: text })}
          placeholder="Enter price"
          keyboardType="numeric"
          isDark={isDark}
        />
        <FormInput
          label="Location"
          value={form.location}
          onChangeText={(text) => setForm({ ...form, location: text })}
          placeholder="Enter location"
          isDark={isDark}
        />
        <View className="mb-4">
          <Text
            style={{
              color: isDark
                ? Colors.dark.secondaryText
                : Colors.light.secondaryText,
            }}
            className="text-base font-semibold mb-1"
          >
            Category
          </Text>
          <View
            className="rounded-lg border"
            style={{
              backgroundColor: isDark
                ? Colors.dark.card
                : Colors.light.background,
              borderColor: isDark ? Colors.dark.border : Colors.light.border,
            }}
          >
            <Picker
              selectedValue={selectedCategory}
              onValueChange={setSelectedCategory}
              style={{ color: isDark ? Colors.dark.text : Colors.light.text }}
              dropdownIconColor={isDark ? Colors.dark.text : Colors.light.text}
              itemStyle={{
                color: isDark ? Colors.dark.text : Colors.light.text,
              }}
            >
              <Picker.Item label="Select a category" value={null} />
              {categories.map((category) => (
                <Picker.Item
                  key={category._id}
                  label={category.name}
                  value={category._id}
                />
              ))}
            </Picker>
          </View>
        </View>
        <View className="mb-4">
          <Text
            style={{
              color: isDark
                ? Colors.dark.secondaryText
                : Colors.light.secondaryText,
            }}
            className="text-base font-semibold mb-1"
          >
            Features
          </Text>
          <View className="flex-row items-center mb-2">
            <TextInput
              value={featureInput}
              onChangeText={setFeatureInput}
              placeholder="Add a feature"
              className="flex-1 h-12 p-3 rounded-lg border mr-2"
              style={{
                backgroundColor: isDark
                  ? Colors.dark.card
                  : Colors.light.background,
                borderColor: isDark ? Colors.dark.border : Colors.light.border,
                color: isDark ? Colors.dark.text : Colors.light.text,
              }}
              placeholderTextColor={
                isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
              }
              onSubmitEditing={addFeature}
            />
            <TouchableOpacity
              onPress={addFeature}
              className={`h-12 w-12 rounded-lg justify-center items-center ${
                isDark ? "bg-primary-dark" : "bg-primary"
              }`}
            >
              <Text className="text-white text-lg font-semibold">+</Text>
            </TouchableOpacity>
          </View>
          <View className="flex-row flex-wrap">
            {features.map((feature, index) => (
              <FeatureTag
                key={index}
                feature={feature}
                onRemove={() =>
                  setFeatures(features.filter((_, i) => i !== index))
                }
                isDark={isDark}
              />
            ))}
          </View>
        </View>
        <View className="mb-4">
          <Text
            style={{
              color: isDark
                ? Colors.dark.secondaryText
                : Colors.light.secondaryText,
            }}
            className="text-base font-semibold mb-1"
          >
            Images
          </Text>
          <TouchableOpacity
            onPress={pickImages}
            className="w-full rounded-lg border p-4"
            style={{
              backgroundColor: isDark
                ? Colors.dark.card
                : Colors.light.background,
              borderColor: isDark ? Colors.dark.border : Colors.light.border,
            }}
          >
            {images.length > 0 ? (
              <View className="flex-row flex-wrap">
                {images.map((uri, index) => (
                  <View key={index} className="relative m-1">
                    <Image
                      source={{ uri }}
                      className="w-24 h-24 rounded-lg"
                      style={{ resizeMode: "cover" }}
                    />
                    <TouchableOpacity
                      onPress={() => removeImage(index)}
                      className="absolute -top-2 -right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center"
                    >
                      <Text className="text-white font-bold">×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : (
              <Text
                style={{ color: isDark ? Colors.dark.text : Colors.light.text }}
                className="text-lg text-center"
              >
                Tap to upload images (max 5)
              </Text>
            )}
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={handlePost}
          disabled={!user || !token}
          className={`w-full h-12 rounded-lg justify-center items-center mt-5 ${
            !user || !token
              ? "bg-gray-400"
              : isDark
              ? "bg-primary-dark"
              : "bg-primary"
          }`}
        >
          <Text className="text-white text-lg font-semibold">
            {!user || !token ? "Log in to Post" : "Post Item"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default CreatePost;
