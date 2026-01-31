// file name: login.tsx
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";

import SignInFacebook from "@/src/components/auth/SignInFacebook";
import SigninGoogle from "@/src/components/auth/SigninGoogle";
import { supabase } from "@/src/lib/supabase";
import { useTheme } from "@/src/providers/ThemeProvider";
import { LoginFormData, loginSchema } from "@/src/schemas/auth-schemas";
import { router } from "expo-router";

// Type untuk state login
type LoginState = {
  isPending: boolean;
  error: string | null;
  success: boolean;
};

export default function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [loginState, setLoginState] = useState<LoginState>({
    isPending: false,
    error: null,
    success: false,
  });
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const iconColor = isDark ? "#FFFFFF" : "#000000";

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Fungsi login action
  const loginAction = async (email: string, password: string) => {
    setLoginState({
      isPending: true,
      error: null,
      success: false,
    });

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setLoginState({
          isPending: false,
          error: error.message,
          success: false,
        });

        Toast.show({
          type: "error",
          text1: "Login Gagal",
          text2: error.message,
          position: "top",
          visibilityTime: 4000,
        });
        return false;
      }

      setLoginState({
        isPending: false,
        error: null,
        success: true,
      });

      Toast.show({
        type: "success",
        text1: "Login Berhasil",
        text2: "Selamat datang di Devios Store!",
        position: "top",
        visibilityTime: 3000,
      });
      return true;
    } catch (error: any) {
      setLoginState({
        isPending: false,
        error: error.message || "Silakan coba lagi",
        success: false,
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

  const onSubmit = async (data: LoginFormData) => {
    await loginAction(data.email, data.password);
  };

  return (
    <View className="flex-1 p-6 mt-8">
      {/* Header */}
      <View className="mb-6 mt-2">
        <View className="mb-2 flex-row items-center">
          <Ionicons
            name="logo-apple"
            size={40}
            color={iconColor}
            className="mr-3"
          />
          <View>
            <Text className="text-4xl font-black text-text tracking-tight">
              Devios Store
            </Text>
            <View className="w-24 h-1 bg-primary rounded-full mt-2" />
          </View>
        </View>
      </View>

      <View className="space-y-5 gap-y-5">
        {/* Email Login Form */}
        <View className="space-y-4 gap-y-4 ">
          <Text className="text-text text-lg font-semibold px-4">
            Masuk dengan Email
          </Text>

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
                    editable={!loginState.isPending}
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
                      editable={!loginState.isPending}
                    />
                  </View>
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    disabled={loginState.isPending}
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

          {/* Login Button */}
          <TouchableOpacity
            className={`bg-primary rounded-full py-4 ${loginState.isPending ? "opacity-70" : ""}`}
            onPress={handleSubmit(onSubmit)}
            disabled={loginState.isPending}
            activeOpacity={0.8}
          >
            {loginState.isPending ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-white text-center text-lg font-semibold">
                Masuk
              </Text>
            )}
          </TouchableOpacity>

          {/* Tampilkan error dari action */}
          {loginState.error && (
            <Text className="text-error text-sm text-center mt-2">
              {loginState.error}
            </Text>
          )}

          {/* Forgot Password */}
          {/* <TouchableOpacity className="self-end" disabled={loginState.isPending}>
            <Text className="text-primary text-sm font-medium">
              Lupa Password?
            </Text>
          </TouchableOpacity> */}
        </View>

        {/* Divider */}
        <View className="flex-row items-center my-4">
          <View className="flex-1 h-px bg-border" />
          <Text className="mx-4 text-text-tertiary">Atau lanjutkan dengan</Text>
          <View className="flex-1 h-px bg-border" />
        </View>

        {/* Social Login Buttons */}
        <View className="space-y-4 gap-y-4">
          {/* Facebook Login Button */}
          <SignInFacebook />
          {/* Google Login Button */}
          <SigninGoogle />
        </View>

        {/* Link to Register */}
        <View className="flex-row justify-center mt-4">
          <Text className="text-text-secondary">Belum punya akun? </Text>
          <TouchableOpacity
            onPress={() => router.push("/register")}
            disabled={loginState.isPending}
          >
            <Text className="text-primary font-semibold">Daftar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Terms & Conditions */}
      <View className="mt-10 px-4">
        <Text className="text-center text-text-tertiary text-xs tracking-wide leading-5">
          Dengan melanjutkan, Anda menyetujui{" "}
          <Text className="text-primary font-semibold">Syarat Layanan</Text> dan{" "}
          <Text className="text-primary font-semibold">Kebijakan Privasi</Text>
        </Text>
      </View>
    </View>
  );
}
