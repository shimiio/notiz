# Notiz

An offline appointment diary for one person who visits clients at home. The interface is Ukrainian.
An entry is one line, as on paper: `16:00 Юля фарбування 60`.

React, TypeScript, Vite and Tailwind inside a [Capacitor](https://capacitorjs.com) Android app.
Data lives in SQLite on the phone; there is no server and no account.

## Development

```
npm install
npm run dev          # in the browser, with made-up data
npm run dev:phone    # the same, open to phones on the same Wi-Fi
npm test
```

| Where | What |
|---|---|
| `src/domain/` | dates, reading the line, reminder planning, backup format; no UI, tested |
| `src/phone.ts` | notifications, sharing, system settings |
| `src/storage.ts` | SQLite on the phone, localStorage in the browser |
| `src/i18n.ts` | every text the user sees |
| `android/` | the Android shell around the page |

## Building the APK

Needs Android Studio. `JAVA_HOME` points to its `jbr` folder, `ANDROID_HOME` to the Android SDK.

```
npm run build
npx cap sync android
cd android
./gradlew assembleDebug      # test app "Notiz тест", installs next to the real one
./gradlew assembleRelease    # the real app
```

Raise `versionCode` in `android/app/build.gradle` for every release.

### Signing key

Android only installs an update signed with the same key. **Losing the key or its password means the
app has to be uninstalled, with its data, to get a new version.** Keep a copy of both outside this computer.

Create the key once, outside the repository:

```
keytool -genkeypair -keystore notiz.jks -alias notiz -keyalg RSA -keysize 4096 -validity 20000 -dname "CN=Notiz"
```

Then create `android/keystore.properties` (ignored by git):

```
storeFile=C:/path/to/notiz.jks
password=...
```
