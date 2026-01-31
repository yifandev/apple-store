import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";
import { profileService } from "../services/profile";
import { useAuthContext } from "./use-auth-context";

export const useProfile = () => {
  const { profile: authProfile } = useAuthContext();
  const queryClient = useQueryClient();

  // Query untuk mendapatkan profile dengan addresses
  const profileQuery = useQuery({
    queryKey: ["profile", authProfile?.id],
    queryFn: () => {
      if (!authProfile?.id) return null;
      return profileService.getProfileWithAddresses(authProfile.id);
    },
    enabled: !!authProfile?.id,
  });

  // Mutation untuk update profile
  const updateProfileMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      profileService.updateProfile(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (error: any) => {
      Alert.alert("Error", error.message || "Failed to update profile");
    },
  });

  // Mutation untuk create address
  const createAddressMutation = useMutation({
    mutationFn: profileService.createAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      Alert.alert("Success", "Address created successfully");
    },
    onError: (error: any) => {
      Alert.alert("Error", error.message || "Failed to create address");
    },
  });

  // Mutation untuk update address
  const updateAddressMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      profileService.updateAddress(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      Alert.alert("Success", "Address updated successfully");
    },
    onError: (error: any) => {
      Alert.alert("Error", error.message || "Failed to update address");
    },
  });

  // Mutation untuk delete address
  const deleteAddressMutation = useMutation({
    mutationFn: profileService.deleteAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      Alert.alert("Success", "Address deleted successfully");
    },
    onError: (error: any) => {
      Alert.alert("Error", error.message || "Failed to delete address");
    },
  });

  // Mutation untuk upload avatar
  const uploadAvatarMutation = useMutation({
    mutationFn: ({ userId, uri }: { userId: string; uri: string }) =>
      profileService.uploadAvatar(userId, uri),
  });

  // Mutation untuk sign out
  const signOutMutation = useMutation({
    mutationFn: profileService.signOut,
    onSuccess: () => {
      queryClient.clear();
    },
    onError: (error: any) => {
      Alert.alert("Error", error.message || "Failed to sign out");
    },
  });

  return {
    // Query
    profileData: profileQuery.data,
    isLoading: profileQuery.isLoading,
    refetch: profileQuery.refetch,

    // Mutations
    updateProfileMutation,
    createAddressMutation,
    updateAddressMutation,
    deleteAddressMutation,
    uploadAvatarMutation,
    signOutMutation,

    // Query Client
    queryClient,
  };
};
