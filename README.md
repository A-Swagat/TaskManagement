# Task Management App

## Architecture Choice
The application follows a **Modular Feature-based Architecture**. Logic is separated into independent features (Auth, Tasks) and core infrastructure (Store, Navigation, Service Layer) to ensure scalability and maintainability.
- **Redux Toolkit**: Centralized state management for UI and Authentication state.
- **Realm**: Chosen as the primary local database for its object-oriented API and superior performance compared to SQLite in React Native.
- **Service Pattern**: API and Database interactions are abstracted into services (`firebase.ts`, `realm.ts`) to decouple business logic from data sources.

## Libraries Used
- **React Native**: Core framework.
- **@react-navigation/native & @react-navigation/native-stack**: Navigation management.
- **@reduxjs/toolkit & react-redux**: State management.
- **Realm & @realm/react**: Persistent local storage.
- **@react-native-firebase (Auth, Firestore, Messaging)**: Backend services.
- **@notifee/react-native**: Local and scheduled push notifications.
- **react-native-config**: Environment-specific configuration.

## How to run the app in each environment
The app uses `react-native-config` to manage multiple environments.

### 1. Prerequisites
- **Firebase**: Create a project and place `google-services.json` (Android) in `android/app/` and `GoogleService-Info.plist` (iOS) in the project root.
- **Installation**: Run `npm install` and `npx pod-install` (for iOS).

### 2. Running the App
- **Development**:
  ```bash
  npm run android # or npm run ios
  ```
  Uses variables defined in `.env.development`.

- **Staging**:
  Configure your build variants (Android) or schemes (iOS) to point to `.env.staging`.
  ```bash
  npx react-native run-android --mode staging # Example
  ```

- **Production**:
  Configure your build variants (Android) or schemes (iOS) to point to `.env.production`.
  ```bash
  npx react-native run-android --mode release # Example
  ```

## Known Limitations
- **Platform Support**: The app has been developed and tested **only for Android**. While the codebase is cross-platform, iOS-specific configurations and testing have not been performed yet.
- **Manual Firebase Config**: Configuration files (`google-services.json`/`plist`) must be added manually before the first build.
- **On-Action Sync**: Data synchronization to Firestore occurs on task actions (add/update/delete); periodic background background-sync is not yet implemented.
- **Local Notification Permissions**: Users must manually grant notification permissions on first launch for reminders to function.
