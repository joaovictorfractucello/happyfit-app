const apiUrl = process.env.EXPO_PUBLIC_API_URL;

if (!apiUrl) throw new Error("EXPO_PUBLIC_API_URL não definida (veja apps/mobile/.env.example)");

export const API_URL = apiUrl.replace(/\/$/, "");

export const DOWNLOAD_URL =
  process.env.EXPO_PUBLIC_DOWNLOAD_URL ||
  "https://github.com/joaovictorfractucello/happyfit-app/releases/latest";
