# Ancestral for Linux

Open the same homestead in an Electron window or directly on a Linux virtual console. Both interfaces run the same C executable and open the same local data folder. A 256-color UTF-8 terminal shows the full farm palette. The Linux console maps the art onto its available colors.

## Run

The x86-64 downloads are at [the family download page](https://thedynamiclinker.com/yhwh/linux/ancestral/).

```sh
# Graphical desktop
chmod +x Ancestral-0.19.10-linux-x64.AppImage
./Ancestral-0.19.10-linux-x64.AppImage

# Terminal, including a bare Linux TTY
tar -xzf Ancestral-0.19.10-tty-linux-x64.tar.gz
./ancestral
```

The terminal executable uses system libcurl and CA certificates for messaging, and the GLib Unicode library for discovery hearts. An AppImage on a system without FUSE can be started with `APPIMAGE_EXTRACT_AND_RUN=1 ./Ancestral-0.19.10-linux-x64.AppImage`.

You arrive on Farm lane as the character from your own profile. Walk with the arrows or WASD. On the numeric keypad, use 7, 9, 1 and 3 to walk diagonally. Space or Enter opens the nearby door, talks to a resident, or uses the house phone. Click a door, resident, phone, or stretch of ground to walk to it. The farmhouse is right in front of you and other family homes lie west along the lane.

Spouses, children and family pets live with you by default. In **Family → Add pet**, choose **Solomon** for an orange tabby, or pick a dog, cat or rabbit and a breed or coat. Confirm or edit the name to add your pet. Walk up to a pet and press Space to spend time with them. Talk to a resident to see a local farm greeting or read their own incoming Ancestral messages. The house phone connects you to relatives who live elsewhere. On Linux these conversations use Ancestral’s inbox.

Press **V** or click **Teach their voice** on a farm greeting. Choose **Add a note** for a blank entry. **Save note** appends it to this person’s voice history, where you can open any earlier entry or move it to **Trash**. Open **Trash** to restore a note. Choose **Saved greetings** to switch between earlier sets offline. Trashing a note hides any greetings that used it until you restore the note. **Generate greetings from latest note** sends only the most recent untrashed description along with your name and the selected profile’s name, relationship, age, interests and skills to your signed-in Codex CLI. On success, the open conversation immediately shows a new line. Their saved lines work offline and travel in the family backup. If you use Codex on another device, importing its family backup brings the same voice to Linux.

Press **M** or click **Settings** to open the family, ideas, messages, Workshop, and backup tools. **Homes & residents** lets you rename a house or move someone between homes. Choose **Automatic** to let their relationship determine where they live again. An exported family backup includes these choices.

Menus accept arrows or j/k, Enter to open, and Esc to go back. **Esc** from Settings returns you to the farm. **Q** from the farm closes the application. Family profiles open for reading. Select **Edit profile** for text or appearance. Ideas hold collaborators, tasks, revenue targets, notes and GitHub links.

In **Family**, hold and drag a member to a new position. On a keyboard, highlight a member, press Space, move with the arrows and press Enter. Home and End take the selected member to the top or bottom. Esc cancels a move.

In **Edit profile → Appearance → Presets**, highlight a look to preview it. Enter or a click applies the look, and Esc leaves it unchanged. The features, colors and visual age stay editable. Picking a look keeps the person’s name, birthday and other profile details.

## Play together

From either desktop interface, press **M** then **7** for **Shared world**. You can also start the executable or AppImage with `--world`. Use your invitation or link your browser from a verified device. On a bare console, follow the printed [family link](https://ld0.org/yhwh/ios/ancestral/#family-keys) on any device with a browser.

The shared map and verified character run in your regular browser. Your browser remembers the link. The standalone terminal homestead stays playable offline, and your local family file and inbox credentials stay on disk.

## Bring your family from Android

1. On the phone, open **About → Export backup** and copy that JSON file to the computer.
2. In either Linux interface, open **Backups → Import family backup**. Choose the file and confirm. Open **Family** to find your people and portraits.
3. To move back, use **Export family backup** on Linux, then **About → Restore backup** on Android. An import replaces the destination family. Export first to keep both prior versions.

The standalone executable also accepts `--import /path/to/family.json` and `--export /path/to/backup.json`. Both Linux interfaces use `$XDG_DATA_HOME/ancestral`, normally `~/.local/share/ancestral`. Set `ANCESTRAL_HOME` to change the data directory. Concurrent family edits are checked before saving. Moving a backup is manual. Only messages sync through the relay.

## Use the same inbox on the phone and computer

On Android open **Messages → Show recovery key**. On Linux open **Messages → Restore an existing inbox** and enter the same phone number and key. You can also claim a new inbox from either device. Messages addressed to an unclaimed number wait for the recipient to set up their inbox. The first release uses a first-claim prototype with no phone verification. Someone with the recovery key can read and send from that inbox. Keep it private. The local key lives in `inbox.json` and is excluded from family and snippet exports. Carrier SMS uses the Android app.

## Workshop

Import or export an Android snippet collection from **Workshop**. The C workshop supports notes, numeric fields, checkboxes, steppers, sliders, lists, values, meters, formulas, homestead metrics, filtered records, pixel art, variable-setting buttons and reviewed family mutations. Open an imported tool from the Workshop menu. Android-specific controls, custom JavaScript plugins and feature pages stay in the bundle for use on the phone.

Use **Review changes from a JSON file** to preview family, note, portrait, idea or task edits offline. The format is the same array of operations accepted by the Android family agent. For example:

```json
[{"op":"addPerson","name":"Rowan"},{"op":"addNote","person":"Rowan","kind":"Interest","body":"Growing peppers"}]
```

Use **Install a tool from JSON** to add a declarative tool, or **Design a tool with Codex** to generate one from a description. Each tool is shown for review before installation.

With a signed-in Codex CLI on your PATH, **Ask Codex for family changes** sends your typed request and presents the resulting operations for review. The family file and inbox key are not included in the prompt. Undo restores the previous family while the saved state still matches the reviewed change.

## Build

Install Python 3, a C compiler, make, pkg-config, the libcurl development headers, GLib 2 runtime and CA certificates. From the repository root:

```sh
make -C desktop
./desktop/ancestral
```

After editing the mobile appearance presets or pixel art, regenerate the desktop portrait layers and style menus with `node desktop/assets/generate-portraits.cjs` before building.

For Electron, use Node.js 24 with npm and the usual native Node build tools:

```sh
cd desktop/electron
npm ci
npm start
npm run package
```

Electron starts the native executable in a pseudoterminal. Closing the window closes its child. The standalone executable requires neither Node.js nor a display server. The bundled cJSON source and its license are in `vendor/`.
