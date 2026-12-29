import { FormEvent, useEffect, useRef, useState } from 'react';
import { RefreshCw, Send, ShieldAlert, Sparkles, User } from 'lucide-react';
import { Chakra } from '../../data/chakras';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface SadhanaChatProps {
  activeChakra: Chakra;
}

interface ChatResponse {
  content?: string;
  error?: string;
}

const API_URL = import.meta.env.REACT_APP_GURU_API_URL?.trim();

function isChatResponse(value: unknown): value is ChatResponse {
  return typeof value === 'object' && value !== null;
}

export default function SadhanaChat({ activeChakra }: SadhanaChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Welcome, noble seeker. I am pleased to join you on your search for self-mastery. 'Each soul is potentially divine.' Let us converse on Raja Yoga, the purification of the Nadis, or how the Prana rises from your Muladhara to the Sahasrara. What spiritual questions occupy your mind today?",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const suggestedPrompts = [
    `How does Prana move in the ${activeChakra.name} center?`,
    'What are the dangers of hasty Kundalini awakening?',
    'How does moral purity (Brahmacharya) feed the brain?',
    'What is the difference between Prana and mind?',
  ];

  const handleSendMessage = async (textToSend: string) => {
    const trimmedMessage = textToSend.trim();
    if (!trimmedMessage || isLoading) return;

    if (!API_URL) {
      setErrorMsg('Ask Guru is not connected yet. Configure REACT_APP_GURU_API_URL with the deployed chat API endpoint.');
      return;
    }

    setErrorMsg(null);
    const updatedMessages = [...messages, { role: 'user' as const, content: trimmedMessage }];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages: updatedMessages }),
      });

      const payload: unknown = await response.json();
      if (!isChatResponse(payload)) {
        throw new Error('The chat API returned an invalid response.');
      }

      if (!response.ok) {
        throw new Error(payload.error || 'Failed to communicate with the spiritual guide.');
      }

      const assistantContent = payload.content;
      if (typeof assistantContent !== 'string' || !assistantContent.trim()) {
        throw new Error('The chat API did not return a response.');
      }

      setMessages((currentMessages) => [
        ...currentMessages,
        { role: 'assistant', content: assistantContent },
      ]);
    } catch (error: unknown) {
      console.error('Ask Guru error:', error);
      setErrorMsg(error instanceof Error ? error.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: `Seeker, we start anew. The currents of Prana are subtle but ever-present. Ask, and let us explore the awakening of the ${activeChakra.name} chakra or the science of Raja Yoga.`,
      },
    ]);
    setErrorMsg(null);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const submitMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSendMessage(input);
  };

  return (
    <div id="chat-container" className="flex h-[520px] flex-col overflow-hidden rounded-2xl border border-stone-800 bg-stone-900/40">
      <div className="flex items-center justify-between border-b border-stone-800 bg-stone-950 p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-amber-600 to-rose-600 text-xs font-bold text-stone-100">
            SV
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold tracking-wider text-stone-200">Swami Vivekananda AI Guide</span>
            <span className={`flex items-center gap-1 text-[9px] font-mono ${API_URL ? 'text-emerald-400' : 'text-amber-400'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${API_URL ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              {API_URL ? 'Chat API configured' : 'Chat API not configured'}
            </span>
          </div>
        </div>
        <button
          id="clear-chat-button"
          type="button"
          onClick={clearChat}
          className="rounded border border-stone-800 bg-stone-900/60 p-1.5 text-stone-400 hover:bg-stone-800 hover:text-stone-200"
          title="Restart Dialogue"
          aria-label="Restart dialogue"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((message, index) => (
          <div key={`${message.role}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[85%] items-start gap-2.5 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] ${
                  message.role === 'user'
                    ? 'bg-stone-800 text-stone-300'
                    : 'border border-amber-800 bg-amber-950/80 text-amber-400'
                }`}
              >
                {message.role === 'user' ? <User className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
              </div>
              <div
                className={`rounded-2xl border p-3 text-xs leading-relaxed ${
                  message.role === 'user'
                    ? 'rounded-tr-none border-stone-700 bg-stone-800 text-stone-100'
                    : 'rounded-tl-none border-stone-800 bg-stone-950/60 text-stone-200'
                }`}
              >
                {message.content}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="flex max-w-[85%] items-start gap-2.5">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-amber-800 bg-amber-950/80 text-amber-400">
                <Sparkles className="h-3 w-3 animate-spin" />
              </div>
              <div className="rounded-2xl rounded-tl-none border border-stone-800 bg-stone-950/30 p-3 text-xs font-mono text-stone-500">
                Swami Vivekananda is reflecting...
              </div>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-start gap-3 rounded-xl border border-red-900/60 bg-red-950/20 p-4">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
            <div className="space-y-1 text-left">
              <span className="text-xs font-bold text-red-300">Connection Interrupted</span>
              <p className="text-[11px] leading-relaxed text-stone-300">{errorMsg}</p>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="space-y-3 border-t border-stone-800 bg-stone-950 p-4">
        <div className="no-scrollbar flex select-none gap-1.5 overflow-x-auto pb-1">
          {suggestedPrompts.map((prompt, index) => (
            <button
              key={prompt}
              id={`suggested-prompt-${index}`}
              type="button"
              onClick={() => void handleSendMessage(prompt)}
              disabled={isLoading}
              className="shrink-0 rounded-full border border-stone-800 bg-stone-900 px-2.5 py-1 text-[10px] text-stone-400 hover:bg-stone-800 hover:text-stone-200 disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form id="chat-input-form" onSubmit={submitMessage} className="flex items-center gap-2">
          <input
            id="chat-message-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            disabled={isLoading}
            placeholder={`Ask Vivekananda about Raja Yoga and ${activeChakra.name}...`}
            className="flex-1 rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-200 focus:border-stone-600 focus:outline-none disabled:opacity-50"
          />
          <button
            id="chat-send-button"
            type="submit"
            disabled={!input.trim() || isLoading}
            className="rounded-xl border border-stone-800 bg-stone-900 p-2 text-stone-300 hover:bg-stone-800 hover:text-white disabled:opacity-50"
            aria-label="Send message"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
