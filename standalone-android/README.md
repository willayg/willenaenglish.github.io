# Phonics Genius standalone experiment

This is a build-only adapter. The original web game in students/phonics-genius remains the canonical source; no edits are deployed to the academy. The output uses a separate Android package ID (com.willena.phonicsgenius.preview), a local player store, local best stars and ordered realm gates. School RPCs are unavailable; no academy token, points, jelly or external leaderboard is used. The bundled assets and a restrictive CSP allow offline use. Not ready for public release until on-device tests, content/asset rights checks, child privacy review and store signing are complete.

Build: from this directory run npm ci; python download-media.py .. media-cache; python prepare.py .. www media-cache; npx cap add android; python configure-native.py; cd android && ./gradlew assembleDebug. Repeat with npx cap sync android after rebuilding www. Keep generated assets and Android build outputs out of git. 
