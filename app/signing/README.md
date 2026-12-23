# GameWePlay signing key

`gameweplay.p12.enc` is the key that signs every GameWePlay APK published from the live and
test branches, encrypted with AES-256. Android installs an update only when it is signed with
the same key as the installed app, so this key must never change.

- CI (`.github/workflows/android.yml`) decrypts it with the `GWP_SIGNING_PASSWORD` repository
  secret and checks the certificate of each APK (SHA-256 in `GWP_CERT_SHA256`).
- The owner keeps a copy of the password. Without it the key can't be recovered, and the next
  APK would need players to uninstall the app (losing their progress).
- Don't replace, re-encrypt or delete this file.

To open it by hand (alias `gameweplay`, the same password unlocks the keystore):

    openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 \
      -in gameweplay.p12.enc -out gameweplay.p12
