// file name: src/components/auth/FormInput.tsx
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface FormInputProps {
  label?: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  error?: string;
  secureTextEntry?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  editable?: boolean;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  iconName?: string;
}

export default function FormInput({
  label,
  icon,
  placeholder,
  value,
  onChangeText,
  onBlur,
  error,
  secureTextEntry = false,
  showPassword = false,
  onTogglePassword,
  editable = true,
  keyboardType = "default",
  autoCapitalize = "none",
}: FormInputProps) {
  return (
    <View className="space-y-2">
      {label && (
        <Text className="text-text-secondary text-sm font-medium ml-1">
          {label}
        </Text>
      )}

      <View
        className={`flex-row items-center justify-between bg-background-secondary rounded-2xl px-4 py-3.5 border ${
          error ? "border-error" : "border-border"
        } ${!editable ? "opacity-60" : ""}`}
      >
        <View className="flex-row items-center flex-1">
          {icon && (
            <MaterialCommunityIcons
              name={icon}
              size={22}
              color={error ? "#FF3B30" : "#8E8E93"}
              style={{ marginRight: 12 }}
            />
          )}

          <TextInput
            className="flex-1 text-text text-[17px] font-normal"
            placeholder={placeholder}
            placeholderTextColor="#8E8E93"
            value={value}
            onChangeText={onChangeText}
            onBlur={onBlur}
            secureTextEntry={secureTextEntry && !showPassword}
            editable={editable}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize}
            selectionColor="#007AFF"
            style={{ lineHeight: 22 }}
          />
        </View>

        {onTogglePassword && (
          <TouchableOpacity
            onPress={onTogglePassword}
            disabled={!editable}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Feather
              name={showPassword ? "eye-off" : "eye"}
              size={22}
              color="#8E8E93"
            />
          </TouchableOpacity>
        )}
      </View>

      {error && (
        <View className="flex-row items-center ml-1 mt-1">
          <Feather name="alert-circle" size={14} color="#FF3B30" />
          <Text className="text-error text-sm ml-1">{error}</Text>
        </View>
      )}
    </View>
  );
}
