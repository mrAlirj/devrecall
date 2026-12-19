# DevRecall

Remember programming tips by practicing recall. Turn a debugging fix into a question, try to answer it from memory, then reveal your notes and code.

![DevRecall dashboard with eight starter cards](preview.png)

## Run locally

From the repository root, run the following command and open [DevRecall](http://127.0.0.1:8247/).

```sh
python3 -m http.server 8247 --bind 127.0.0.1
```

The app uses browser JavaScript modules with no build step. Use localhost or serve the files over HTTPS for offline support. After the first successful load, the service worker caches the app. On supported browsers, choose Install app or Add to Home Screen.

## Your first review

1. Select **Start review** to try eight examples covering Python, Git, RabbitMQ and SQL.
2. Say or type your answer from memory before choosing **Show answer**.
3. Pick a rating. **Forgot** brings the card back in ten minutes. **Hard**, **Good** and **Easy** initially schedule it for one, two or four days. Subsequent intervals grow by 1.2×, 2.5× or 4× with rounding and a 365-day cap.
4. Use **Add card** to save a tip. Ask one concrete question per card and include a minimal working example. Find, edit or delete cards in **Library**.

## Data and backups

Cards and schedules live in localStorage in the current browser and origin. There are no accounts, analytics or cloud sync. Clearing site data removes your deck. Export a JSON backup before changing devices, ports or browsers. Import replaces the current deck after confirmation. Keep credentials out of examples and backup files.

## Contributing

Run the tests with Node.js 20 or newer using `node --test deck.test.mjs`. For UI changes, check narrow and wide layouts, review a card, reload offline and confirm your progress survives. Bump the cache version in sw.js when changing cached files. For local development, bypass the service worker in browser developer tools to see edits immediately.

## License

[GNU General Public License version 3 only](LICENSE) (GPL-3.0-only).
