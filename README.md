# DevRecall

Practice programming tips with spaced repetition. Try answering each question from memory, reveal the explanation and code, then choose when to see it again.

![DevRecall dashboard](preview.png)

## Run locally

Use Node.js 24.13 or newer with npm. From the repository root run

```sh
npm ci
npm start
```

Open [DevRecall](http://127.0.0.1:8247/). The server binds to loopback. Use that exact origin so sign-in works and existing guest cards remain available. If upgrading from the static version, close old DevRecall tabs after the first refresh and reopen the app to activate the updated service worker.

## Learn in English or Persian

Choose فارسی or EN in the toolbar. Persian switches the layout to right-to-left and localizes the starter explanations, dates and numbers. Your own text stays as written. Code blocks use left-to-right formatting and a copy button in both languages.

Use the sun or moon to switch themes. The first visit follows the device preference. The Material 3 interface uses Roboto and Vazirmatn. Code highlighting uses a palette adapted from Catppuccin Latte and Mocha. Use a language such as Python or SQL as the topic for explicit highlighting. Other topics use automatic detection among bundled languages.

## Cards and reviews

1. Start a review with the eight editable examples or add a card with a topic, question, answer and optional code.
2. Recall an answer before revealing it. Forgot schedules a retry in ten minutes. Hard, Good and Easy start at one, two or four days. Subsequent intervals grow by 1.2×, 2.5× or 4× with rounding and a one-year cap.
3. Search, filter, edit and delete cards in Library.

## Save a passage while reading

Copy the passage, switch to DevRecall and paste outside a text field. Press Ctrl+Enter (⌘+Enter on Mac) to save. On mobile, choose **Save note**, paste and tap **Save**. The first nonblank line becomes the title. A topic is optional.

Open **Notes** to search the full text or edit the original. Formatted chat pastes preserve headings, inline code and code blocks when the clipboard includes HTML. Plain text and older notes use automatic detection for common snippets and diagrams. Use **Preview** to check the result, or select lines and choose **Code block** to mark code explicitly. Use a text fence for diagrams. Notes are included in backups and follow the same guest or account storage rules as cards. They stay out of daily reviews. When ready, choose **Make a card** to keep the passage in view while writing a separate flashcard.

## Explain & Learn

Choose **Explain & Learn** on Today or Library. Paste a Python snippet (up to 5,000 characters) or select **Try deep_get()**, then **Explain**. Read the walkthrough and worked example, open an exercise to reveal its solution, and choose **Review drafts**. Edit or deselect cards and exercises before saving. Exercises join the ordinary review queue with answers hidden.

The offline mode uses Lezer to parse Python without executing it. It recognizes common statements, several standard functions and nested lookups using reduce and getitem. It assumes standard meanings for recognized names. Unknown calls, aliases and complex control flow can receive generic or incomplete explanations. Review suggested answers before saving.

For other languages or more contextual explanations, configure Ollama as described below, sign in and enable **Use Ollama** in the code dialog. Only opt in for code you can share with that server. Model output can contain mistakes. The app does not execute submitted code or generated exercises.

## Make cards from notes

Choose **Generate cards** on Today or Library. Try the built-in example or paste 1–12 pairs with Q: and A: labels. User: and Assistant: work too, as do پرسش: and پاسخ:. Use a separate line for each label. Wrap code in triple backticks to keep indentation and syntax highlighting.

~~~text
Q: What does match.end() return?
A: The index immediately after the regex match.
```python
remaining = text[match.end():]
```
~~~

Preview the drafts, edit the fields and uncheck any unwanted cards. Saving adds selected cards without replacing your existing deck. This parser runs offline and preserves the source language.

### Optional AI generation

For free-form notes, run Ollama on the same host as DevRecall with a locally installed model supporting [structured output](https://docs.ollama.com/capabilities/structured-outputs). Set OLLAMA_MODEL to its installed name when starting DevRecall, for example `OLLAMA_MODEL=qwen3:4b npm start`. Sign in and select **Use Ollama for free-form notes**. Leave the variable unset to disable this feature.

AI mode sends up to 12,000 characters to the DevRecall server and its loopback Ollama endpoint. Remove private data first. The server requests up to six drafts in the interface language. Review accuracy before saving. The app does not store raw conversations. All registered users can access the configured model, with a limit of five requests per minute per source IP.

## Guest and account data

Guest cards stay in browser storage on this origin. After loading online, guests can review offline. Clearing browser data removes local cards. Export a JSON backup first.

Create an account to store a separate deck on the server. Account reviews and changes require a connection. If the server is unavailable on reload, the app opens in guest mode. To move a guest deck, export as guest, sign in, then import. Import replaces the active deck after confirmation. The server limits JSON requests to 2 MB. Reload before editing if another tab or device saved newer changes.

## Hosting

Serve the application through the Node server. Static hosting alone cannot provide accounts. For a public installation, put a TLS reverse proxy in front of the loopback server and set ORIGIN to the external HTTPS origin without a trailing slash. PORT defaults to 8247. For example

```sh
ORIGIN=https://learn.example.org PORT=8247 npm start
```

Keep data/ private and persistent. Back up the SQLite database using SQLite backup tools. Registration is open. The sign-in and registration limit is 20 combined requests per 10 minutes per source IP. Behind a proxy the default limit is shared by clients of that proxy. Configure deployment-specific limits before opening registration to a large audience.

The server stores scrypt password hashes and hashed session tokens. Sessions expire after seven days. Cookies use HttpOnly and SameSite Strict, with Secure for HTTPS. Password recovery and email verification are not implemented. Decks are readable by the database operator. Keep secrets out of cards.

## Contributing

Run `npm test` for scheduling, backup and authentication tests. Run `npm run build` after frontend edits and close old tabs to pick up a new cached build. Check both languages and themes on wide and narrow displays. Third-party notices for bundled fonts, icons and highlighting are in dist/NOTICE.txt after building.

## License

[GNU General Public License version 3 only](LICENSE) (GPL-3.0-only).
