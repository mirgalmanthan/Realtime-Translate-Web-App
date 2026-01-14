import { useState, useRef, useEffect, useCallback } from 'react';
import { Socket } from 'socket.io-client';

export const useAudioRecorder = (socket: Socket | null) => {
    const [isRecording, setIsRecording] = useState(false);
    const audioContextRef = useRef<AudioContext | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const processorRef = useRef<ScriptProcessorNode | null>(null);
    const inputRef = useRef<MediaStreamAudioSourceNode | null>(null);

    const startRecording = useCallback(async () => {
        if (!socket) return;
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
                sampleRate: 44100, // Desired sample rate for AWS
            });
            audioContextRef.current = audioContext;

            const source = audioContext.createMediaStreamSource(stream);
            inputRef.current = source;

            // bufferSize: 256, 512, 1024, 2048, 4096, 8192, 16384
            // Smaller = lower latency but more CPU/network overhead
            const bufferSize = 4096;
            const processor = audioContext.createScriptProcessor(bufferSize, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
                if (!socket.connected) return;

                const inputData = e.inputBuffer.getChannelData(0);
                // Convert Float32Array to Int16Array (PCM)
                const pcmBuffer = convertFloat32ToInt16(inputData);
                socket.emit('audio-chunk', pcmBuffer);
            };

            source.connect(processor);
            processor.connect(audioContext.destination); // Essential to keep the processor running

            setIsRecording(true);

            setIsRecording(true);
            // socket.emit('start-stream'); // Handled by App.tsx to include language config

        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("Could not access microphone.");
        }
    }, [socket]);

    const stopRecording = useCallback(() => {
        if (processorRef.current && inputRef.current && audioContextRef.current) {
            processorRef.current.disconnect();
            inputRef.current.disconnect();
            audioContextRef.current.close();

            processorRef.current = null;
            inputRef.current = null;
            audioContextRef.current = null;
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        setIsRecording(false);
        if (socket) {
            socket.emit('stop-stream');
        }
    }, [socket]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (isRecording) {
                stopRecording();
            }
        };
    }, []);

    return { isRecording, startRecording, stopRecording };
};

// Helper: Convert Float32 (Browser Audio) -> Int16 (AWS PCM)
const convertFloat32ToInt16 = (buffer: Float32Array) => {
    let l = buffer.length;
    const buf = new Int16Array(l);
    while (l--) {
        // Clamp the value to -1 to 1, then scale to Int16 range
        buf[l] = Math.min(1, Math.max(-1, buffer[l])) * 0x7FFF;
    }
    return buf.buffer; // Return ArrayBuffer
};
