import { vars } from "nativewind";

export const themes = {
  light: vars({
    // Primary - Blue yang lebih cerah seperti iOS App Store
    "--color-primary": "#007AFF", // iOS System Blue
    "--color-primary-light": "#D0E3FF", // Light Blue untuk highlight
    "--color-primary-dark": "#0056CC", // Dark Blue untuk pressed state

    // Secondary - Gray dengan nuansa modern
    "--color-secondary": "#8E8E93", // iOS System Gray
    "--color-secondary-light": "#F2F2F7", // Light Gray untuk background
    "--color-secondary-dark": "#6C6C70", // Dark Gray untuk text sekunder

    // Background - Gradasi putih yang lebih soft
    "--color-background": "#FFFFFF", // Pure White
    "--color-background-secondary": "#F8F9FA", // Off-white untuk section
    "--color-background-elevated": "#FFFFFF", // White untuk elevated surfaces

    // Text - Kontras yang optimal untuk readability
    "--color-text": "#000000", // Pure Black
    "--color-text-secondary": "#3C3C43", // Dark Gray untuk text sekunder
    "--color-text-tertiary": "#8E8E93", // Light Gray untuk placeholder

    // Accent & Special Colors
    "--color-accent": "#FF2D55", // iOS Pink untuk CTA/buttons
    "--color-success": "#34C759", // iOS Green untuk success
    "--color-warning": "#FF9500", // iOS Orange untuk warning
    "--color-error": "#FF3B30", // iOS Red untuk error

    // Border & Separator
    "--color-border": "#E5E5EA", // Light separator
    "--color-border-light": "#F2F2F7", // Very light separator

    // Card & Surface
    "--color-card": "#FFFFFF",
    "--color-card-border": "rgba(0, 0, 0, 0.05)",
    "--color-shadow": "rgba(0, 0, 0, 0.08)",
  }),
  dark: vars({
    // Primary - Blue yang lebih soft untuk dark mode
    "--color-primary": "#0A84FF", // iOS System Blue (dark mode)
    "--color-primary-light": "rgba(10, 132, 255, 0.2)", // Transparent blue
    "--color-primary-dark": "#409CFF", // Lighter blue for highlights

    // Secondary - Gray yang lebih dalam
    "--color-secondary": "#8E8E93", // iOS System Gray
    "--color-secondary-light": "#2C2C2E", // Dark gray untuk background
    "--color-secondary-dark": "#48484A", // Medium gray untuk surfaces

    // Background - Hitam dengan gradasi
    "--color-background": "#000000", // Pure Black
    "--color-background-secondary": "#1C1C1E", // Dark gray untuk section
    "--color-background-elevated": "#2C2C2E", // Elevated surfaces

    // Text - Putih dengan kontras yang berbeda
    "--color-text": "#FFFFFF", // Pure White
    "--color-text-secondary": "#EBEBF5", // Off-white dengan opacity
    "--color-text-tertiary": "#98989D", // Light gray untuk placeholder

    // Accent & Special Colors
    "--color-accent": "#FF375F", // Brighter pink untuk dark mode
    "--color-success": "#30D158", // Brighter green
    "--color-warning": "#FF9F0A", // Brighter orange
    "--color-error": "#FF453A", // Brighter red

    // Border & Separator
    "--color-border": "#38383A", // Dark separator
    "--color-border-light": "#2C2C2E", // Very dark separator

    // Card & Surface
    "--color-card": "#1C1C1E",
    "--color-card-border": "rgba(255, 255, 255, 0.08)",
    "--color-shadow": "rgba(0, 0, 0, 0.3)",
  }),
};
