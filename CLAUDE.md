# CLAUDE.md

Guidance for working in the doodlee repository.

## What this is

doodlee is an offline drawing app built with Expo, React Native, and
react-native-skia. It runs entirely on-device: freehand drawing, undo, importing
an image to draw over, and exporting the result as a PNG to the gallery.

## Hard rules

- No backend, no server, no cloud config, no Firebase, no analytics.
- No Google Mobile Services (GMS) dependencies anywhere.
- GrapheneOS-first, but must run on any Android.
- Keep it simple. Don't add a network layer or telemetry.

## Layout

```
index.ts                         Entry point: registers the App component
App.tsx                          App root: wires the canvas + toolbar together
src/components/DrawingCanvas.tsx  Skia drawing surface (strokes + imported image)
src/components/Toolbar.tsx        Bottom action bar: undo / import / export / clear
src/hooks/useExport.ts           Snapshot the canvas and save a PNG to the gallery
src/hooks/useImageImport.ts      Pick an image and decode it into a Skia image
package.json                     Dependencies and scripts
app.json                         Expo config, permissions, and blocked permissions
```

## Permissions

The app should request as little as possible. Import uses the system photo
picker (no read permission); export asks for write-only gallery access.
`app.json` blocks every read/camera/mic permission that Expo plugins would
otherwise add. If you add a dependency, check the merged manifest with
`npx expo config --type introspect` and block anything it doesn't need.

## Running

```sh
npm install
npx expo start
npm run typecheck
```

## Building

```sh
eas build --platform android
```
