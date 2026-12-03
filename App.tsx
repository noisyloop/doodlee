import React, { useCallback, useRef } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import {
  DrawingCanvas,
  type DrawingCanvasHandle,
} from "./src/components/DrawingCanvas";
import { Toolbar } from "./src/components/Toolbar";
import { useImageImport } from "./src/hooks/useImageImport";
import { useExport } from "./src/hooks/useExport";

export default function App() {
  const canvasRef = useRef<DrawingCanvasHandle>(null);
  const { image, importImage, clearImage } = useImageImport();
  const makeSnapshot = useCallback(
    () => canvasRef.current?.snapshot() ?? null,
    []
  );
  const { exportPng } = useExport(makeSnapshot);

  const handleUndo = useCallback(() => canvasRef.current?.undo(), []);
  const handleClear = useCallback(() => {
    canvasRef.current?.clear();
    clearImage();
  }, [clearImage]);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.root}>
          <StatusBar style="dark" />
          <DrawingCanvas ref={canvasRef} image={image} />
          <Toolbar
            onUndo={handleUndo}
            onImport={importImage}
            onExport={exportPng}
            onClear={handleClear}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
});
