import { useProfile } from "@/src/hooks/useProfile";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function EditProfileModal() {
  const params = useLocalSearchParams<{ profile?: string }>();
  const { profileData, updateProfileMutation, uploadAvatarMutation } =
    useProfile();

  const [profile, setProfile] = useState<any>(null);
  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    website: "",
    avatar_url: "",
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (params.profile) {
      const parsedProfile = JSON.parse(params.profile);
      setProfile(parsedProfile);
      setFormData({
        full_name: parsedProfile.full_name || "",
        username: parsedProfile.username || "",
        website: parsedProfile.website || "",
        avatar_url: parsedProfile.avatar_url || "",
      });
    } else if (profileData) {
      setProfile(profileData);
      setFormData({
        full_name: profileData.full_name || "",
        username: profileData.username || "",
        website: profileData.website || "",
        avatar_url: profileData.avatar_url || "",
      });
    }
  }, [params.profile, profileData]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled && result.assets[0].uri) {
      await uploadImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri: string) => {
    try {
      setUploading(true);
      if (profileData?.id) {
        const publicUrl = await uploadAvatarMutation.mutateAsync({
          userId: profileData.id,
          uri,
        });
        setFormData((prev) => ({ ...prev, avatar_url: publicUrl }));
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = () => {
    if (!formData.full_name.trim()) {
      Alert.alert("Error", "Full name is required");
      return;
    }

    if (profileData?.id) {
      updateProfileMutation.mutate({
        id: profileData.id,
        data: formData,
      });
    }

    // Navigate back on success
    if (updateProfileMutation.isSuccess) {
      router.back();
    }
  };

  return (
    <View className="flex-1 bg-background pt-8">
      {/* Header */}
      <View className="flex-row items-center justify-between p-6 border-b border-border">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="text" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-text">Edit Profile</Text>
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={updateProfileMutation.isPending}
        >
          {updateProfileMutation.isPending ? (
            <ActivityIndicator size="small" color="primary" />
          ) : (
            <Text className="text-primary font-semibold">Save</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 p-6">
        {/* Avatar Upload */}
        <View className="items-center mb-8">
          <TouchableOpacity onPress={pickImage} disabled={uploading}>
            <View className="relative">
              {formData.avatar_url ? (
                <View className="w-32 h-32 rounded-full overflow-hidden border-4 border-card">
                  <Image
                    source={{ uri: formData.avatar_url }}
                    className="w-full h-full"
                  />
                </View>
              ) : (
                <View className="w-32 h-32 rounded-full bg-secondary-light justify-center items-center border-4 border-card">
                  <Ionicons name="person" size={48} color="text-tertiary" />
                </View>
              )}
              <View className="absolute bottom-0 right-0 bg-primary rounded-full p-3">
                {uploading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Ionicons name="camera" size={20} color="white" />
                )}
              </View>
            </View>
          </TouchableOpacity>
          <Text className="text-text-tertiary mt-4">Tap to change photo</Text>
        </View>

        {/* Form */}
        <View className="space-y-6 gap-y-4">
          <View>
            <Text className="text-text-secondary font-medium mb-2">
              Full Name
            </Text>
            <TextInput
              className="bg-background-secondary rounded-xl px-4 py-3 border border-border text-text"
              value={formData.full_name}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, full_name: text }))
              }
              placeholder="Enter your full name"
              placeholderTextColor="var(--color-text-tertiary)"
            />
          </View>

          <View>
            <Text className="text-text-secondary font-medium mb-2">
              Username
            </Text>
            <TextInput
              className="bg-background-secondary rounded-xl px-4 py-3 border border-border text-text"
              value={formData.username}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, username: text }))
              }
              placeholder="Enter username"
              placeholderTextColor="var(--color-text-tertiary)"
            />
            <Text className="text-text-tertiary text-sm mt-1">
              Minimum 3 characters
            </Text>
          </View>

          <View>
            <Text className="text-text-secondary font-medium mb-2">
              Website
            </Text>
            <TextInput
              className="bg-background-secondary rounded-xl px-4 py-3 border border-border text-text"
              value={formData.website}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, website: text }))
              }
              placeholder="https://example.com"
              placeholderTextColor="var(--color-text-tertiary)"
              keyboardType="url"
              autoCapitalize="none"
            />
          </View>

          {profile && (
            <View className="bg-background-secondary rounded-xl p-4">
              <Text className="text-text-secondary font-medium mb-1">
                Account Role
              </Text>
              <View className="flex-row items-center mt-2">
                <View
                  className={`px-3 py-1 rounded-full ${profile?.role === "admin" ? "bg-error/20" : "bg-primary/20"}`}
                >
                  <Text
                    className={`font-medium ${profile?.role === "admin" ? "text-error" : "text-primary"}`}
                  >
                    {profile?.role?.toUpperCase()}
                  </Text>
                </View>
                <Text className="text-text-tertiary text-sm ml-3">
                  Role cannot be changed
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
