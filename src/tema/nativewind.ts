/**
 * Registro de componentes de terceros en NativeWind para que acepten `className`
 * (los de React Native ya vienen registrados). Se importa una vez en app/_layout.tsx.
 */
import { LinearGradient } from "expo-linear-gradient";
import { cssInterop } from "nativewind";
import { Animated } from "react-native";

cssInterop(LinearGradient, { className: "style" });
cssInterop(Animated.View, { className: "style" });
cssInterop(Animated.Text, { className: "style" });
