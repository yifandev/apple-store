import React, { useCallback, useMemo } from "react";
import {
  GestureResponderEvent,
  TouchableWithoutFeedbackProps,
  TouchableWithoutFeedback,
  View,
  ViewStyle,
} from "react-native";
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
  withTiming,
  Easing,
} from "react-native-reanimated";

export interface PressableScaleProps
  extends
    TouchableWithoutFeedbackProps,
    Partial<Omit<WithSpringConfig, "mass">> {
  children: React.ReactNode;
  /**
   * The value to scale to when the Pressable is being pressed.
   * @default 0.92
   */
  activeScale?: number;

  /**
   * Add slight elevation/shadows on press
   * @default true
   */
  enableElevation?: boolean;

  /**
   * Add opacity effect on press
   * @default true
   */
  enableOpacity?: boolean;

  /**
   * Duration of the opacity animation
   * @default 100
   */
  opacityDuration?: number;

  /**
   * The weight physics of this button
   * @default 'medium'
   */
  weight?: "light" | "medium" | "heavy";

  /**
   * Additional style for the container
   */
  style?: ViewStyle;

  /**
   * className prop for styling compatibility (similar to web)
   */
  className?: string;
}

const ReanimatedTouchableWithoutFeedback = Reanimated.createAnimatedComponent(
  TouchableWithoutFeedback,
);

/**
 * A Pressable that scales down when pressed. Uses the JS Pressability API.
 */
export function PressableScale(props: PressableScaleProps): React.ReactElement {
  const {
    activeScale = 0.92,
    weight = "medium",
    damping = 12,
    stiffness = 200,
    overshootClamping = false,
    enableElevation = true,
    enableOpacity = true,
    opacityDuration = 100,
    style,
    className,
    onPressIn: _onPressIn,
    onPressOut: _onPressOut,
    delayPressIn = 0,
    children,
    ...passThroughProps
  } = props;

  const mass = useMemo(() => {
    switch (weight) {
      case "light":
        return 0.12;
      case "medium":
        return 0.18;
      case "heavy":
      default:
        return 0.25;
    }
  }, [weight]);

  const isPressedIn = useSharedValue(false);
  const opacity = useSharedValue(1);
  const elevation = useSharedValue(0);

  const springConfig = useMemo<WithSpringConfig>(
    () => ({
      damping,
      mass,
      stiffness,
      overshootClamping,
    }),
    [damping, mass, overshootClamping, stiffness],
  );

  const touchableStyle = useAnimatedStyle(
    () => ({
      transform: [
        {
          scale: withSpring(isPressedIn.value ? activeScale : 1, springConfig),
        },
      ],
      opacity: enableOpacity
        ? withTiming(opacity.value, {
            duration: opacityDuration,
            easing: Easing.out(Easing.cubic),
          })
        : 1,
      elevation: enableElevation
        ? withTiming(elevation.value, {
            duration: opacityDuration,
            easing: Easing.out(Easing.cubic),
          })
        : undefined,
      shadowOpacity: enableElevation
        ? withTiming(elevation.value * 0.3, {
            duration: opacityDuration,
            easing: Easing.out(Easing.cubic),
          })
        : undefined,
    }),
    [
      activeScale,
      enableElevation,
      enableOpacity,
      opacityDuration,
      isPressedIn,
      springConfig,
    ],
  );

  const onPressIn = useCallback(
    (event: GestureResponderEvent) => {
      isPressedIn.value = true;
      opacity.value = 0.85;
      elevation.value = 2;
      _onPressIn?.(event);
    },
    [_onPressIn, isPressedIn, opacity, elevation],
  );

  const onPressOut = useCallback(
    (event: GestureResponderEvent) => {
      isPressedIn.value = false;
      opacity.value = 1;
      elevation.value = 0;
      _onPressOut?.(event);
    },
    [_onPressOut, isPressedIn, opacity, elevation],
  );

  return (
    <ReanimatedTouchableWithoutFeedback
      delayPressIn={delayPressIn}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={touchableStyle}
      {...passThroughProps}
    >
      <View style={style} className={className}>
        {children}
      </View>
    </ReanimatedTouchableWithoutFeedback>
  );
}
