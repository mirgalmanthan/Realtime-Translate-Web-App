import { Server, Socket } from 'socket.io';
import { startTranscriptionStream } from '../services/transcriptionService';
import { translateText } from '../services/translationService';
import { Readable } from 'stream';

export const initSocket = (io: Server) => {
    io.on('connection', (socket: Socket) => {
        console.log('Client connected:', socket.id);

        let audioStream: Readable | null = null;
        let responsePromise: Promise<any> | null = null;
        // Default languages - these should be passed from client
        let sourceLang = "en-US";
        let targetLang = "es";

        socket.on('join-room', (roomId: string) => {
            socket.join(roomId);
            console.log(`Socket ${socket.id} joined room ${roomId}`);
        });

        let chunkBuffer: Buffer[] = [];

        socket.on('start-stream', async (config: { sourceLang?: string, targetLang?: string }) => {
            console.log(`Starting stream for ${socket.id} with config:`, config);
            if (config?.sourceLang) sourceLang = config.sourceLang;
            if (config?.targetLang) targetLang = config.targetLang;

            chunkBuffer = []; // Reset buffer

            try {
                const { audioStream: stream, responsePromise: respPromise } = startTranscriptionStream(sourceLang as any);
                audioStream = stream;

                // Flush buffer immediately
                if (chunkBuffer.length > 0) {
                    console.log(`Flushing ${chunkBuffer.length} buffered chunks`);
                    chunkBuffer.forEach(chunk => {
                        audioStream?.push(chunk);
                    });
                    chunkBuffer = [];
                }

                const response = await respPromise;

                responsePromise = (async () => {
                    for await (const event of response.TranscriptResultStream || []) {
                        if (event.TranscriptEvent) {
                            const results = event.TranscriptEvent.Transcript?.Results;
                            if (results && results.length > 0) {
                                const result = results[0];
                                if (!result.IsPartial) {
                                    const transcript = result.Alternatives?.[0]?.Transcript;
                                    if (transcript) {
                                        console.log(`Transcribed (${socket.id}): ${transcript}`);
                                        // Emit transcript
                                        socket.emit('transcription-result', { text: transcript, isPartial: false });

                                        // Translate
                                        try {
                                            // Mapping Transcribe code (en-US) to Translate code (en) if needed. 
                                            // AWS Translate usually expects 2-char codes for generic, but accepts specifics.
                                            // Let's simplify and strip region for Translate source if needed, or pass as is.
                                            const translated = await translateText(transcript, sourceLang.split('-')[0], targetLang);
                                            console.log(`Translated (${socket.id}): ${translated}`);
                                            socket.emit('translation-result', { original: transcript, translated: translated });
                                        } catch (err) {
                                            console.error("Translation error:", err);
                                        }
                                    }
                                } else {
                                    const transcript = results[0].Alternatives?.[0]?.Transcript;
                                    if (transcript) {
                                        socket.emit('transcription-result', { text: transcript, isPartial: true });
                                    }
                                }
                            }
                        }
                    }
                })();

                socket.emit('stream-started');
            } catch (err) {
                console.error("Failed to start transcription:", err);
                socket.emit('error', { message: "Failed to start streaming" });
            }
        });

        socket.on('audio-chunk', (data: any) => {
            const buffer = Buffer.from(data);
            if (audioStream) {
                console.log(`Received chunk: ${buffer.length} bytes`); // Debug log
                if (buffer.length > 0) {
                    audioStream.push(buffer);
                }
            } else {
                console.log("Buffering chunk (Stream initializing)...", buffer.length);
                chunkBuffer.push(buffer);
            }
        });

        socket.on('stop-stream', () => {
            if (audioStream) {
                audioStream.push(null); // End stream
                audioStream = null;
                console.log(`Stream stopped for ${socket.id}`);
            }
        });

        socket.on('disconnect', () => {
            if (audioStream) {
                audioStream.push(null);
                audioStream = null;
            }
            console.log('Client disconnected:', socket.id);
        });
    });
};
