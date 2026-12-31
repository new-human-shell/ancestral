#!@shell@
case "$1" in
  --version) echo 'Ancestral @version@'; exit ;;
  --tty) shift; exec @tty@/bin/ancestral-tty "$@" ;;
  --console)
    shift
    exec @cage@/bin/cage -s -- @out@/bin/ancestral --fullscreen "$@"
    ;;
  --help)
    echo 'ancestral [--windowed | --fullscreen | --console | --tty | --world | --version]'
    exit ;;
esac
if [[ -z "$DISPLAY$WAYLAND_DISPLAY" ]]; then
  exec @tty@/bin/ancestral-tty "$@"
fi
export PATH="@xdg@/bin:$PATH"
exec @electron@/bin/electron @out@/share/ancestral "$@"
