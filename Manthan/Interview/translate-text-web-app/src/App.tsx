import { useState, useEffect } from 'react';
import { Mic, MicOff, Settings, Sparkles } from 'lucide-react';
import { useSocket } from './hooks/useSocket';
import { useAudioRecorder } from './hooks/useAudioRecorder';
import { LanguageSelector } from './components/LanguageSelector';
import { AudioVisualizer } from './components/AudioVisualizer';
import { TranscriptionBox } from './components/TranscriptionBox';
import { TranslationBox } from './components/TranslationBox';

const LANGUAGES = [
  { code: 'en-US', name: 'English (US)', targetCode: 'en' },
  { code: 'es-ES', name: 'Spanish', targetCode: 'es' },
  { code: 'fr-FR', name: 'French', targetCode: 'fr' },
  { code: 'hi-IN', name: 'Hindi', targetCode: 'hi' },
  { code: 'de-DE', name: 'German', targetCode: 'de' },
];

function App() {
  const { socket, isConnected } = useSocket();
  const { isRecording, startRecording, stopRecording } = useAudioRecorder(socket);

  const [sourceLang, setSourceLang] = useState('en-US');
  const [targetLang, setTargetLang] = useState('es');

  const [transcribedText, setTranscribedText] = useState('');
  const [isPartial, setIsPartial] = useState(false);
  const [translatedText, setTranslatedText] = useState('');

  useEffect(() => {
    if (!socket) return;
    socket.on('transcription-result', (data) => {
      setTranscribedText(data.text);
      setIsPartial(data.isPartial);
    });
    socket.on('translation-result', (data) => {
      setTranslatedText(data.translated);
    });
    return () => {
      socket.off('transcription-result');
      socket.off('translation-result');
    };
  }, [socket]);

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      if (socket) {
        const target = LANGUAGES.find(l => l.targetCode === targetLang)?.targetCode || targetLang;
        console.log("App: Emitting start-stream", { sourceLang, targetLang: target });
        socket.emit('start-stream', { sourceLang, targetLang: target });
      } else {
        console.error("App: Socket is null, cannot start stream");
      }
      startRecording();
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo-group">
          <div className="logo-icon">
            <Sparkles size={18} color="white" />
          </div>
          <h1>VocalTranslate</h1>
        </div>
        <div className="header-controls">
          <span className={`status-badge ${isConnected ? 'connected' : 'disconnected'}`}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
          <button className="icon-btn"><Settings size={20} /></button>
        </div>
      </header>

      <main className="main-grid">
        <div className="panel-column">
          <LanguageSelector
            label="Speaking In"
            selected={sourceLang}
            onSelect={setSourceLang}
            options={LANGUAGES}
          />
          <TranscriptionBox text={transcribedText} isPartial={isPartial} />
        </div>

        <div className="panel-column">
          <LanguageSelector
            label="Translate To"
            selected={targetLang}
            onSelect={setTargetLang}
            options={LANGUAGES.map(l => ({ code: l.targetCode, name: l.name.split('(')[0] }))}
          />
          <TranslationBox text={translatedText} />
        </div>
      </main>

      <div className="controls-dock">
        <div className="controls-panel glass-panel">
          <div className="visualizer-container">
            <AudioVisualizer isRecording={isRecording} />
          </div>

          <button
            onClick={handleToggleRecording}
            className={`record-btn ${isRecording ? 'recording' : ''}`}
          >
            {isRecording ? <MicOff size={28} color="white" /> : <Mic size={28} color="white" />}
          </button>

          <div className="record-label">
            {isRecording ? "Listening..." : "Tap to Speak"}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
