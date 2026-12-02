// Reanimated no corre en Jest. Simulación mínima de lo que usa la app (spec 002): Animated.View,
// animaciones de entrada/salida encadenables, ReduceMotion y useReducedMotion.
jest.mock("react-native-reanimated", () => {
  const { View } = require("react-native");
  const animacion = (): object => {
    const a: Record<string, () => object> = {};
    a.duration = () => a;
    a.reduceMotion = () => a;
    return a;
  };
  return {
    __esModule: true,
    default: { View },
    FadeIn: animacion(),
    FadeOut: animacion(),
    SlideInDown: animacion(),
    SlideOutDown: animacion(),
    ReduceMotion: { System: "system", Always: "always", Never: "never" },
    useReducedMotion: () => false,
  };
});
