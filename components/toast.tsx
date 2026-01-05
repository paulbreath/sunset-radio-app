import { useEffect } from "react";
import { Text, View, Animated } from "react-native";
import { useColors } from "@/hooks/use-colors";

export interface ToastProps {
  message: string;
  type?: "success" | "error" | "info";
  visible: boolean;
  onHide: () => void;
  duration?: number;
}

export function Toast({ message, type = "info", visible, onHide, duration = 3000 }: ToastProps) {
  const colors = useColors();
  const opacity = new Animated.Value(0);

  useEffect(() => {
    if (visible) {
      // 淡入
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();

      // 自动隐藏
      const timer = setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start(() => {
          onHide();
        });
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!visible) return null;

  const backgroundColor = 
    type === "success" ? "#22C55E" :
    type === "error" ? "#EF4444" :
    "#0a7ea4";

  return (
    <Animated.View
      style={{
        position: "absolute",
        top: 60,
        left: 20,
        right: 20,
        backgroundColor,
        borderRadius: 12,
        padding: 16,
        opacity,
        zIndex: 9999,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
      }}
    >
      <Text style={{ color: "white", fontSize: 14, textAlign: "center" }}>
        {message}
      </Text>
    </Animated.View>
  );
}
