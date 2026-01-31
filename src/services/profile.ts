import { supabase } from "@/src/lib/supabase";
import {
  Address,
  AddressInsert,
  Profile,
  UserProfileWithAddresses,
} from "@/src/types";

export const profileService = {
  async getProfileWithAddresses(
    userId: string,
  ): Promise<UserProfileWithAddresses | null> {
    if (!userId) return null;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (profileError) throw profileError;
    if (!profile) return null;

    const { data: addresses, error: addressesError } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (addressesError) throw addressesError;

    return {
      ...profile,
      addresses: addresses || [],
    };
  },

  // Update profile
  async updateProfile(id: string, data: Partial<Profile>) {
    const { error } = await supabase
      .from("profiles")
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) throw error;
  },

  async createAddress(data: AddressInsert) {
    const { is_default, ...addressData } = data as any;

    const { error } = await supabase.from("addresses").insert(addressData);
    if (error) throw error;
  },

  async updateAddress(id: string, data: Partial<Address>) {
    const { is_default, ...addressData } = data as any;

    const { error } = await supabase
      .from("addresses")
      .update(addressData)
      .eq("id", id);
    if (error) throw error;
  },

  // Delete address
  async deleteAddress(id: string) {
    const { error } = await supabase.from("addresses").delete().eq("id", id);
    if (error) throw error;
  },

  // Upload avatar image
  async uploadAvatar(userId: string, uri: string): Promise<string> {
    const response = await fetch(uri);
    const blob = await response.blob();
    const fileExt = uri.split(".").pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, blob, { upsert: true });

    if (uploadError) throw uploadError;

    const {
      data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(filePath);

    return publicUrl;
  },

  // Sign out
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },
};
