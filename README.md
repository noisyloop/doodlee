# doodlee

An offline drawing app. No server, no tracking, no analytics, no Google Mobile
Services (GMS) dependencies. Everything happens on your device — your drawings
never leave the phone.

Built GrapheneOS-first, but it runs on any Android device.

## Features

- ✏️ Freehand drawing
- ↩️ Undo
- 🖼️ Import an image and draw over it
- 💾 Export your drawing as a PNG straight to the gallery

## Stack

- [Expo](https://expo.dev)
- [React Native](https://reactnative.dev)
- [react-native-skia](https://shopify.github.io/react-native-skia/) for the drawing surface

## Running locally

```sh
npm install
npx expo start
```

Then scan the QR code with [Expo Go](https://expo.dev/go).

## Building an APK

```sh
eas build --platform android
```

## Privacy

doodlee has no backend, no cloud config, no Firebase, and no analytics. It does
not depend on Google Mobile Services.

- **Import** uses the system photo picker, so the app only ever sees the one
  image you choose. It never asks to read your gallery.
- **Export** asks only to *add* a photo to your gallery (on Android 9 and older
  this is the storage-write permission). The PNG is encoded fresh from the
  canvas, so no location or camera metadata from an imported photo is copied.
- Camera, microphone, and all gallery-read permissions are explicitly blocked
  in the Android manifest, and Android cloud backup is turned off.

## License

[Apache 2.0](./LICENSE)
