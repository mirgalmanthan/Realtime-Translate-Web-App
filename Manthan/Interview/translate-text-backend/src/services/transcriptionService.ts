import { TranscribeStreamingClient, StartStreamTranscriptionCommand, LanguageCode, MediaEncoding } from "@aws-sdk/client-transcribe-streaming";
import { Readable } from 'stream';
import dotenv from 'dotenv';

dotenv.config();

console.log("AWS Configurations:");
console.log("Region:", process.env.AWS_REGION);
console.log("Access Key ID:", process.env.AWS_ACCESS_KEY_ID ? `${process.env.AWS_ACCESS_KEY_ID.substring(0, 4)}...` : "UNDEFINED");
console.log("Secret Length:", process.env.AWS_SECRET_ACCESS_KEY ? process.env.AWS_SECRET_ACCESS_KEY.length : 0);
console.log("Session Token:", process.env.AWS_SESSION_TOKEN ? "PRESENT" : "ABSENT");

const client = new TranscribeStreamingClient({
    region: process.env.AWS_REGION || "us-east-1",
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
        ...(process.env.AWS_SESSION_TOKEN ? { sessionToken: process.env.AWS_SESSION_TOKEN } : {})
    }
});

export const startTranscriptionStream = (languageCode: LanguageCode = "en-US", sampleRate: number = 44100) => {
    const audioStream = new Readable({
        read() { }
    });

    const command = new StartStreamTranscriptionCommand({
        LanguageCode: languageCode,
        MediaEncoding: MediaEncoding.PCM,
        MediaSampleRateHertz: sampleRate,
        AudioStream: (async function* () {
            for await (const chunk of audioStream) {
                yield { AudioEvent: { AudioChunk: chunk } };
            }
        })()
    });

    const responsePromise = client.send(command);

    return { audioStream, responsePromise };
};
