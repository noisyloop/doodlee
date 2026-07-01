import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import {
  Canvas,
  Path,
  Skia,
  Image as SkiaImage,
  useCanvasRef,
  type SkImage,
  type SkPath,
} from "@shopify/react-native-skia";

export interface DrawingCanvasHandle {
  undo: () => void;
  clear: () => void;
  snapshot: () => SkImage | null;
}

interface Props {
  image: SkImage | null;
  strokeColor?: string;
  strokeWidth?: number;
}

/**
 * The drawing surface. Renders an optional imported image underneath and
 * captures freehand strokes as Skia paths. Exposes undo/clear/snapshot
 * to the parent via a ref.
 */
export const DrawingCanvas = forwardRef<DrawingCanvasHandle, Props>(
  ({ image, strokeColor = "#111111", strokeWidth = 4 }, ref) => {
    const canvasRef = useCanvasRef();
    const [paths, setPaths] = useState<SkPath[]>([]);
    const currentPath = useRef<SkPath | null>(null);
    const [, forceRender] = useState(0);
    const [size, setSize] = useState({ width: 0, height: 0 });

    useImperativeHandle(ref, () => ({
      undo: () => setPaths((prev) => prev.slice(0, -1)),
      clear: () => setPaths([]),
      snapshot: () => canvasRef.current?.makeImageSnapshot() ?? null,
    }));

    const pan = Gesture.Pan()
      .runOnJS(true)
      .onStart((e) => {
        const path = Skia.Path.Make();
        path.moveTo(e.x, e.y);
        currentPath.current = path;
        forceRender((n) => n + 1);
      })
      .onUpdate((e) => {
        currentPath.current?.lineTo(e.x, e.y);
        forceRender((n) => n + 1);
      })
      .onEnd(() => {
        if (currentPath.current) {
          const finished = currentPath.current;
          setPaths((prev) => [...prev, finished]);
          currentPath.current = null;
          forceRender((n) => n + 1);
        }
      });

    // Fit the imported image into the canvas while preserving aspect ratio.
    let imageRect: { x: number; y: number; width: number; height: number } | undefined;
    if (image && size.width > 0 && size.height > 0) {
      const scale = Math.min(
        size.width / image.width(),
        size.height / image.height()
      );
      const width = image.width() * scale;
      const height = image.height() * scale;
      imageRect = {
        x: (size.width - width) / 2,
        y: (size.height - height) / 2,
        width,
        height,
      };
    }

    return (
      <View
        style={styles.fill}
        onLayout={(e) =>
          setSize({
            width: e.nativeEvent.layout.width,
            height: e.nativeEvent.layout.height,
          })
        }
      >
        <GestureDetector gesture={pan}>
          <Canvas style={styles.fill} ref={canvasRef}>
            {image && imageRect ? (
              <SkiaImage
                image={image}
                x={imageRect.x}
                y={imageRect.y}
                width={imageRect.width}
                height={imageRect.height}
              />
            ) : null}
            {paths.map((p, i) => (
              <Path
                key={i}
                path={p}
                color={strokeColor}
                style="stroke"
                strokeWidth={strokeWidth}
                strokeCap="round"
                strokeJoin="round"
              />
            ))}
            {currentPath.current ? (
              <Path
                path={currentPath.current}
                color={strokeColor}
                style="stroke"
                strokeWidth={strokeWidth}
                strokeCap="round"
                strokeJoin="round"
              />
            ) : null}
          </Canvas>
        </GestureDetector>
      </View>
    );
  }
);

DrawingCanvas.displayName = "DrawingCanvas";

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
