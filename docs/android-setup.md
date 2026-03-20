# Android Setup

NetQuest+ is already synced into [`android/`](C:/Users/sintu/Documents/NetQuest+/android), but Windows still needs a local JDK and Android SDK before `assembleDebug` will work.

## 1. Install Android Studio

Install Android Studio on Windows and include these components:

- Android SDK
- Android SDK Platform-Tools
- Android SDK Command-line Tools

Typical install paths:

- Android Studio JDK: `C:\Program Files\Android\Android Studio\jbr`
- Android SDK: `%LOCALAPPDATA%\Android\Sdk`

## 2. Set environment variables

Open Windows "Environment Variables" and add:

```text
JAVA_HOME=C:\Program Files\Android\Android Studio\jbr
ANDROID_SDK_ROOT=C:\Users\<your-user>\AppData\Local\Android\Sdk
```

Also add these folders to `Path` if they are not already present:

```text
%JAVA_HOME%\bin
%ANDROID_SDK_ROOT%\platform-tools
%ANDROID_SDK_ROOT%\cmdline-tools\latest\bin
```

After saving, close and reopen the terminal.

## 3. Run the local doctor

This repo now includes a preflight check:

```powershell
npm.cmd run android:doctor
```

It verifies:

- `JAVA_HOME`
- `java`
- `ANDROID_SDK_ROOT`
- `sdkmanager`
- `adb`
- `android\gradlew.bat`
- `android\local.properties`

If `android\local.properties` is missing, first try:

```powershell
npm.cmd run android:prepare
```

If you prefer Android Studio to create it automatically, open the Android project once:

```powershell
npm.cmd run cap:open:android
```

Android Studio usually creates `local.properties` automatically on first open.

## 4. Build the app

From the project root:

```powershell
npm.cmd run android:prepare
npm.cmd run build
npm.cmd run sync:mobile
android\gradlew.bat assembleDebug
```

Or use the bundled one-shot command:

```powershell
npm.cmd run android:debug
```

If the build succeeds, the debug APK is usually created under:

```text
android\app\build\outputs\apk\debug\app-debug.apk
```

## 5. Common errors

### `JAVA_HOME is not set and no 'java' command could be found`

- Install Android Studio
- Set `JAVA_HOME` to the bundled `jbr`
- Reopen the terminal

### `ANDROID_SDK_ROOT` missing

- Point it to your SDK folder
- Reopen the terminal

### `local.properties` missing

- Open the Android project once in Android Studio
- Or create `android\local.properties` with:

```text
sdk.dir=C:\\Users\\<your-user>\\AppData\\Local\\Android\\Sdk
```

### `sdkmanager` or `adb` missing

- Open Android Studio
- Go to `Settings -> Android SDK`
- Install `Android SDK Command-line Tools`
- Install `Android SDK Platform-Tools`
