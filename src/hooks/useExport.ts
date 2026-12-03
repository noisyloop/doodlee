import { useCallback, useRef } from "react";
import { Alert } from "react-native";
import { Asset, requestPermissionsAsync } from "expo-media-library";
import { File, Paths } from "expo-file-system";
import { ImageFormat, type SkImage } from "@shopify/react-native-skia";

type Snapshot = () => SkImage | null;

/**
 * Exports the current canvas as a PNG and saves it to the device gallery.
 * Everything happens on-device; nothing leaves the phone.
 *
 * The PNG is freshly encoded from canvas pixels, so no EXIF/GPS metadata from
 * an imported photo is carried into the export. The temporary file in the app
 * cache is deleted as soon as the gallery has its own copy.
 */
export function useExport(makeSnapshot: Snapshot) {
  const busy = useRef(false);

  const exportPng = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;

    let tmp: File | null = null;
    try {
      const snapshot = makeSnapshot();
      if (!snapshot) {
        Alert.alert("Nothing to export", "Draw something first.");
        return;
      }

      // writeOnly: only ask to add to the gallery, never to read it.
      const permission = await requestPermissionsAsync(true, []);
      if (!permission.granted) {
        Alert.alert(
          "Permission needed",
          "Allow doodlee to add photos so it can save your drawing."
        );
        return;
      }

      const bytes = snapshot.encodeToBytes(ImageFormat.PNG, 100);
      tmp = new File(Paths.cache, `doodlee-${Date.now()}.png`);
      await tmp.write(bytes);

      await Asset.create(tmp.uri);
      Alert.alert("Saved", "Your drawing is in the gallery.");
    } catch {
      Alert.alert("Export failed", "Your drawing could not be saved.");
    } finally {
      try {
        if (tmp?.exists) tmp.delete();
      } catch {
        // Best effort: the OS may also clear the cache directory.
      }
      busy.current = false;
    }
  }, [makeSnapshot]);

  return { exportPng };
}
