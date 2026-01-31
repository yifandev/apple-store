import { supabase } from "@/src/lib/supabase";
import { RegisterFormData, registerSchema } from "@/src/schemas/auth-schemas";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

// Type untuk state register
type RegisterState = {
  isPending: boolean;
  error: string | null;
  success: boolean;
  requiresEmailVerification: boolean;
};

export default function RegisterScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registerState, setRegisterState] = useState<RegisterState>({
    isPending: false,
    error: null,
    success: false,
    requiresEmailVerification: false,
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Fungsi register action
  const registerAction = async (
    email: string,
    password: string,
    confirmPassword: string,
  ) => {
    setRegisterState({
      isPending: true,
      error: null,
      success: false,
      requiresEmailVerification: false,
    });

    try {
      // Validasi password match
      if (password !== confirmPassword) {
        setRegisterState({
          isPending: false,
          error: "Password tidak cocok",
          success: false,
          requiresEmailVerification: false,
        });

        Toast.show({
          type: "error",
          text1: "Pendaftaran Gagal",
          text2: "Password tidak cocok",
          position: "top",
          visibilityTime: 4000,
        });
        return false;
      }

      const { data: authData, error } = await supabase.auth.signUp({
        email,
        password,
        // options: {
        //   emailRedirectTo: "devios-store://auth/callback",
        // },
      });

      if (error) {
        setRegisterState({
          isPending: false,
          error: error.message,
          success: false,
          requiresEmailVerification: false,
        });

        Toast.show({
          type: "error",
          text1: "Pendaftaran Gagal",
          text2: error.message,
          position: "top",
          visibilityTime: 4000,
        });
        return false;
      }

      if (authData.user && !authData.user.identities?.length) {
        setRegisterState({
          isPending: false,
          error: "Email ini sudah digunakan. Silakan gunakan email lain.",
          success: false,
          requiresEmailVerification: false,
        });

        Toast.show({
          type: "error",
          text1: "Email Sudah Terdaftar",
          text2: "Email ini sudah digunakan. Silakan gunakan email lain.",
          position: "top",
          visibilityTime: 4000,
        });
        return false;
      }

      setRegisterState({
        isPending: false,
        error: null,
        success: true,
        requiresEmailVerification: true,
      });

      Toast.show({
        type: "success",
        text1: "Pendaftaran Berhasil!",
        text2: "Silakan cek email Anda untuk verifikasi.",
        position: "top",
        visibilityTime: 5000,
        onHide: () => router.replace("/login"),
      });

      // Navigasi otomatis setelah 5 detik
      setTimeout(() => {
        router.replace("/login");
      }, 5000);

      return true;
    } catch (error: any) {
      setRegisterState({
        isPending: false,
        error: error.message || "Silakan coba lagi",
        success: false,
        requiresEmailVerification: false,
      });

      Toast.show({
        type: "error",
        text1: "Terjadi Kesalahan",
        text2: error.message || "Silakan coba lagi",
        position: "top",
        visibilityTime: 4000,
      });
      return false;
    }
  };

  const onSubmit = async (data: RegisterFormData) => {
    await registerAction(data.email, data.password, data.confirmPassword);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "android" ? "padding" : "height"}
      className="flex-1 bg-background"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 p-6">
          {/* Header */}
          <View className="mb-8 mt-10">
            <View className="mb-4">
              <Text className="text-4xl font-black text-text tracking-tight">
                Buat Akun Baru
              </Text>
              <View className="w-20 h-1 bg-primary rounded-full mt-2" />
            </View>
            <Text className="text-text-secondary text-base">
              Daftar untuk mulai berbelanja di Devios Store
            </Text>
          </View>

          {/* Form Register */}
          <View className="gap-y-4">
            {/* Email Input */}
            <View>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    className={`flex-row items-center bg-background-secondary rounded-full px-4 py-3 border ${errors.email ? "border-error" : "border-border"}`}
                  >
                    <MaterialCommunityIcons
                      name="email-outline"
                      size={20}
                      color="#8E8E93"
                    />
                    <TextInput
                      className="flex-1 ml-3 text-text text-base"
                      placeholder="nama@email.com"
                      placeholderTextColor="#8E8E93"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      editable={!registerState.isPending}
                    />
                  </View>
                )}
              />
              {errors.email && (
                <Text className="text-error text-sm mt-1 ml-1">
                  {errors.email.message}
                </Text>
              )}
            </View>

            {/* Password Input */}
            <View>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    className={`flex-row items-center justify-between bg-background-secondary rounded-full px-4 py-3 border ${errors.password ? "border-error" : "border-border"}`}
                  >
                    <View className="flex-row items-center flex-1">
                      <Feather name="lock" size={20} color="#8E8E93" />
                      <TextInput
                        className="flex-1 ml-3 text-text text-base"
                        placeholder="Password"
                        placeholderTextColor="#8E8E93"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        secureTextEntry={!showPassword}
                        editable={!registerState.isPending}
                      />
                    </View>
                    <TouchableOpacity
                      onPress={() => setShowPassword(!showPassword)}
                      disabled={registerState.isPending}
                    >
                      {showPassword ? (
                        <Feather name="eye-off" size={20} color="#8E8E93" />
                      ) : (
                        <Feather name="eye" size={20} color="#8E8E93" />
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              />
              {errors.password && (
                <Text className="text-error text-sm mt-1 ml-1">
                  {errors.password.message}
                </Text>
              )}
            </View>

            {/* Confirm Password Input */}
            <View>
              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    className={`flex-row items-center justify-between bg-background-secondary rounded-full px-4 py-3 border ${errors.confirmPassword ? "border-error" : "border-border"}`}
                  >
                    <View className="flex-row items-center flex-1">
                      <Feather name="lock" size={20} color="#8E8E93" />
                      <TextInput
                        className="flex-1 ml-3 text-text text-base"
                        placeholder="Ulangi password"
                        placeholderTextColor="#8E8E93"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        secureTextEntry={!showConfirmPassword}
                        editable={!registerState.isPending}
                      />
                    </View>
                    <TouchableOpacity
                      onPress={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      disabled={registerState.isPending}
                    >
                      {showConfirmPassword ? (
                        <Feather name="eye-off" size={20} color="#8E8E93" />
                      ) : (
                        <Feather name="eye" size={20} color="#8E8E93" />
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              />
              {errors.confirmPassword && (
                <Text className="text-error text-sm mt-1 ml-1">
                  {errors.confirmPassword.message}
                </Text>
              )}
            </View>

            {/* Register Button */}
            <TouchableOpacity
              className={`bg-primary rounded-full py-4 mt-2 ${registerState.isPending ? "opacity-70" : ""}`}
              onPress={handleSubmit(onSubmit)}
              disabled={registerState.isPending}
              activeOpacity={0.8}
            >
              {registerState.isPending ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-white text-center text-lg font-semibold">
                  Daftar
                </Text>
              )}
            </TouchableOpacity>

            {/* Tampilkan error dari action */}
            {registerState.error && (
              <Text className="text-error text-sm text-center mt-2">
                {registerState.error}
              </Text>
            )}

            {/* Divider */}
            <View className="flex-row items-center my-4">
              <View className="flex-1 h-px bg-border" />
              <Text className="mx-4 text-text-tertiary text-sm">Atau</Text>
              <View className="flex-1 h-px bg-border" />
            </View>

            {/* Link to Login */}
            <View className="flex-row justify-center">
              <Text className="text-text-secondary">Sudah punya akun? </Text>
              <TouchableOpacity
                onPress={() => router.replace("/login")}
                disabled={registerState.isPending}
              >
                <Text className="text-primary font-semibold">Masuk</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Terms & Conditions */}
          <View className="mt-12 px-4">
            <Text className="text-center text-text-tertiary text-xs tracking-wide leading-5">
              Dengan mendaftar, Anda menyetujui{" "}
              <Text className="text-primary font-semibold">
                Syarat & Ketentuan
              </Text>{" "}
              dan{" "}
              <Text className="text-primary font-semibold">
                Kebijakan Privasi
              </Text>{" "}
              Devios Store
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
