
# Gamified Kids App (Expo) - Prototype

This archive contains a playable Expo React Native prototype with:
- Game Map
- Math Race, Word Puzzle, Memory Flip mini-games
- Avatar + pet progression
- Coins, XP, Shop
- Confetti and simple sounds

## Files
- App.js - main Expo app file
- package.json - dependencies and scripts

## How to run on your Android (Vivo Y28)

### 1) Prerequisites on your computer
- Install Node.js (LTS)
- Install Expo CLI (optional): `npm install -g expo-cli` or use `npx expo start`

### 2) Run locally and open with Expo Go
1. Extract this archive or copy files into a new folder `gamified-kids-app`.
2. In terminal:
   ```
   cd gamified-kids-app
   npm install
   npx expo start
   ```
3. Install **Expo Go** on your Vivo Y28 from Play Store.
4. Open Expo Go and scan the QR code shown in the terminal/browser. The app opens instantly.

### 3) Build a standalone APK (optional, requires EAS)
1. Install EAS CLI: `npm install -g eas-cli`
2. Login and configure: `eas login` and `eas build:configure`
3. Build: `eas build -p android --profile preview` (or `--profile production` to get an AAB)
4. Download the APK/AAB and install on your phone.

> Note: Building via EAS may require an Expo account and some configuration. If you prefer, I can give exact EAS config and help with the build.

## What's next
- Replace placeholder assets (sounds, images) with your own.
- Hook up Supabase or Firebase for persistence (I can provide step-by-step).
- I can also produce the built APK if you want and provide it.



## Upgrades included in this package

- Supabase client scaffold (`supabaseClient.js`) to persist users (coins/xp/level)
- EAS build config (`eas.json`) for quick APK/AAB builds
- Lottie placeholder usage instructions (install `lottie-react-native` and `react-native-svg`)
- SFX placeholders in `assets/sfx/` (you should replace with real files)

## Quick Supabase steps
1. Create a Supabase project at https://app.supabase.com
2. Create a table `profiles` with columns: `id` (text primary key), `coins` (int), `xp` (int), `level` (int)
3. Copy your project URL and anon key into `supabaseClient.js`.
4. Use `supabase.from('profiles').upsert({ id: userId, coins, xp, level })` to save progress.

## Quick EAS build steps
1. Install EAS CLI: `npm install -g eas-cli`
2. `eas login` with your Expo account
3. `eas build -p android --profile preview` to build an APK
4. Download and install the APK on your Vivo Y28.

## Lottie (animated pets / map)
- Install native dependencies:
  - `npx expo install lottie-react-native react-native-svg`
- Use in code: `import LottieView from 'lottie-react-native';` and load a `.json` Lottie file in `assets/lottie/`.

