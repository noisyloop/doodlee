import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface Props {
  onUndo: () => void;
  onImport: () => void;
  onExport: () => void;
  onClear: () => void;
}

/**
 * Bottom action bar: undo, import an image to draw over, export a PNG,
 * and clear the canvas.
 */
export function Toolbar({ onUndo, onImport, onExport, onClear }: Props) {
  return (
    <View style={styles.bar}>
      <ToolButton label="Undo" onPress={onUndo} />
      <ToolButton label="Import" onPress={onImport} />
      <ToolButton label="Export" onPress={onExport} />
      <ToolButton label="Clear" onPress={onClear} />
    </View>
  );
}

function ToolButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: "#f5f5f5",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#dddddd",
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#ffffff",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#cccccc",
  },
  buttonPressed: {
    backgroundColor: "#e8e8e8",
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111111",
  },
});
