{ lib, stdenv, stdenvNoCC, python3, nodejs, pkg-config, curl, glib
, electron, cage, xdg-utils, makeDesktopItem, copyDesktopItems, runtimeShell
}:
let
  version = (builtins.fromJSON (builtins.readFile ../../app/src/main/assets/ancestral-checkpoint.json)).version;
  # Keep npm installations and generated files out of local builds.
  source = files: lib.fileset.toSource {
    root = ../..;
    fileset = lib.fileset.unions files;
  };
  cFiles = lib.filter (n: lib.hasSuffix ".c" n || lib.hasSuffix ".h" n)
    (builtins.attrNames (builtins.readDir ../.));
  meta = {
    homepage = "https://github.com/new-human-shell/ancestral";
    platforms = lib.platforms.linux;
    mainProgram = "ancestral";
  };
  tty = stdenv.mkDerivation {
    pname = "ancestral-tty";
    inherit version;
    src = source ((map (name: ../. + "/${name}") cFiles) ++ [
      ../assets ../vendor ../Makefile ../../tools/build-dialogue.py ../../tools/paint-pets.py
      ../../app/src/main/assets/ancestral-checkpoint.json
      ../../app/src/main/assets/avatar.js ../../app/src/main/assets/farm-age.js
      ../../app/src/main/assets/farm-lines.js ../../app/src/main/assets/farm-voice-spec.js
      ../../app/src/main/assets/farm-yard.js ../../app/src/main/assets/farm-day-worth-text.js
      ../../app/src/main/assets/farm-on-time-text.js
    ]);
    nativeBuildInputs = [ python3 nodejs pkg-config ];
    buildInputs = [ curl glib ];
    # The console also builds on hosts with only the versioned GLib soname.
    NIX_LDFLAGS = "-rpath ${lib.getLib glib}/lib";
    enableParallelBuilding = true;
    makeFlags = [ "-C" "desktop" ];
    doCheck = true;
    checkPhase = ''
      desktop/ancestral --version | grep -F '${version}'
    '';
    installPhase = ''
      install -Dm755 desktop/ancestral "$out/bin/ancestral-tty"
      ln -s ancestral-tty "$out/bin/ancestral"
    '';
    meta = meta // { description = "Ancestral homestead for a raw console"; priority = 10; };
  };
in stdenvNoCC.mkDerivation {
  pname = "ancestral";
  inherit version;
  src = source [
    ../../app/src/main/assets ../../app/src/main/res/mipmap-xxxhdpi/ic_launcher.png
    ../../ios/Build.xcconfig ../../ios/scripts/combine.py ../../ios-web
    ../electron/main.cjs ../electron/routes.cjs ../electron/icon.png ../electron/package.json
    ./launcher.sh
  ];
  nativeBuildInputs = [ python3 copyDesktopItems ];
  buildPhase = ''
    python3 ios-web/build.py game
  '';
  installPhase = ''
    runHook preInstall
    mkdir -p "$out/share/ancestral" "$out/bin"
    cp desktop/electron/{main.cjs,routes.cjs,package.json,icon.png} "$out/share/ancestral/"
    mv game "$out/share/ancestral/"
    install -Dm644 desktop/electron/icon.png "$out/share/icons/hicolor/512x512/apps/ancestral.png"
    substitute desktop/linux/launcher.sh "$out/bin/ancestral" \
      --replace-fail @shell@ '${runtimeShell}' --replace-fail @out@ "$out" \
      --replace-fail @version@ '${version}' --replace-fail @tty@ '${tty}' \
      --replace-fail @cage@ '${cage}' --replace-fail @electron@ '${electron}' \
      --replace-fail @xdg@ '${xdg-utils}'
    printf '#!%s\nexec %s/bin/ancestral-tty "$@"\n' '${runtimeShell}' '${tty}' > "$out/bin/ancestral-tty"
    chmod +x "$out/bin/ancestral" "$out/bin/ancestral-tty"
    runHook postInstall
  '';
  desktopItems = [
    (makeDesktopItem {
      name = "ancestral";
      desktopName = "Ancestral";
      comment = "Walk home and meet your family";
      exec = "ancestral";
      icon = "ancestral";
      categories = [ "Game" "RolePlaying" ];
      terminal = false;
      startupWMClass = "ancestral-linux";
    })
  ];
  passthru = { inherit tty; };
  meta = meta // { description = "Ancestral shared world and native console homestead"; };
}
