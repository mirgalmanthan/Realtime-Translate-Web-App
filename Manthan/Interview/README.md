# VocalTranslate - Real-Time AI Speech Translation

**VocalTranslate** is a premium, real-time speech-to-speech translation application. It captures live audio from the browser, streams it to a Node.js backend, transcribes it instantly using AWS Transcribe, and translates it into multiple target languages using AWS Translate, all with a sub-second latency.

The frontend features a modern, "Glassmorphism" UI with dark mode, fluid animations, and a responsive design, built without third-party UI libraries (Vanilla CSS).

## 🚀 Features
- **Real-Time Audio Streaming**: Captures raw PCM audio (44.1kHz) from the microphone using the Web Audio API.
- **Live Transcription**: Displays spoken text character-by-character as it's being recognized (AWS Transcribe Streaming).
- **Instant Translation**: Translates completed phrases into target languages (Spanish, French, German, Hindi, etc.) using AWS Translate.
- **Premium UI**: 
    - Dark Mode with Glassmorphism aesthetic.
    - Custom Audio Visualizer (animated bars reacting to voice).
    - Smooth gradients and transitions.
- **Robust Backend**: Node.js & Socket.io server capable of handling multiple concurrent streams and managing AWS SDK connections efficiently.

## 🛠️ Tech Stack
- **Frontend**: React, Vite, TypeScript, Socket.io-client, Vanilla CSS (CSS Variables), Lucide React (Icons).
- **Backend**: Node.js, Express, Socket.io, TypeScript.
- **Cloud Services**: 
    - **AWS Transcribe Streaming** (Speech-to-Text)
    - **AWS Translate** (Text-to-Text)

## 📦 Installation
### Prerequisites
- Node.js (v16+)
- AWS Credentials with access to Transcribe and Translate services.

### Setup
1. **Clone the repository**
2. **Backend Setup**
   ```bash
   cd translate-text-backend
   npm install
   # Create .env file with:
   # AWS_REGION=us-east-1
   # AWS_ACCESS_KEY_ID=...
   # AWS_SECRET_ACCESS_KEY=...
   npm run dev
   ```
3. **Frontend Setup**
   ```bash
   cd translate-text-web-app
   npm install
   npm run dev
   ```
4. Open `http://localhost:5173` and start speaking!
