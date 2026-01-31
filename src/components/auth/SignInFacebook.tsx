import React from "react";
import { Image, Text, TouchableOpacity } from "react-native";

export default function SignInFacebook() {
  const handleFacebookLogin = () => {
    console.log("Login with Google");
    // Implementasi login Google
  };
  const FacebookIcon = require("@/assets/icons/facebook.png");

  return (
    <TouchableOpacity
      className="flex-row items-center justify-center py-4 rounded-full px-4 bg-primary shadow-lg"
      onPress={handleFacebookLogin}
      activeOpacity={0.7}
    >
      <Image
        source={FacebookIcon}
        className="w-6 h-6 mr-3"
        resizeMode="contain"
      />
      <Text className="text-white font-bold text-lg tracking-tight">
        Continue with Facebook
      </Text>
    </TouchableOpacity>
  );
}
