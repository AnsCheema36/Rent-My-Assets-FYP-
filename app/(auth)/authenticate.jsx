import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Image, ActivityIndicator, Animated, Platform } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useTheme } from "../../context/theme-context";
import Colors from "../../constants/Colors";
import { checkCard, compareFace } from "../../util/api";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

export default function Authenticate() {
  const { isDark } = useTheme();
  const [image, setImage] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState(null);
  const [faceResult, setFaceResult] = useState(null);
  const [error, setError] = useState("");
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    if (faceResult && faceResult.is_match === 'True') {
      setTimeout(() => {
        router.replace("/sign-in");
      }, 1000);
    }
  }, [faceResult]);

  const pickImage = async () => {
    setError("");
    setResult(null);
    let permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      setError("Permission to access gallery is required!");
      return;
    }
    let pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!pickerResult.cancelled && pickerResult.assets && pickerResult.assets.length > 0) {
      setImage(pickerResult.assets[0].uri);
    }
  };

  const handleCheckCard = async () => {
    if (!image) {
      setError("Please upload an image of your CNIC.");
      return;
    }
    setIsChecking(true);
    setError("");
    setResult(null);
    try {
      const response = await checkCard(image);
      setResult(response.is_cnic);
    } catch (e) {
      setError("Failed to verify CNIC. Please try again.");
    } finally {
      setIsChecking(false);
    }
  };

  const handleOpenCamera = async () => {
    setError("");
    setFaceResult(null);
    let permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      setError("Permission to access camera is required!");
      return;
    }
    let cameraResult = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!cameraResult.cancelled && cameraResult.assets && cameraResult.assets.length > 0) {
      setPhoto(cameraResult.assets[0].uri);
      try {
        setIsChecking(true);
        const response = await compareFace(image, cameraResult.assets[0].uri);
        setFaceResult(response);
      } catch (e) {
        setError("Failed to compare faces. Please try again.");
      } finally {
        setIsChecking(false);
      }
    }
  };

  return (
    <Animated.View
      style={{
        flex: 1,
        backgroundColor: isDark ? Colors.dark.background : Colors.light.background,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
      }}
    >
      <View style={{ flex: 1, padding: 20, justifyContent: "center", alignItems: "center" }}>
        <View style={{
          backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
          borderRadius: 20,
          padding: 24,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 5,
          width: "100%",
          maxWidth: 400,
          alignItems: "center",
        }}>
          <Text style={{
            fontSize: 28,
            fontWeight: "700",
            color: isDark ? Colors.dark.text : Colors.light.text,
            marginBottom: 20,
            textAlign: "center",
          }}>
            Verify Your Identity
          </Text>
          <Text style={{
            fontSize: 16,
            color: isDark ? Colors.dark.text : Colors.light.text,
            marginBottom: 24,
            textAlign: "center",
          }}>
            Upload your CNIC and verify your face to proceed
          </Text>

          <TouchableOpacity
            onPress={pickImage}
            style={{
              flexDirection: "row",
              backgroundColor: Colors.primary,
              paddingVertical: 14,
              paddingHorizontal: 20,
              borderRadius: 12,
              marginBottom: 20,
              alignItems: "center",
              width: "100%",
              justifyContent: "center",
            }}
            disabled={isChecking}
          >
            <Ionicons
              name={image ? "refresh" : "image"}
              size={20}
              color={Colors.common.white}
              style={{ marginRight: 8 }}
            />
            <Text style={{ color: Colors.common.white, fontWeight: "600", fontSize: 16 }}>
              {image ? "Change CNIC Image" : "Upload CNIC Image"}
            </Text>
          </TouchableOpacity>

          {image && (
            <Image
              source={{ uri: image }}
              style={{
                width: 240,
                height: 150,
                borderRadius: 12,
                marginBottom: 20,
                borderWidth: 1,
                borderColor: isDark ? Colors.dark.border : Colors.light.border,
              }}
              resizeMode="contain"
            />
          )}

          <TouchableOpacity
            onPress={handleCheckCard}
            style={{
              flexDirection: "row",
              backgroundColor: isChecking ? Colors.primaryDark : Colors.primaryDark,
              paddingVertical: 14,
              paddingHorizontal: 20,
              borderRadius: 12,
              marginBottom: 20,
              alignItems: "center",
              width: "100%",
              justifyContent: "center",
              opacity: isChecking ? 0.7 : 1,
            }}
            disabled={isChecking}
          >
            {isChecking ? (
              <ActivityIndicator color={Colors.common.white} style={{ marginRight: 8 }} />
            ) : (
              <Ionicons name="checkmark-circle" size={20} color={Colors.common.white} style={{ marginRight: 8 }} />
            )}
            <Text style={{ color: Colors.common.white, fontWeight: "600", fontSize: 16 }}>
              Verify CNIC
            </Text>
          </TouchableOpacity>

          {result === true && (
            <TouchableOpacity
              onPress={handleOpenCamera}
              style={{
                flexDirection: "row",
                backgroundColor: Colors.primary,
                paddingVertical: 14,
                paddingHorizontal: 20,
                borderRadius: 12,
                marginBottom: 20,
                alignItems: "center",
                width: "100%",
                justifyContent: "center",
              }}
              disabled={isChecking}
            >
              <Ionicons name="camera" size={20} color={Colors.common.white} style={{ marginRight: 8 }} />
              <Text style={{ color: Colors.common.white, fontWeight: "600", fontSize: 16 }}>
                Verify Face
              </Text>
            </TouchableOpacity>
          )}

          {photo && (
            <Image
              source={{ uri: photo }}
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                marginBottom: 20,
                borderWidth: 2,
                borderColor: Colors.primary,
              }}
              resizeMode="cover"
            />
          )}

          {faceResult && (
            <View style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: faceResult.is_match === 'True' ? Colors.common.success + "20" : Colors.common.error + "20",
              padding: 12,
              borderRadius: 10,
              width: "100%",
              justifyContent: "center",
            }}>
              <Ionicons
                name={faceResult.is_match === 'True' ? "checkmark-circle" : "close-circle"}
                size={24}
                color={faceResult.is_match === 'True' ? Colors.common.success : Colors.common.error}
                style={{ marginRight: 8 }}
              />
              <Text style={{
                color: faceResult.is_match === 'True' ? Colors.common.success : Colors.common.error,
                fontWeight: "600",
                fontSize: 16,
                textAlign: "center",
              }}>
                {faceResult.is_match === 'True' ? "Face Matched! Redirecting..." : "Face does not match the CNIC."}
              </Text>
            </View>
          )}

          {result === false && (
            <View style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: Colors.common.error + "20",
              padding: 12,
              borderRadius: 10,
              width: "100%",
              justifyContent: "center",
            }}>
              <Ionicons name="close-circle" size={24} color={Colors.common.error} style={{ marginRight: 8 }} />
              <Text style={{ color: Colors.common.error, fontWeight: "600", fontSize: 16 }}>
                No valid CNIC detected.
              </Text>
            </View>
          )}

          {error && (
            <View style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: Colors.common.error + "20",
              padding: 12,
              borderRadius: 10,
              marginTop: 12,
              width: "100%",
              justifyContent: "center",
            }}>
              <Ionicons name="alert-circle" size={24} color={Colors.common.error} style={{ marginRight: 8 }} />
              <Text style={{ color: Colors.common.error, fontSize: 14, textAlign: "center" }}>
                {error}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
}