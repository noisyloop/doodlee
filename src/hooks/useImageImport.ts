import { useCallback, useState } from "react";
import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Skia, type SkImage } from "@shopify/react-native-skia";

/**
 * Largest image we'll decode, in pixels (~24 MP). A decoded RGBA bitmap costs
 * 4 bytes per pixel, so an unbounded image (or a crafted "decompression bomb")
 * could exhaust memory and crash the app.
 */
const MAX_PIXELS = 24_000_000;

/**
 * Picks an image and decodes it into a Skia image that can be drawn
 * underneath the freehand strokes.
 *
 * Uses the system photo picker (Android 13+ / iOS PHPicker), which hands the
 * app only the image the user chose, so no gallery-read permission is needed.
 */
export function useImageImport() {
  const [image, setImage] = useState<SkImage | null>(null);

  const importImage = useCallback(async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 1,
        exif: false,
        base64: false,
        allowsMultipleSelection: false,
        // Stay offline: don't fetch cloud-only items (e.g. iCloud originals).
        shouldDownloadFromNetwork: false,
      });

      if (result.canceled || !result.assets.length) {
        return;
      }

      const asset = result.assets[0];
      if (asset.width * asset.height > MAX_PIXELS) {
        Alert.alert("Image too large", "Please pick a smaller image.");
        return;
      }

      const data = await Skia.Data.fromURI(asset.uri);
      const decoded = Skia.Image.MakeImageFromEncoded(data);
      if (
        !decoded ||
        decoded.width() * decoded.height() > MAX_PIXELS
      ) {
        Alert.alert("Can't open image", "That file couldn't be used.");
        return;
      }
      setImage(decoded);
    } catch {
      Alert.alert("Can't open image", "That file couldn't be used.");
    }
  }, []);

  const clearImage = useCallback(() => setImage(null), []);

  return { image, importImage, clearImage };
}
