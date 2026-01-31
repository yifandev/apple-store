import { useProfile } from "@/src/hooks/useProfile";
import { useTheme } from "@/src/providers/ThemeProvider";
import { Address } from "@/src/types";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function AddressModal() {
  const params = useLocalSearchParams<{ address?: string }>();
  const { profileData, createAddressMutation, updateAddressMutation } =
    useProfile();

  const [address, setAddress] = useState<Address | null>(null);
  const [formData, setFormData] = useState({
    label: "",
    recipient: "",
    phone: "",
    address: "",
    city: "",
    province: "",
    postal_code: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";
  const TextPlaceHolder = isDarkMode ? "#98989D" : "#8E8E93";
  const iconsColor = isDarkMode ? "#FFFFFF" : "#000000";

  useEffect(() => {
    if (params.address) {
      const parsedAddress = JSON.parse(params.address);
      setAddress(parsedAddress);
      setFormData({
        label: parsedAddress.label || "",
        recipient: parsedAddress.recipient || "",
        phone: parsedAddress.phone || "",
        address: parsedAddress.address || "",
        city: parsedAddress.city || "",
        province: parsedAddress.province || "",
        postal_code: parsedAddress.postal_code || "",
      });
    } else {
      setFormData({
        label: "",
        recipient: "",
        phone: "",
        address: "",
        city: "",
        province: "",
        postal_code: "",
      });
    }
  }, [params.address]);

  const handleSubmit = async () => {
    // Validasi
    if (!formData.recipient.trim()) {
      Alert.alert("Error", "Recipient name is required");
      return;
    }
    if (!formData.address.trim()) {
      Alert.alert("Error", "Address is required");
      return;
    }
    if (!profileData?.id) {
      Alert.alert("Error", "User ID is missing");
      return;
    }

    setIsLoading(true);

    const addressData = {
      ...formData,
      user_id: profileData.id,
      label: formData.label || "Home Address",
      // Hapus is_default karena tidak ada di schema
    };

    try {
      if (address) {
        await updateAddressMutation.mutateAsync({
          id: address.id,
          data: addressData,
        });
        Alert.alert("Success", "Address updated successfully");
      } else {
        await createAddressMutation.mutateAsync(addressData);
        Alert.alert("Success", "Address created successfully");
      }

      router.back();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to save address");
    } finally {
      setIsLoading(false);
    }
  };

  const isSubmitting =
    isLoading ||
    createAddressMutation.isPending ||
    updateAddressMutation.isPending;

  return (
    <View className="flex-1 bg-background pt-8">
      {/* Header */}
      <View className="flex-row items-center justify-between p-6 border-b border-border">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color={iconsColor} />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-text">
          {address ? "Edit Address" : "Add New Address"}
        </Text>
        <TouchableOpacity onPress={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? (
            <ActivityIndicator size="small" color="primary" />
          ) : (
            <Text className="text-primary font-semibold">Save</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 p-6" showsVerticalScrollIndicator={false}>
        <View className="space-y-4 gap-y-4">
          <View>
            <Text className="text-text-secondary font-medium mb-2">
              Label (Optional)
            </Text>
            <TextInput
              className="bg-background-secondary rounded-xl px-4 py-3 border border-border text-text"
              value={formData.label}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, label: text }))
              }
              placeholder="e.g., Home, Office, Apartment"
              placeholderTextColor={TextPlaceHolder}
            />
          </View>

          <View>
            <Text className="text-text-secondary font-medium mb-2">
              Recipient Name *
            </Text>
            <TextInput
              className="bg-background-secondary rounded-xl px-4 py-3 border border-border text-text"
              value={formData.recipient}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, recipient: text }))
              }
              placeholder="Enter recipient name"
              placeholderTextColor={TextPlaceHolder}
            />
          </View>

          <View>
            <Text className="text-text-secondary font-medium mb-2">
              Phone Number
            </Text>
            <TextInput
              className="bg-background-secondary rounded-xl px-4 py-3 border border-border text-text"
              value={formData.phone}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, phone: text }))
              }
              placeholder="Enter phone number"
              placeholderTextColor={TextPlaceHolder}
              keyboardType="phone-pad"
            />
          </View>

          <View>
            <Text className="text-text-secondary font-medium mb-2">
              Address *
            </Text>
            <TextInput
              className="bg-background-secondary rounded-xl px-4 py-3 border border-border text-text"
              value={formData.address}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, address: text }))
              }
              placeholder="Enter street address"
              placeholderTextColor={TextPlaceHolder}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <View className="flex-row space-x-4 gap-x-2">
            <View className="flex-1">
              <Text className="text-text-secondary font-medium mb-2">City</Text>
              <TextInput
                className="bg-background-secondary rounded-xl px-4 py-3 border border-border text-text"
                value={formData.city}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, city: text }))
                }
                placeholder="City"
                placeholderTextColor={TextPlaceHolder}
              />
            </View>
            <View className="flex-1">
              <Text className="text-text-secondary font-medium mb-2">
                Province
              </Text>
              <TextInput
                className="bg-background-secondary rounded-xl px-4 py-3 border border-border text-text"
                value={formData.province}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, province: text }))
                }
                placeholder="Province"
                placeholderTextColor={TextPlaceHolder}
              />
            </View>
          </View>

          <View>
            <Text className="text-text-secondary font-medium mb-2">
              Postal Code
            </Text>
            <TextInput
              className="bg-background-secondary rounded-xl px-4 py-3 border border-border text-text"
              value={formData.postal_code}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, postal_code: text }))
              }
              placeholder="Postal code"
              placeholderTextColor={TextPlaceHolder}
              keyboardType="numeric"
            />
          </View>

          {/* HAPUS section is_default karena tidak ada di schema */}

          <View className="bg-warning rounded-xl p-4 mt-4">
            <View className="flex-row items-start">
              <Ionicons
                name="information-circle"
                size={20}
                color={iconsColor}
              />
              <Text className="text-background ml-2 flex-1">
                * Required fields must be filled. Make sure your address is
                accurate for delivery.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
