import { useCallback } from "react";
import { Alert } from "react-native";
import * as MediaLibrary from "expo-media-library";
import * as FileSystem from "expo-file-system";
import type { SkImage } from "@shopify/react-native-skia";

type Snapshot = () => SkImage | null;

/**
 * Exports the current canvas as a PNG and saves it to the device gallery.
 * Everything happens on-device; nothing leaves the phone.
 */
export function useExport(makeSnapshot: Snapshot) {
  const exportPng = useCallback(async () => {
    const snapshot = makeSnapshot();
    if (!snapshot) {
      Alert.alert("Nothing to export", "Draw something first.");
      return;
    }

    const permission = await MediaLibrary.requestPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Allow gallery access to save your drawing.");
      return;
    }

    const base64 = snapshot.encodeToBase64();
    const path = `${FileSystem.cacheDirectory}doodlee-${Date.now()}.png`;
    await FileSystem.writeAsStringAsync(path, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    await MediaLibrary.saveToLibraryAsync(path);
    Alert.alert("Saved", "Your drawing is in the gallery.");
  }, [makeSnapshot]);

  return { exportPng };
}
