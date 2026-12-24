# Password lock

The pages in the neighbouring practice folders are encrypted. Each folder holds a password page (`index.html`), the script that opens it (`lock.js`), and the encrypted files (`v/`). The styles, the fonts, and the code that runs Python stay readable, because they hold no content.

The sources are encrypted too, in `source.bin`. To change something, restore them, edit and build as usual, and lock them again before you commit:

```
LOCK_PASSWORD=... node bcgx-lock/lock.mjs open
LOCK_PASSWORD=... node bcgx-lock/lock.mjs close
```

To change the password, run `open` with the old one, then `close --new-password` with the new one. Every device then asks again.

The password is not stored in this repository. If it is lost, `source.bin` can't be opened.

## What the lock does and does not do

- Files are encrypted with AES-256-GCM. The key comes from the password through 1,000,000 rounds of PBKDF2.
- Anyone can download the encrypted files and try passwords on them, as often as they like. The lock is only as strong as the password.
- Versions from before the lock are still in the history of this repository.
- After the first visit, the key stays in that browser. **Lock this device**, at the foot of a page, removes it.
