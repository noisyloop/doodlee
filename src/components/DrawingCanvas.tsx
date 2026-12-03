import React, { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import {
  Canvas,
  Path,
  Skia,
  Image as SkiaImage,
  useCanvasRef,
  type SkImage,
  type SkPath,
  type SkPathBuilder,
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
    // The in-progress stroke is built incrementally; `live` holds the latest
    // immutable snapshot of it for rendering.
    const building = useRef<SkPathBuilder | null>(null);
    const [live, setLive] = useState<SkPath | null>(null);
    const [size, setSize] = useState({ width: 0, height: 0 });

    useImperativeHandle(ref, () => ({
      undo: () => setPaths((prev) => prev.slice(0, -1)),
      clear: () => {
        building.current = null;
        setLive(null);
        setPaths([]);
      },
      snapshot: () => canvasRef.current?.makeImageSnapshot() ?? null,
    }));

    const pan = usePanGesture({
      runOnJS: true,
      minDistance: 0,
      maxPointers: 1,
      onBegin: (e) => {
        const builder = Skia.PathBuilder.Make().moveTo(e.x, e.y);
        building.current = builder;
        setLive(builder.build());
      },
      onUpdate: (e) => {
        const builder = building.current;
        if (!builder) return;
        setLive(builder.lineTo(e.x, e.y).build());
      },
      onFinalize: () => {
        const builder = building.current;
        building.current = null;
        setLive(null);
        if (builder) {
          const finished = builder.build();
          setPaths((prev) => [...prev, finished]);
        }
      },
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

    const stroke = {
      color: strokeColor,
      style: "stroke" as const,
      strokeWidth,
      strokeCap: "round" as const,
      strokeJoin: "round" as const,
    };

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
              <Path key={i} path={p} {...stroke} />
            ))}
            {live ? <Path path={live} {...stroke} /> : null}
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
