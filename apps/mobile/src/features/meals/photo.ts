import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";

export type MealPhoto = { uri: string; base64: string };

const MAX_SIDE = 1280;
const JPEG_QUALITY = 0.8;

// Regravar a imagem também descarta o EXIF, onde o celular guarda a localização.
export async function prepareMealPhoto(uri: string): Promise<MealPhoto> {
  const context = ImageManipulator.manipulate(uri, { maxWidth: MAX_SIDE, maxHeight: MAX_SIDE });
  const image = await context.renderAsync();
  const saved = await image.saveAsync({
    format: SaveFormat.JPEG,
    compress: JPEG_QUALITY,
    base64: true,
  });
  if (!saved.base64) throw new Error("Image was saved without base64");
  return { uri: saved.uri, base64: saved.base64 };
}

export async function pickMealPhoto(): Promise<MealPhoto | null> {
  const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: "images" });
  const asset = picked.assets?.[0];
  return asset ? prepareMealPhoto(asset.uri) : null;
}
