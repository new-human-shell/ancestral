# Ancestral for Linux

**Ancestral** opens the full shared game in a maximized Linux window. **Ancestral TTY** is a standalone C homestead for a terminal or a Linux virtual console. It starts offline. No display server, Electron or Node runtime is needed to play the C game.

## Install or play once

| Where | Full game | C homestead |
| --- | --- | --- |
| Nix with flakes | `nix run github:new-human-shell/ancestral/master` | `nix run github:new-human-shell/ancestral/master#ancestral-tty` |
| Personal nix checkout | `nix run .#ancestral` | `nix run .#ancestral-tty` |
| wnix | `wnix pkg add ancestral` | `wnix pkg add ancestral-tty` |
| ix | `nix profile add ix#ancestral-desktop` | `nix profile add ix#ancestral` |

The full Nix package includes both commands. Run `ancestral` from your desktop or choose it in Games. Try `ancestral --windowed` or `ancestral --fullscreen`. Without a display it starts the native console game. Use `ancestral-tty` or `ancestral --tty` to play that version in a terminal window. On a Linux VT with working graphics, input and seat access, `ancestral --console` starts the full game in a private Cage session. Closing the game returns you to the console.

On ix the small console package is the default meaning of `ancestral`. Uncomment its line in `/etc/ix/configuration.nix` and run `ix-rebuild` to install it system-wide. The original image includes only the recipe.

[Linux downloads](https://github.com/new-human-shell/ancestral/releases) include the x86-64 AppImage and separate x86-64 terminal tarball. Check the downloaded files against SHA256SUMS, make the AppImage executable and run it, or extract the terminal archive and run `./ancestral`. The terminal binary needs libcurl, CA certificates and GLib 2. [Play in your browser](https://ld0.org/yhwh/ios/ancestral/) without installing anything.

## Shared world

Sign in with your invited email address or phone number. The desktop app keeps its own profile, separate from your regular browser. Back up local progress with the in-game tools before changing computers. The Updates app checks for new releases. Upgrade through your package manager or replace the AppImage to keep the installed files together.

| Action | Keys or mouse |
| --- | --- |
| Move | WASD, arrows or click the ground |
| Interact or choose a target | E, Enter or Space. Tab cycles targets |
| Use the equipped item | Right-click or F. Use [ and ] to cycle tools |
| Open phone | P, then arrows and Enter |
| Map, bag, clock, settings | M, B, T, I |
| Zoom | Wheel or − and +. Press 0 to reset |
| Controls and touch gamepad | ? or Keys |
| Back, fullscreen, quit | Esc, F11, Ctrl+Q |

The desktop and browser build the same game, books, locations, story, mini-games, interface and audio from the mobile source. The web adapter handles local storage, backups, invites, inbox, media and the ChatGPT handoff. Your OS handles external links and message drafts. Device-specific features depend on hardware and permission support. Use the browser alternatives such as file import and manual readings where available. BTS House loads its soundtrack from Cloudflare on demand. The Seoul show can also play your previously saved Angry BTS playlists. Android carrier SMS, health sensors, background push and device administration are not emulated. The Linux window recorder captures only Ancestral. Wobot opens game apps offline. Use your browser’s dictation and installed speech voices where available. Typing, starting dictation or pressing Stop interrupts reading. Use the ChatGPT handoff to ask questions and attach a screenshot directly in ChatGPT. Wobot can make a QR code or share a link containing the draft text. The [Wobot companion](https://ld0.org/wobot/) lets you review it on another device. Live screen control, tool setup and TV pairing use the installed Android Wobot app.

Cutie Sort uses the browser's vibration API for optional tap feedback. On computers and browsers without vibration support, the game plays normally without haptics.

## C homestead

Use **?** or **F1** for help. **G** walks to your kitchen garden. Choose an open bed and plant a seed. The outdoor beds water themselves, sprout after 15 seconds and ripen after a minute. **I** shows your harvest. **B** opens the bookshelf indoors. **T** switches the clock. Use **+** and **−** to zoom or **0** for automatic scaling. Press **Ctrl+L** to repaint the terminal. Garden progress stays in the local family backup. The story, online map and phone apps run in the graphical game and browser.

A 256-color UTF-8 terminal shows the full farm palette. A Linux console uses its own palette.

You arrive on Farm lane as the character from your own profile. Walk with the arrows or WASD. On the numeric keypad, use 7, 9, 1 and 3 to walk diagonally. Space or Enter opens the nearby door, talks to a resident, or uses the house phone. Click a door, resident, phone, or stretch of ground to walk to it. The farmhouse is right in front of you and other family homes lie west along the lane.

Spouses, children and family pets live with you by default. In **Family → Add pet**, choose **Solomon** for an orange tabby, or pick a dog, cat or rabbit and a breed or coat. Confirm or edit the name to add your pet. Walk up to a pet and press Space to spend time with them. Talk to a resident to see a local farm greeting or read their own incoming Ancestral messages. The house phone connects you to relatives who live elsewhere. In the C game these conversations use Ancestral’s inbox.

Press **V** or click **Teach their voice** on a farm greeting. Choose **Add a note** for a blank entry. **Save note** appends it to this person’s voice history, where you can open any earlier entry or move it to **Trash**. Open **Trash** to restore a note. Choose **Saved greetings** to switch between earlier sets offline. Trashing a note hides any greetings that used it until you restore the note. **Generate greetings from latest note** sends only the most recent untrashed description along with your name and the selected profile’s name, relationship, age, interests and skills to your signed-in Codex CLI. On success, the open conversation immediately shows a new line. Their saved lines work offline and travel in the family backup. If you use Codex on another device, importing its family backup brings the same voice to Linux.

Press **M** or click **Settings** to open the family, ideas, messages, Workshop, and backup tools. **Homes & residents** lets you rename a house or move someone between homes. Choose **Automatic** to let their relationship determine where they live again. An exported family backup includes these choices.

Menus accept arrows or j/k, Enter to open, and Esc to go back. **Esc** from Settings returns you to the farm. **Q** from the farm closes the application. Family profiles open for reading. Select **Edit profile** for text or appearance. Ideas hold collaborators, tasks, revenue targets, notes and GitHub links.

In **Family**, hold and drag a member to a new position. On a keyboard, highlight a member, press Space, move with the arrows and press Enter. Home and End take the selected member to the top or bottom. Esc cancels a move.

In **Edit profile → Appearance → Presets**, highlight a look to preview it. Enter or a click applies the look, and Esc leaves it unchanged. The features, colors and visual age stay editable. Picking a look keeps the person’s name, birthday and other profile details.

## Play together

In the C homestead, press **M** then **7** for **Shared world**. You can also start the executable or AppImage with `--world`. Use your invitation or link your browser from a verified device. On a bare console, follow the printed [family link](https://ld0.org/yhwh/ios/ancestral/#family-keys) on any device with a browser.

The shared map and verified character run in your regular browser. Your browser remembers the link. The standalone terminal homestead stays playable offline, and your local family file and inbox credentials stay on disk.

## Bring your family from Android

1. On the phone, open **About → Export backup** and copy that JSON file to the computer.
2. In the C game, open **Backups → Import family backup**. Choose the file and confirm. Open **Family** to find your people and portraits.
3. To move back, use **Export family backup** on Linux, then **About → Restore backup** on Android. An import replaces the destination family. Export first to keep both prior versions.

The standalone executable also accepts `--import /path/to/family.json` and `--export /path/to/backup.json`. The console game uses `$XDG_DATA_HOME/ancestral`, normally `~/.local/share/ancestral`. Set `ANCESTRAL_HOME` to change the data directory. Concurrent family edits are checked before saving. Moving a backup is manual. Only messages sync through the relay.

## Use the same inbox on the phone and computer

On Android open **Messages → Show recovery key**. On Linux open **Messages → Restore an existing inbox** and enter the same phone number and key. Only existing phone inboxes are supported. New players use an invitation sent by email or SMS from the game. Someone with the recovery key can read and send from that inbox. Keep it private. The local key lives in `inbox.json` and is excluded from family and snippet exports. Carrier SMS uses the Android app. Linux, browser and Apple clients can request sign-in texts but cannot act as the SMS sender. The organizer’s Android phone or a configured SMS provider sends them.

## Workshop

Import or export an Android snippet collection from **Workshop**. The C workshop supports notes, numeric fields, checkboxes, steppers, sliders, lists, values, meters, formulas, homestead metrics, filtered records, pixel art, variable-setting buttons and reviewed family mutations. Open an imported tool from the Workshop menu. Android-specific controls, custom JavaScript plugins and feature pages stay in the bundle for use on the phone.

Use **Review changes from a JSON file** to preview family, note, portrait, idea or task edits offline. The format is the same array of operations accepted by the Android family agent. For example:

```json
[{"op":"addPerson","name":"Rowan"},{"op":"addNote","person":"Rowan","kind":"Interest","body":"Growing peppers"}]
```

Use **Install a tool from JSON** to add a declarative tool, or **Design a tool with Codex** to generate one from a description. Each tool is shown for review before installation.

With a signed-in Codex CLI on your PATH, **Ask Codex for family changes** sends your typed request and presents the resulting operations for review. The family file and inbox key are not included in the prompt. Undo restores the previous family while the saved state still matches the reviewed change.

## Build

For the C program install GNU Make 4.3+, a C compiler, Python 3, Node 18+, pkg-config, libcurl development files and GLib 2. Portraits, books, seed rules and release information are generated at build time from the mobile assets.

```sh
make -C desktop -j2
make -C desktop check
./desktop/ancestral
```

Use Node 24 for Electron. From the repository root run the following.

```sh
cd desktop/electron
npm ci
npm start
npm run package
```

For a Nix build use `nix build .#ancestral` or `nix build .#ancestral-tty`. The Nix recipe uses the system Electron and the same web publisher directly, without npm. To update the three distro pins after a release, run `python3 desktop/linux/pin.py ../nix ../wnix ../ix` from Ancestral with the matching checkouts present. Review and commit each pin in its own repository.

## Communication

On Android, SMS uses the carrier and Email connects directly to IMAP and SMTP. Both open on New World. In SMS, this shows texts sent through Ancestral, replies and incoming texts from joined contacts. Old World shows all carrier texts. Conversation history, message read status and SMS alerts use the Android SMS provider. On iOS both use the in-app system composers. Browser and Linux builds hand drafts to the configured handler. What? chats use the signed-in Ancestral account. What? and IMAP notification controls require the native app. Both Android and iOS support periodic What? alerts. Android also offers fast checks with a quiet status notification. Web and Linux show the unread badge during play. Voice notes require a supported microphone and media recorder. Drag the line inside a note to seek. What? shows a still frame for shared clips up to 8 MB and fetches the video when you press Play. Link cards open HTTPS destinations in your browser.

## LuTube

Open LuTube from your own phone. The web and Linux versions share the approved video shelf, offline poster art and family prompts. Watching on those platforms requires a connection. Use Android or iOS to save movies for offline playback. The standalone app and Ancestral keep separate download records.

## Tubes

Browser and Linux builds show the same offline covers, search, favorites and YouTube player. Downloading MP3 and MP4 files and automatically finding them for offline replay require the native phone app. Browser and Linux builds keep the YouTube player. In **Videos → Local**, choose **Open videos** to watch files. **Add folder** appears when the browser supports directory access. You may need to grant access again after a restart. Private browsing may remember folders only for the session. Leave it playing to use the top bar. The browser or desktop host controls background playback and support for media keys. Android and iOS use native lock-screen controls for local playback. The download arrow appears only when the native Tubes bridge is present. Use the player's external link to open the original video in a browser.
