import {
  KeyboardState,
  useAnimatedKeyboard,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
} from "react-native-reanimated";

// O Reanimated entrega a altura antiga a uma tela nova quando a anterior saiu com o teclado aberto.
export function useKeyboardHeight() {
  const keyboard = useAnimatedKeyboard();
  const hasMoved = useSharedValue(false);

  useAnimatedReaction(
    () => keyboard.state.value,
    (state) => {
      if (state === KeyboardState.OPENING || state === KeyboardState.CLOSING) hasMoved.value = true;
    },
  );

  return useDerivedValue(() => (hasMoved.value ? keyboard.height.value : 0));
}
