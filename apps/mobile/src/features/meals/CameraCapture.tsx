import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useIsFocused } from "expo-router";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  AppState,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "../../ui/Button";
import { colors, fonts, radius, spacing } from "../../ui/theme";
import { useAnalysisQuota } from "./analysis-api";
import { CaptureIcon, type CaptureIconName } from "./CaptureIcon";
import { pickMealPhoto, prepareMealPhoto, type MealPhoto } from "./photo";
import { scrim } from "./scrim";

const SCREEN_TRANSITION_MS = 300;

const FEW_ANALYSES = 3;

type CameraCaptureProps = {
  header: ReactNode;
  problem: string | null;
  onPhoto: (photo: MealPhoto) => void;
  onProblem: (message: string | null) => void;
  onWrite: () => void;
};

export function CameraCapture({
  header,
  problem,
  onPhoto,
  onProblem,
  onWrite,
}: CameraCaptureProps) {
  const camera = useRef<CameraView>(null);
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const [permission, requestPermission, refreshPermission] = useCameraPermissions();
  const [cameraReady, setCameraReady] = useState(false);
  const [screenSettled, setScreenSettled] = useState(false);
  const [working, setWorking] = useState(false);
  const { data: quota, refetch: refreshQuota } = useAnalysisQuota();
  const locked = quota?.remaining === 0;
  const notice = problem ?? (quota ? describeQuota(quota.remaining) : null);
  const granted = permission?.granted === true;
  const canShoot = granted && focused && cameraReady && !working && !locked;

  useFocusEffect(
    useCallback(() => {
      void refreshQuota();
      // Opening the camera while the screen is still sliding in drops frames.
      const settling = setTimeout(() => setScreenSettled(true), SCREEN_TRANSITION_MS);
      return () => {
        clearTimeout(settling);
        setScreenSettled(false);
        setCameraReady(false);
      };
    }, [refreshQuota]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      void refreshPermission();
      void refreshQuota();
    });
    return () => subscription.remove();
  }, [refreshPermission, refreshQuota]);

  async function loadPhoto(load: () => Promise<MealPhoto | null>, failureMessage: string) {
    setWorking(true);
    onProblem(null);
    try {
      const photo = await load();
      if (photo) onPhoto(photo);
    } catch {
      onProblem(failureMessage);
    } finally {
      setWorking(false);
    }
  }

  function shoot() {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    void loadPhoto(async () => {
      const picture = await camera.current?.takePictureAsync({ quality: 0.9 });
      return picture ? prepareMealPhoto(picture.uri) : null;
    }, "Não consegui tirar a foto. Tente de novo.");
  }

  return (
    <View style={styles.root}>
      {granted && focused && screenSettled ? (
        <CameraView
          ref={camera}
          style={StyleSheet.absoluteFill}
          facing="back"
          onCameraReady={() => setCameraReady(true)}
          onMountError={() => onProblem("A câmera não abriu. Use a galeria ou escreva o prato.")}
        />
      ) : null}
      {permission && !granted ? (
        <PermissionRequest canAsk={permission.canAskAgain} onAsk={() => void requestPermission()} />
      ) : null}
      {working ? (
        <View style={styles.working}>
          <ActivityIndicator color={colors.text} />
        </View>
      ) : null}

      <View style={[styles.top, { paddingTop: insets.top + spacing.md }]} pointerEvents="box-none">
        {header}
      </View>

      <View style={[styles.bottom, scrim]} pointerEvents="box-none">
        {notice ? (
          <Text
            style={[styles.message, problem && styles.problem]}
            accessibilityLiveRegion="polite"
          >
            {notice}
          </Text>
        ) : null}

        <View style={styles.controls}>
          <SideButton
            icon={locked ? "lock" : "gallery"}
            label="Galeria"
            disabled={working || locked}
            onPress={() =>
              void loadPhoto(pickMealPhoto, "Não consegui abrir essa foto. Tente outra.")
            }
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              locked ? "Câmera bloqueada até a meia-noite" : "Tirar foto do prato"
            }
            accessibilityState={{ disabled: !canShoot }}
            disabled={!canShoot}
            onPress={shoot}
            style={({ pressed }) => [
              styles.shutter,
              !canShoot && !locked && styles.disabled,
              locked && styles.shutterLocked,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.shutterCore, locked && styles.shutterCoreLocked]}>
              {locked ? <CaptureIcon name="lock" size={28} color={colors.textMuted} /> : null}
            </View>
          </Pressable>
          <SideButton icon="pencil" label="Escrever" disabled={working} onPress={onWrite} />
        </View>
      </View>
    </View>
  );
}

function describeQuota(remaining: number) {
  if (remaining === 0) return "A IA volta à meia-noite";
  if (remaining === 1) return "Resta 1 análise hoje";
  return remaining <= FEW_ANALYSES ? `Restam ${remaining} análises hoje` : null;
}

function PermissionRequest({ canAsk, onAsk }: { canAsk: boolean; onAsk: () => void }) {
  return (
    <View style={styles.permission}>
      <CaptureIcon name="camera" size={40} color={colors.brand} />
      <Text style={styles.permissionTitle}>Fotografe o prato</Text>
      <Text style={styles.permissionText}>
        {canAsk
          ? "A IA estima as calorias e você confere antes de salvar."
          : "A câmera está bloqueada para o HappyFit. Libere nos ajustes do celular, ou use a galeria e o texto."}
      </Text>
      {canAsk ? (
        <Button label="Permitir câmera" onPress={onAsk} />
      ) : (
        <Button label="Abrir ajustes" onPress={() => void Linking.openSettings()} />
      )}
    </View>
  );
}

type SideButtonProps = {
  icon: CaptureIconName;
  label: string;
  disabled: boolean;
  onPress: () => void;
};

function SideButton({ icon, label, disabled, onPress }: SideButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.side, disabled && styles.disabled, pressed && styles.pressed]}
    >
      <CaptureIcon name={icon} size={34} color={colors.text} />
      <Text style={styles.sideLabel}>{label}</Text>
    </Pressable>
  );
}

const SHUTTER_SIZE = 82;

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "space-between", backgroundColor: colors.night },
  top: { gap: spacing.sm, paddingHorizontal: spacing.lg - 4 },
  bottom: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg - 4,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  working: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(2, 10, 16, 0.5)",
  },
  permission: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: spacing.lg,
    paddingBottom: 180,
  },
  permissionTitle: { fontFamily: fonts.extraBold, fontSize: 20, color: colors.text },
  permissionText: {
    paddingBottom: spacing.sm,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    color: colors.textMuted,
  },
  message: {
    fontFamily: fonts.bold,
    fontSize: 16,
    textAlign: "center",
    color: colors.text,
  },
  problem: { color: colors.danger },
  controls: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  side: { width: 104, minHeight: 60, alignItems: "center", justifyContent: "center", gap: 4 },
  sideLabel: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  shutter: {
    width: SHUTTER_SIZE,
    height: SHUTTER_SIZE,
    padding: 6,
    borderRadius: radius.pill,
    borderWidth: 4,
    borderColor: colors.text,
  },
  shutterLocked: { borderColor: colors.line },
  shutterCore: { flex: 1, borderRadius: radius.pill, backgroundColor: colors.food },
  shutterCoreLocked: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
  },
  disabled: { opacity: 0.4 },
  pressed: { transform: [{ scale: 0.95 }] },
});
