import { Text, TouchableOpacity, Image } from "react-native";
import React from "react";
import { BlurView } from "expo-blur";
import { useEffect } from "react";
import { expo } from "@/app.json";
import * as WebBrowser from "expo-web-browser";
import { supabase } from "@/src/lib/supabase";
import { router } from "expo-router";
import Toast from "react-native-toast-message";

WebBrowser.maybeCompleteAuthSession();

const GoogleIcon = require("@/assets/icons/google.png");

export default function SigninGoogle() {
  function extractParamsFromUrl(url: string) {
    const parsedUrl = new URL(url);
    const hash = parsedUrl.hash.substring(1); // Remove the leading '#'
    const params = new URLSearchParams(hash);
    return {
      access_token: params.get("access_token"),
      expires_in: parseInt(params.get("expires_in") || "0"),
      refresh_token: params.get("refresh_token"),
      token_type: params.get("token_type"),
      provider_token: params.get("provider_token"),
      code: params.get("code"),
    };
  }

  async function handleGoogleLogin() {
    console.debug("onSignInButtonPress - start");

    try {
      const res = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${expo.scheme}://google-auth`,
          queryParams: { prompt: "consent" },
          skipBrowserRedirect: true,
        },
      });

      const googleOAuthUrl = res.data.url;
      if (!googleOAuthUrl) {
        console.error("no oauth url found!");
        Toast.show({
          type: "error",
          text1: "Login Gagal",
          text2: "Tidak dapat menemukan URL OAuth",
        });
        return;
      }

      const result = await WebBrowser.openAuthSessionAsync(
        googleOAuthUrl,
        `${expo.scheme}://google-auth`,
        { showInRecents: true },
      );

      console.debug("onSignInButtonPress - openAuthSessionAsync - result", {
        result,
      });

      if (result && result.type === "success") {
        console.debug("onSignInButtonPress - openAuthSessionAsync - success");
        const params = extractParamsFromUrl(result.url);
        console.debug("onSignInButtonPress - openAuthSessionAsync - success", {
          params,
        });

        if (params.access_token && params.refresh_token) {
          console.debug("onSignInButtonPress - setSession");
          const { data, error } = await supabase.auth.setSession({
            access_token: params.access_token,
            refresh_token: params.refresh_token,
          });

          console.debug("onSignInButtonPress - setSession - success", {
            data,
            error,
          });

          if (error) {
            Toast.show({
              type: "error",
              text1: "Login Gagal",
              text2: error.message,
            });
            return;
          }

          // Show success toast
          Toast.show({
            type: "success",
            text1: "Login Berhasil",
            text2: "Selamat datang kembali!",
          });

          // Redirect to home page after successful login
          setTimeout(() => {
            router.replace("/");
          }, 1500); // Delay sedikit untuk memberi waktu toast terlihat

          return;
        } else {
          console.error("onSignInButtonPress - setSession - failed");
          Toast.show({
            type: "error",
            text1: "Login Gagal",
            text2: "Token tidak valid",
          });
        }
      } else {
        console.error("onSignInButtonPress - openAuthSessionAsync - failed");
        Toast.show({
          type: "error",
          text1: "Login Dibatalkan",
          text2: "Proses login dibatalkan",
        });
      }
    } catch (err) {
      console.error("onSignInButtonPress - error", err);
      Toast.show({
        type: "error",
        text1: "Login Gagal",
        text2: "Terjadi kesalahan saat login",
      });
    }
  }

  // to warm up the browser
  useEffect(() => {
    WebBrowser.warmUpAsync();
    return () => {
      WebBrowser.coolDownAsync();
    };
  }, []);

  return (
    <BlurView
      intensity={80}
      tint="light"
      className="overflow-hidden rounded-full"
    >
      <TouchableOpacity
        className="flex-row items-center justify-center py-4 rounded-full px-4 bg-background-elevated border border-border"
        onPress={handleGoogleLogin}
        activeOpacity={0.7}
      >
        <Image
          source={GoogleIcon}
          className="w-6 h-6 mr-3"
          resizeMode="contain"
        />
        <Text className="font-bold text-text text-lg tracking-tight">
          Continue with Google
        </Text>
      </TouchableOpacity>
    </BlurView>
  );
}
