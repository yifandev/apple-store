import { Pressable, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolateColor,
  withTiming,
} from "react-native-reanimated";
import { useEffect } from "react";
import { useTheme } from "../providers/ThemeProvider";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedView = Animated.createAnimatedComponent(View);

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  // Animasi untuk thumb (lingkaran kecil)
  const translateX = useSharedValue(isDark ? 46 : 3.5);

  // Animasi untuk background track
  const bgColorProgress = useSharedValue(isDark ? 1 : 0);

  // Animasi untuk border
  const borderColorProgress = useSharedValue(isDark ? 1 : 0);

  useEffect(() => {
    translateX.value = withSpring(isDark ? 46 : 3.5, {
      damping: 20,
      stiffness: 200,
      mass: 1,
    });

    bgColorProgress.value = withTiming(isDark ? 1 : 0, {
      duration: 300,
    });

    borderColorProgress.value = withTiming(isDark ? 1 : 0, {
      duration: 300,
    });
  }, [isDark]);

  // Animasi untuk thumb (lingkaran kecil)
  const thumbAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: translateX.value,
        },
        {
          scale: withSpring(1, {
            damping: 15,
          }),
        },
      ],
      shadowColor: isDark
        ? "rgba(10, 132, 255, 0.5)"
        : "rgba(0, 122, 255, 0.3)",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: isDark ? 0.4 : 0.2,
      shadowRadius: 4,
      elevation: isDark ? 6 : 3,
    };
  });

  // Animasi untuk background track
  const trackAnimatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      bgColorProgress.value,
      [0, 1],
      ["#F2F2F7", "#2C2C2E"],
    );

    const borderColor = interpolateColor(
      borderColorProgress.value,
      [0, 1],
      ["#E5E5EA", "#38383A"],
    );

    return {
      backgroundColor,
      borderColor,
      borderWidth: 1,
    };
  });

  // Animasi untuk ikon
  const sunIconStyle = useAnimatedStyle(() => {
    return {
      opacity: withTiming(isDark ? 0.4 : 1, { duration: 200 }),
      transform: [
        {
          scale: withSpring(isDark ? 0.8 : 1, {
            damping: 15,
          }),
        },
      ],
    };
  });

  const moonIconStyle = useAnimatedStyle(() => {
    return {
      opacity: withTiming(isDark ? 1 : 0.4, { duration: 200 }),
      transform: [
        {
          scale: withSpring(isDark ? 1 : 0.8, {
            damping: 15,
          }),
        },
      ],
    };
  });

  return (
    <AnimatedPressable
      onPress={toggleTheme}
      style={trackAnimatedStyle}
      className="w-24 h-12 p-1 relative flex-row rounded-full items-center justify-between"
      android_ripple={{
        color: isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.05)",
        borderless: false,
        radius: 24,
      }}
    >
      {/* Sun Icon */}
      <AnimatedView
        style={sunIconStyle}
        className="w-10 h-10 items-center justify-center"
      >
        <Feather name="sun" size={18} color={isDark ? "#98989D" : "#FF9500"} />
      </AnimatedView>

      {/* Moon Icon */}
      <AnimatedView
        style={moonIconStyle}
        className="w-10 h-10 items-center justify-center"
      >
        <Feather name="moon" size={18} color={isDark ? "#EBEBF5" : "#8E8E93"} />
      </AnimatedView>

      {/* Thumb (lingkaran yang bergerak) */}
      <Animated.View
        style={[thumbAnimatedStyle]}
        className="w-10 h-10 bg-background absolute rounded-full items-center justify-center"
      >
        {/* Inner gradient effect */}
        <View className="w-8 h-8 rounded-full bg-background-elevated items-center justify-center">
          <Feather
            name={isDark ? "moon" : "sun"}
            size={14}
            color={isDark ? "#0A84FF" : "#007AFF"}
          />
        </View>

        {/* Glow effect */}
        {isDark && (
          <View className="absolute -inset-1 rounded-full bg-primary-light opacity-30" />
        )}
      </Animated.View>
    </AnimatedPressable>
  );
};

export default ThemeToggle;
