{
  description = "Ancestral for Linux";
  outputs = { self }:
    let
      nixpkgs = builtins.fetchTarball {
        url = "https://github.com/NixOS/nixpkgs/archive/23bf3288d87fd6d46b0f2ef6e7050b770839f5d6.tar.gz";
        sha256 = "sha256-NxW4dvb9hbBje56jymYsBWiG0ychvcbDJknuLDnO7zE=";
      };
      packagesFor = system:
        let
          pkgs = import nixpkgs { inherit system; };
          ancestral = pkgs.callPackage ./desktop/linux/package.nix { };
        in {
          inherit ancestral;
          ancestral-tty = ancestral.tty;
          default = ancestral;
        };
    in {
      packages.x86_64-linux = packagesFor "x86_64-linux";
      packages.aarch64-linux = packagesFor "aarch64-linux";
    };
}
