import React, { useCallback, useRef } from "react";
import { SafeAreaView, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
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
  const { image, importImage } = useImageImport();
  const { exportPng } = useExport(() => canvasRef.current?.snapshot() ?? null);

  const handleUndo = useCallback(() => canvasRef.current?.undo(), []);
  const handleClear = useCallback(() => canvasRef.current?.clear(), []);

  return (
    <GestureHandlerRootView style={styles.root}>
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
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
});
