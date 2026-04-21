import { useState, useEffect, useRef } from 'react';
import Button from './ui/Button';
import { Send, Mic, MicOff } from 'lucide-react';

export default function AnswerBox({ onSubmit, loading = false, placeholder = 'Type your answer here...' }) {
  const [answer, setAnswer] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      
      recognition.onresult = (event) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        if (currentTranscript) {
           setAnswer((prev) => (prev ? prev + ' ' : '') + currentTranscript);
        }
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.start();
        setIsRecording(true);
      } else {
        alert('Speech recognition is not supported in this browser.');
      }
    }
  };

  const handleSubmit = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }
    if (answer.trim()) {
      onSubmit(answer.trim());
      setAnswer('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmit();
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isRecording ? 'Listening...' : placeholder}
          rows={5}
          className={`input-field resize-none pr-12 transition-all ${isRecording ? 'border-red-500/50 ring-1 ring-red-500/50' : ''}`}
        />
        <button
          onClick={toggleRecording}
          type="button"
          className={`absolute bottom-3 right-4 p-2 rounded-full transition-colors ${
            isRecording ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30 animate-pulse' : 'bg-surface-200/50 text-gray-400 hover:text-white hover:bg-surface-200'
          }`}
          title={isRecording ? "Stop Recording" : "Start Recording"}
        >
          {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
        </button>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">
          {answer.length} chars • Ctrl + Enter to submit
        </span>
        <Button
          onClick={handleSubmit}
          loading={loading}
          disabled={!answer.trim() && !isRecording}
          size="md"
        >
          <Send size={16} />
          Submit Answer
        </Button>
      </div>
    </div>
  );
}
