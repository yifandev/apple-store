import ThemeToggle from "@/src/components/ThemeToggle";
import { useProfile } from "@/src/hooks/useProfile";
import { useTheme } from "@/src/providers/ThemeProvider";
import { Address } from "@/src/types";
import { formatDate } from "@/src/utils/format";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileScreen() {
  const {
    profileData,
    isLoading,
    refetch,
    signOutMutation,
    deleteAddressMutation,
  } = useProfile();

  const { theme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleEditAddress = (address: Address) => {
    router.push({
      pathname: "/address-modal",
      params: { address: JSON.stringify(address) },
    });
  };

  const handleAddAddress = () => {
    router.push("/address-modal");
  };

  const handleDeleteAddress = (addressId: string) => {
    Alert.alert(
      "Delete Address",
      "Are you sure you want to delete this address?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteAddressMutation.mutate(addressId),
        },
      ],
    );
  };

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: () => {
          signOutMutation.mutate();
          router.replace("/login");
        },
      },
    ]);
  };

  if (isLoading && !profileData) {
    return (
      <View className="flex-1 bg-background justify-center items-center">
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  const safeFormatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return "N/A";
    try {
      return formatDate(new Date(dateString));
    } catch {
      return "N/A";
    }
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="px-4"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Profile Info Card */}
        <View className="bg-card rounded-2xl p-6 shadow-lg border border-card-border mt-4">
          <View className="flex-row items-center">
            <View className="relative">
              {profileData?.avatar_url ? (
                <Image
                  source={{ uri: profileData.avatar_url }}
                  className="w-20 h-20 rounded-full"
                />
              ) : (
                <View className="w-20 h-20 rounded-full bg-secondary-light justify-center items-center">
                  <Text className="text-3xl font-bold text-text-secondary">
                    {profileData?.full_name?.[0]?.toUpperCase() || "U"}
                  </Text>
                </View>
              )}
              <TouchableOpacity
                onPress={() => {
                  if (profileData) {
                    router.push({
                      pathname: "/edit-modal",
                      params: { profile: JSON.stringify(profileData) },
                    });
                  }
                }}
                className="absolute bottom-0 right-0 bg-primary rounded-full p-2"
              >
                <Ionicons name="camera" size={16} color="white" />
              </TouchableOpacity>
            </View>

            <View className="ml-6 flex-1">
              <Text className="text-2xl font-bold text-text">
                {profileData?.full_name || "User"}
              </Text>
              <Text className="text-text-secondary text-base mt-1">
                {profileData?.username || "No username"}
              </Text>

              <View className="flex-row items-center mt-3">
                <View
                  className={`px-3 py-1 rounded-full ${
                    profileData?.role === "admin"
                      ? "bg-error/10"
                      : "bg-primary/10"
                  }`}
                >
                  <Text
                    className={`font-medium text-sm ${
                      profileData?.role === "admin"
                        ? "text-error"
                        : "text-primary"
                    }`}
                  >
                    {profileData?.role?.toUpperCase() || "CUSTOMER"}
                  </Text>
                </View>
                {profileData?.website && (
                  <TouchableOpacity className="ml-3 flex-row items-center">
                    <Ionicons name="link" size={16} color="#007AFF" />
                    <Text className="text-primary text-sm ml-1">Website</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>

          <View className="flex-row justify-between mt-6 pt-6 border-t border-border-light">
            <View className="items-center">
              <Text className="text-text-tertiary text-sm">Member Since</Text>
              <Text className="font-semibold text-text mt-1">
                {safeFormatDate(profileData?.created_at)}
              </Text>
            </View>
            <View className="items-center">
              <Text className="text-text-tertiary text-sm">Last Updated</Text>
              <Text className="font-semibold text-text mt-1">
                {safeFormatDate(profileData?.updated_at)}
              </Text>
            </View>
            <View className="items-center">
              <Text className="text-text-tertiary text-sm">Status</Text>
              <View className="flex-row items-center mt-1">
                <View className="w-2 h-2 bg-success rounded-full mr-2" />
                <Text className="font-semibold text-text">Active</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Addresses Section */}
        <View className="mb-8 mt-8">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-xl font-bold text-text">My Addresses</Text>
            <TouchableOpacity
              onPress={handleAddAddress}
              className="flex-row items-center bg-primary rounded-lg px-4 py-2"
            >
              <Ionicons name="add" size={20} color="white" />
              <Text className="text-white font-medium ml-2">Add New</Text>
            </TouchableOpacity>
          </View>

          {profileData?.addresses && profileData.addresses.length > 0 ? (
            profileData.addresses.map((address) => (
              <TouchableOpacity
                key={address.id}
                className="bg-card rounded-xl p-5 mb-3 border border-border shadow-sm"
                onPress={() => handleEditAddress(address)}
              >
                <View className="flex-row justify-between items-start">
                  <View className="flex-1">
                    <View className="flex-row items-center mb-2">
                      <MaterialIcons
                        name="location-on"
                        size={20}
                        color="#007AFF"
                      />
                      <Text className="font-semibold text-text ml-2">
                        {address.label || "Home Address"}
                      </Text>
                      {/* HAPUS penanda default karena tidak ada di schema */}
                    </View>

                    <Text className="text-text font-medium mb-1">
                      {address.recipient}
                    </Text>
                    <Text className="text-text-secondary mb-1">
                      {address.phone}
                    </Text>
                    <Text className="text-text-secondary mb-1">
                      {address.address}
                    </Text>
                    <Text className="text-text-secondary">
                      {[address.city, address.province, address.postal_code]
                        .filter(Boolean)
                        .join(", ")}
                    </Text>

                    <Text className="text-text-tertiary text-sm mt-3">
                      Added on {safeFormatDate(address.created_at)}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleDeleteAddress(address.id)}
                    className="ml-3 p-2"
                  >
                    <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View className="bg-card rounded-xl p-8 items-center justify-center border-2 border-dashed border-border">
              <MaterialIcons name="location-off" size={48} color="#8E8E93" />
              <Text className="text-text-secondary text-lg font-medium mt-4">
                No addresses yet
              </Text>
              <Text className="text-text-tertiary text-center mt-2">
                Add your first address to make checkout easier
              </Text>
              <TouchableOpacity
                onPress={handleAddAddress}
                className="mt-4 bg-primary rounded-lg px-6 py-3"
              >
                <Text className="text-white font-medium">Add Address</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Account Settings */}
        <View className="mb-8">
          <Text className="text-xl font-bold text-text mb-4">
            Account Settings
          </Text>

          <View className="bg-card rounded-xl overflow-hidden border border-border">
            <TouchableOpacity className="flex-row items-center justify-between p-5 border-b border-border-light">
              <View className="flex-row items-center">
                <View className="bg-primary/10 p-3 rounded-lg">
                  <Ionicons
                    name="notifications-outline"
                    size={22}
                    color="#007AFF"
                  />
                </View>
                <View className="ml-4">
                  <Text className="font-medium text-text">Notifications</Text>
                  <Text className="text-text-secondary text-sm">
                    Manage your notifications
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#8E8E93" />
            </TouchableOpacity>

            <TouchableOpacity className="flex-row items-center justify-between p-5 border-b border-border-light">
              <View className="flex-row items-center">
                <View className="bg-success/10 p-3 rounded-lg">
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={22}
                    color="#30D158"
                  />
                </View>
                <View className="ml-4">
                  <Text className="font-medium text-text">
                    Privacy & Security
                  </Text>
                  <Text className="text-text-secondary text-sm">
                    Manage your privacy settings
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#8E8E93" />
            </TouchableOpacity>

            <TouchableOpacity className="flex-row items-center justify-between p-5 border-b border-border-light">
              <View className="flex-row items-center">
                <View className="bg-accent/10 p-3 rounded-lg">
                  <Ionicons
                    name="help-circle-outline"
                    size={22}
                    color="#FF375F"
                  />
                </View>
                <View className="ml-4">
                  <Text className="font-medium text-text">Help & Support</Text>
                  <Text className="text-text-secondary text-sm">
                    Get help or contact us
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#8E8E93" />
            </TouchableOpacity>

            <View className="flex-row items-center justify-between p-5">
              <View className="flex-row items-center">
                <View className="bg-accent/10 p-3 rounded-lg">
                  <Ionicons
                    name="contrast"
                    size={22}
                    color={theme === "dark" ? "#5AC8FA" : "#FF9500"}
                  />
                </View>
                <View className="ml-4">
                  <Text className="font-medium text-text">
                    Dark mode & light mode
                  </Text>
                  <Text className="text-text-secondary text-sm">
                    Switch between themes
                  </Text>
                </View>
              </View>
              <ThemeToggle />
            </View>
          </View>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity
          onPress={handleSignOut}
          disabled={signOutMutation.isPending}
          className={`flex-row items-center justify-center p-5 rounded-xl mb-48 ${
            signOutMutation.isPending
              ? "bg-secondary-light"
              : "bg-error/10 border border-error/20"
          }`}
        >
          {signOutMutation.isPending ? (
            <ActivityIndicator size="small" color="#FF3B30" />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={22} color="#FF3B30" />
              <Text className="text-error font-semibold text-lg ml-3">
                Sign Out
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
