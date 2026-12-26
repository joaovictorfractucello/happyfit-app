import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useIsFocused } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "../../ui/Button";
import { colors, fonts, radius, spacing } from "../../ui/theme";
import { useAnalysisQuota } from "./analysis-api";
import { CaptureIcon, type CaptureIconName } from "./CaptureIcon";
import { pickMealPhoto, prepareMealPhoto, type MealPhoto } from "./photo";

type CameraCaptureProps = {
  problem: string | null;
  onPhoto: (photo: MealPhoto) => void;
  onProblem: (message: string | null) => void;
  onWrite: () => void;
  onType: () => void;
};

export function CameraCapture({
  problem,
  onPhoto,
  onProblem,
  onWrite,
  onType,
}: CameraCaptureProps) {
  const camera = useRef<CameraView>(null);
  const focused = useIsFocused();
  const [permission, requestPermission, refreshPermission] = useCameraPermissions();
  const [cameraReady, setCameraReady] = useState(false);
  const [working, setWorking] = useState(false);
  const { data: quota, refetch: refreshQuota } = useAnalysisQuota();
  const locked = quota?.remaining === 0;
  const granted = permission?.granted === true;
  const canShoot = granted && focused && cameraReady && !working && !locked;

  useFocusEffect(
    useCallback(() => {
      void refreshQuota();
      return () => setCameraReady(false);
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
      <View style={styles.frame}>
        {granted && focused ? (
          <CameraView
            ref={camera}
            style={StyleSheet.absoluteFill}
            facing="back"
            onCameraReady={() => setCameraReady(true)}
            onMountError={() => onProblem("A câmera não abriu. Use a galeria ou escreva o prato.")}
          />
        ) : null}
        {permission && !granted ? (
          <PermissionRequest
            canAsk={permission.canAskAgain}
            onAsk={() => void requestPermission()}
          />
        ) : null}
        {working ? (
          <View style={styles.working}>
            <ActivityIndicator color={colors.text} />
          </View>
        ) : null}
      </View>

      {problem ? (
        <Text style={styles.problem} accessibilityLiveRegion="polite">
          {problem}
        </Text>
      ) : (
        <Text style={styles.quota}>{quota ? describeQuota(quota.remaining) : " "}</Text>
      )}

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
          accessibilityLabel={locked ? "Câmera bloqueada até a meia-noite" : "Tirar foto do prato"}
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
            {locked ? <CaptureIcon name="lock" size={26} color={colors.textMuted} /> : null}
          </View>
        </Pressable>
        {locked ? (
          <SideButton icon="text" label="Digitar" disabled={working} onPress={onType} />
        ) : (
          <SideButton icon="text" label="Escrever" disabled={working} onPress={onWrite} />
        )}
      </View>
    </View>
  );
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

function describeQuota(remaining: number): string {
  if (remaining === 0) return "A IA volta à meia-noite. Você ainda pode digitar.";
  return remaining === 1 ? "1 análise hoje" : `${remaining} análises hoje`;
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
      <CaptureIcon name={icon} size={24} color={colors.text} />
      <Text style={styles.sideLabel}>{label}</Text>
    </Pressable>
  );
}

const SHUTTER_SIZE = 76;

const styles = StyleSheet.create({
  root: { flex: 1, gap: 12, paddingBottom: spacing.sm },
  frame: {
    flex: 1,
    overflow: "hidden",
    borderRadius: 28,
    backgroundColor: colors.surface,
  },
  working: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(2, 10, 16, 0.5)",
  },
  permission: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: spacing.lg,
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
  quota: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    textAlign: "center",
    color: colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  problem: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    textAlign: "center",
    color: colors.danger,
  },
  controls: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  side: { width: 96, minHeight: 56, alignItems: "center", justifyContent: "center", gap: 6 },
  sideLabel: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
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
