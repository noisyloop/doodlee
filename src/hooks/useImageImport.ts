import { useCallback, useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { Skia, SkImage } from "@shopify/react-native-skia";

/**
 * Picks an image from the device library and decodes it into a Skia image
 * that can be drawn underneath the freehand strokes.
 */
export function useImageImport() {
  const [image, setImage] = useState<SkImage | null>(null);

  const importImage = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      base64: true,
    });

    if (result.canceled || !result.assets.length) {
      return;
    }

    const asset = result.assets[0];
    if (!asset.base64) {
      return;
    }

    const data = Skia.Data.fromBase64(asset.base64);
    const decoded = Skia.Image.MakeImageFromEncoded(data);
    if (decoded) {
      setImage(decoded);
    }
  }, []);

  const clearImage = useCallback(() => setImage(null), []);

  return { image, importImage, clearImage };
}
