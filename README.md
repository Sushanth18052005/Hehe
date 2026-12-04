<div align="center">
  <img src="assets/soundbar/icon.png" width="132" alt="SoundBar">
  <h1>SoundBar</h1>
  <p><strong>A real-time copilot for meetings, interviews and calls.</strong><br>
  It listens along, answers the question in front of you, takes notes, and can stay hidden from screen sharing.</p>
  <p>
    <a href="BUILD.md">Build</a> ·
    <a href="PREMIUM_NOTICE.md">Premium</a> ·
    <a href="LICENSE">License</a>
  </p>
</div>

---

## What it is

SoundBar runs as a small always-on assistant beside whatever you're doing. It
captures the meeting audio (and optionally the screen), transcribes it, and
produces the thing you actually need in the moment: a spoken-style answer, a
note, a summary, or a next-step suggestion.

Everything runs on your machine. Your API keys are stored encrypted on your
computer, and no account is required to start.

## Features

- **Real-time answers** — speakable, interview-shaped answers to the question
  just asked, not a chat transcript.
- **Live transcript** — speech-to-text with speaker separation, so it knows who
  said what.
- **Notes that keep up** — structured meeting notes written as the meeting runs,
  with templates for interviews, 1:1s, stand-ups, discovery, boards and more.
- **Modes** — a profile per situation (Sales, Recruiting, Technical Interview,
  Lecture, Seminar, Call Center…) with its own instructions, reference files and
  note sections. Build your own.
- **Role Insight** — compares your résumé against a job description and shows
  fit, gaps and what to be ready for.
- **Project Intel** — reads your public GitHub repositories and writes a brief of
  each, so answers about your own code name real functions. Built locally with
  your own model; no extra account.
- **Auto Answer** — answers hands-free when a question is aimed at you, and
  stays quiet otherwise.
- **Visual answers** — diagrams and charts drawn for the answer, for design and
  system-design rounds.
- **Screenshots** — capture the screen or a region and ask about it.
- **Phone mirror** — show or control the app from your phone on the same
  network.
- **Stealth** — hide from screen sharing and screen capture, with a disguise
  picker for the window and tray.
- **Bring your own model** — OpenAI, Anthropic, Gemini, Groq, local models via
  Ollama, and more; bring your own speech provider (OpenAI, Groq, Deepgram,
  Azure, ElevenLabs, IBM Watson, or on-device Whisper).

All premium features are enabled in this build (see [PREMIUM_NOTICE.md](PREMIUM_NOTICE.md)).

## Install

### Prebuilt

Run the installer for your platform from the Releases page, or the
`SoundBar-Setup-*.exe` produced by the build script below. It installs
per-user, adds Desktop and Start Menu shortcuts, and leaves any other copy of
the app alone.

> The build is unsigned, so Windows SmartScreen may warn on first launch.
> Choose **More info → Run anyway**.

### From source

```bash
git clone <this-repo>
cd <this-repo>
npm install
```

Then build, package, install and launch with one command:

```powershell
# Windows
powershell -ExecutionPolicy Bypass -File scripts/build-installer.ps1
```

```bash
# Git Bash / macOS / Linux
bash scripts/build-installer.sh
```

Pass `--no-install` / `-NoInstall` to only produce the installer.
Full details, including the Rust toolchain the first run needs, are in
[BUILD.md](BUILD.md).

## First run

1. Open **Settings → AI Providers** and add an API key for the model you want,
   or connect a local model.
2. Pick a **speech-to-text** provider (or use the on-device model).
3. Choose your microphone and system-audio devices.
4. Press **Start** and join your meeting as usual.

Nothing is sent anywhere until you add a key, and the app works with local
models if you prefer to keep everything offline.

## Re-brand it as your own app

The name, app id, executable and icon live in `brand.config.json`. Change the
file, or run:

```bash
node scripts/customize-brand.mjs --name "Your App" --logo ./your-logo.png
```

`--logo` regenerates the full icon set (installer, taskbar, window, tray and the
in-app mark) from your image. Then rebuild with the install script.

## Privacy

- Keys are stored encrypted on your machine (OS keychain / DPAPI), never in this
  repository and never in the installer.
- No account, telemetry to us, or cloud sync is required.
- You choose which provider sees your audio and text.

## Data locations

| | Path |
|---|---|
| Profile (settings, credentials, screenshots) | `%APPDATA%\SoundBar` (Windows) · `~/Library/Application Support/SoundBar` (macOS) |
| Logs | `Documents/` (the `*_debug.log` file) |
| Installed app (Windows) | `%LOCALAPPDATA%\Programs\SoundBar` |
| Local models | `%APPDATA%\SoundBar\models` |

## Contributing

Issues and pull requests are welcome. Before opening a PR:

- run the typechecks: `npm run typecheck:ts7 && npm run typecheck:ts7:electron`
- never commit secrets: `node scripts/check-no-secrets.mjs`

## License

Personal, educational, research and non-commercial use only. See
[LICENSE](LICENSE).

This project is based on Natively, originally developed by Natively AI Private
Limited. It is not affiliated with, endorsed by, or sponsored by them.

