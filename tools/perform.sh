#!/bin/sh
# Run the piece for playing (npm run perform): keeps the Mac's display awake,
# opens the display page, and lists what still has to be done by hand.

cat <<'END'

Before playing
  Mac:   Do Not Disturb on
         Click the display page once for sound and full screen
         (Esc leaves full screen; reload and click to get it back)
  iPad:  Auto-Lock: Never
         Do Not Disturb on
         Open the iPad address below
         Triple-click the top button to start Guided Access
  After: Ctrl+C here, and set Auto-Lock back

END

# --clearScreen false keeps the list above on screen. --strictPort stops with an
# error if another server is running, so the iPad's saved address stays right.
exec caffeinate -d vite --clearScreen false --strictPort --open '/?display' "$@"
