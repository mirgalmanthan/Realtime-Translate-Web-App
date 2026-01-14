# Backend API Documentation

## Base URL
`http://localhost:4000` (or `http://localhost:3000` if default)

## HTTP Endpoints

### 1. Health Check
Checks if the server is running.
- **URL**: `/health`
- **Method**: `GET`
- **Response**:
    ```json
    {
      "status": "ok",
      "timestamp": "2026-01-13T07:00:00.000Z"
    }
    ```

---

## WebSocket API (Socket.io)

### Connection
- **URL**: `ws://localhost:4000`
- **Transports**: `websocket`, `polling`

### Client -> Server Events

#### 1. `join-room`
Join a specific room (optional, depending on business logic, but currently implemented).
- **Payload**: `roomId` (string)
- **Example**:
    ```javascript
    socket.emit('join-room', 'room-123');
    ```

#### 2. `start-stream`
Initialize the transcription stream with AWS.
- **Payload**:
    ```json
    {
      "sourceLang": "en-US", // Optional, default: "en-US" (AWS Transcribe code)
      "targetLang": "es"     // Optional, default: "es" (AWS Translate code)
    }
    ```
- **Example**:
    ```javascript
    socket.emit('start-stream', { sourceLang: 'en-US', targetLang: 'fr' });
    ```

#### 3. `audio-chunk`
Stream raw audio data to the server.
- **Payload**: `Buffer` / `ArrayBuffer` (PCM data, ideally 44.1kHz or matches server config)
- **Frequency**: You should stream small chunks regularly (e.g., every 100ms-500ms).
- **Example**:
    ```javascript
    // Captured from MediaRecorder or AudioContext
    socket.emit('audio-chunk', audioBuffer);
    ```

#### 4. `stop-stream`
Stops the current transcription stream.
- **Payload**: None
- **Example**:
    ```javascript
    socket.emit('stop-stream');
    ```

### Server -> Client Events

#### 1. `stream-started`
Confirmation that the AWS transcription stream has been successfully initialized.
- **Payload**: None

#### 2. `transcription-result`
Real-time transcription updates.
- **Payload**:
    ```json
    {
      "text": "Hello world",
      "isPartial": true // true if the sentence is incomplete/changing, false if final
    }
    ```

#### 3. `translation-result`
Sent when a final transcription is received and successfully translated.
- **Payload**:
    ```json
    {
      "original": "Hello world.",
      "translated": "Hola mundo."
    }
    ```

#### 4. `error`
General error event.
- **Payload**:
    ```json
    {
      "message": "Failed to start streaming"
    }
    ```
