/**
 * Standalone test script to verify AWS Transcribe connection.
 * Usage: npx ts-node scripts/test-transcribe.ts
 * 
 * Note: You need a raw PCM audio file to test this properly, or a compatible wav.
 * For this test, we'll try to generate a silent PCM stream or read a dummy buffer just to see if connection creates without error.
 */

import { startTranscriptionStream } from '../src/services/transcriptionService';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const runTest = async () => {
    console.log("Starting backend-only transcription test...");

    try {
        // Start the stream
        const { audioStream, responsePromise } = startTranscriptionStream("en-US");
        const response = await responsePromise;
        console.log("Stream connection established!");

        // Handle response
        const processResponse = async () => {
            console.log("Waiting for events...");
            for await (const event of response.TranscriptResultStream || []) {
                console.log("Received Event:", JSON.stringify(event));
            }
            console.log("Stream ended by server.");
        };
        processResponse();

        // Simulate sending audio (Silence)
        // Send 1 second of silent PCM 44.1kHz 16-bit mono 
        // 44100 samples * 2 bytes/sample = 88200 bytes
        const chunkSize = 4096;
        const totalBytes = 88200 * 5; // 5 seconds
        let sentBytes = 0;

        const interval = setInterval(() => {
            if (sentBytes >= totalBytes) {
                console.log("Finished sending audio.");
                clearInterval(interval);
                audioStream.push(null); // Close stream
                return;
            }

            const chunk = Buffer.alloc(chunkSize, 0); // Silence
            audioStream.push(chunk);
            sentBytes += chunkSize;
            process.stdout.write('.');
        }, 50); // Send chunks every 50ms

    } catch (error) {
        console.error("Test failed:", error);

        // Detailed error for broken pipe or auth issues
        if ((error as any).message) console.error("Message:", (error as any).message);
    }
};

runTest();
