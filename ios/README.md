# Ancestral for iPhone and iPad

Ancestral opens on the family farm. Its native iOS app bundles the same homestead, family settings and character dialogue as Android. The personal-signing project supports iOS 16 and later.

## Install or update on a family device

Open the family invite in Safari and tap **Install Ancestral**. Keep the existing app installed. For later releases, open **Phone → Updates → Install update** in Ancestral and confirm the iOS prompt. If it does not appear, tap **Open family installs**.

As the game opens, the signed app checks the private family feed and prepares the install link for a newer build. When you tap **Install update**, Ancestral checks the version, build number, expiration date and install manifest again. iOS downloads the app after you confirm. The private link stays inside the native app.

## Install from Xcode

1. Unzip **Ancestral-Xcode.zip** on a Mac and open **Ancestral.xcodeproj**.
2. Select the **Ancestral** target and open **Signing & Capabilities**. Choose your Apple development team. If Xcode requests a unique bundle identifier, set one assigned to your team.
3. Select your iPhone, iPad or a simulator as the run destination and click **Run**.

The **Ancestral-unsigned.ipa** download contains the arm64 iPhone and iPad build. It requires signing and a provisioning profile for installation on physical devices. Use the COO page’s **Open Ancestral** link to run the Home Screen edition directly in Safari.

## Staying signed in

Install updates over the existing app using the same family invite. Ancestral keeps this iPhone’s approval in Keychain, separate from saved games. If you open the app while the device is locked, it retries when you unlock. A connection failure after approval also retries with the original device key.

After deleting and reinstalling the app, Ancestral can restore access if iOS retained that key. If the key is gone, or you signed out or had your device disconnected, sign in again. The Safari edition has its own sign-in.

## Home Screen icon

In the native app, open **Settings → App icon** and tap **Use on Home Screen** to apply your choice. iOS displays a confirmation when the icon changes. The cabin is the default. Your choice of cabin or standing avatar stays in place until you change it.

## Messages and character voices

For optional chat alerts, open **What? → Settings** and turn on notifications. Family mail has a separate switch in the postbox. Allow notifications and Background App Refresh for Ancestral in iOS Settings. While the game is closed, iOS chooses when to check, so alerts can be delayed. The green pixel phone opens What? and the pixel envelope opens the postbox. Alerts keep names and message text off the lock screen. Tapping a What? alert leaves chats unread until you view them.

While alerts are on, Ancestral keeps a separate copy of the relevant sign-in key in this device’s Keychain for each background check. Turning off either switch removes that copy and clears those notifications. Signing out of What? also clears its alerts. Bedtime reminders have a separate switch.

The Ancestral inbox uses the same phone number and recovery key across platforms. For carrier texts, the native app opens the iOS Messages composer with the recipient, message and optional footnote filled in. You confirm sending in the composer. Incoming carrier texts and external email use the notifications from Messages and your mail app.

In Settings or **Teach their voice**, open **Connect agent**. **Continue with ChatGPT** authorizes direct requests against an eligible ChatGPT plan in Safari. The app keeps the account in Keychain and uses its discovered models for workshop edits and new greetings. **Paste a ChatGPT reply** and **Use an OpenAI API key** remain available. After a valid reply, **Teach their voice** saves that person's sentences in the family backup and uses them offline on the farm.

## Wobot

Open **Phone → Wobot** to type or dictate a question. Choose a screenshot to get help with what to tap. **Ask** sends the selected image and question through the connected ChatGPT plan or API key. When using **Paste a ChatGPT reply**, attach the screenshot yourself in ChatGPT. A draft link or QR code carries only the text. Anyone who sees it can read the draft.

Tap **Read aloud** to hear a reply. Automatic chooses an installed voice for the language of the answer. Tap **Stop** or begin dictation to cut it off. On iOS 17 and later, **Stop when I talk** uses the microphone during playback to detect speech on the device. It stops the reading without transcribing the interruption.

## Tubes

Open **Tubes → Library**, tap a recording’s download arrow, then choose **Audio** (MP3) or **Video** (MP4). Use recordings you have permission to save. The native iPhone app saves to **Files → On My iPhone → Ancestral → Downloads** by default. Choose a different folder through Files to grant access. The game receives a folder name and a device-local identifier. Downloads work without installing a separate app. Keep Ancestral open for long transfers because iOS limits background time.

The first Xcode build fetches the same pinned Python, yt-dlp, EJS, certifi and LAME sources used by the standalone [YTDL app](https://github.com/thedynamiclinker/thedynamiclinker.com/tree/7452cd42f6c243c6a9ea381f08c72b0baa27514a/native/ytdl-ios). The build checks the source digests, links the native bridge and packages the runtime with the app. The device needs no code downloads. After building, run the local transfer and cancellation checks with `PYTHONPATH=/path/to/Ancestral.app/app python3.13 -BS tests/tubes_engine.py` from this directory.

## Build

The repository's Xcode project reads the homestead from `../app/src/main/assets`. The downloadable Xcode project carries those assets in `Ancestral/Homestead`. The native and Home Screen editions have separate local storage. Use the family backup controls to transfer a saved homestead.

The iOS workflow packages the device app on push. Run it manually or add `[simulator]` to the commit message to also boot a synthetic household and check the farm, a resident’s saved voice, and Messages. To produce the same archives locally, run `bash scripts/package.sh "$PWD/packages" "$(mktemp -d)"` from this directory on a Mac with Xcode.
