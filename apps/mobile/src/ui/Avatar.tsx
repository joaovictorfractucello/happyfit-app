import { Image } from "expo-image";
import emperor from "../../assets/avatar/emperor.webp";

export function Avatar({ size }: { size: number }) {
  return <Image source={emperor} style={{ width: size, height: size, borderRadius: size / 2 }} />;
}
