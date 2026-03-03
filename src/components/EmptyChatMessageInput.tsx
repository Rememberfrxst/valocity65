import { ArrowRight, StopCircle } from '@/components/ui/icons';
import { useEffect, useRef, useState } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import Sources from './MessageInputActions/Sources';
import Optimization from './MessageInputActions/Optimization';
import Attach from './MessageInputActions/Attach';
import { useChat } from '@/lib/hooks/useChat';
import ModelSelector from './MessageInputActions/ChatModelSelector';

const EmptyChatMessageInput = () => {
  const { sendMessage, stopMessageGeneration, canStopGeneration, loading, streamStatus } =
    useChat();

  /* const [copilotEnabled, setCopilotEnabled] = useState(false); */
  const [message, setMessage] = useState('');

  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;

      const isInputFocused =
        activeElement?.tagName === 'INPUT' ||
        activeElement?.tagName === 'TEXTAREA' ||
        activeElement?.hasAttribute('contenteditable');

      if (e.key === '/' && !isInputFocused) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    inputRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        sendMessage(message);
        setMessage('');
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          sendMessage(message);
          setMessage('');
        }

        if (e.key === 'Escape' && loading) {
          e.preventDefault();
          stopMessageGeneration();
        }
      }}
      className="w-full"
    >
      <div className="mb-3 rounded-xl border border-light-200 dark:border-dark-200 bg-light-secondary dark:bg-dark-secondary px-3 py-2">
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-black/70 dark:text-white/70 truncate">
                {streamStatus.label}
              </p>
              <p className="text-xs text-black/60 dark:text-white/60 tabular-nums">
                {streamStatus.progress}%
              </p>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-light-200 dark:bg-dark-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 transition-all duration-300"
                style={{ width: `${streamStatus.progress}%` }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={stopMessageGeneration}
            title="Stop generating"
            disabled={!canStopGeneration}
            className="p-1.5 rounded-full bg-rose-500 text-white hover:bg-rose-600 transition duration-100 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <StopCircle size={14} />
          </button>
        </div>
      </div>

      <div className="flex flex-col bg-light-secondary dark:bg-white/[0.06] dark:backdrop-blur-2xl px-3 pt-5 pb-3 rounded-3xl w-full border border-light-200 dark:border-white/10 shadow-sm shadow-light-200/10 dark:shadow-black/20 transition-all duration-200 focus-within:border-light-300 dark:focus-within:border-white/20">
        <TextareaAutosize
          ref={inputRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          minRows={2}
          className="px-2 bg-transparent placeholder:text-[15px] placeholder:text-black/50 dark:placeholder:text-white/50 text-sm text-black dark:text-white resize-none focus:outline-none w-full max-h-24 lg:max-h-36 xl:max-h-48"
          placeholder="Ask anything..."
        />
        <div className="flex flex-row items-center justify-between mt-4">
          <Optimization />
          <div className="flex flex-row items-center space-x-2">
            <div className="flex flex-row items-center space-x-1">
              <Sources />
              <ModelSelector />
              <Attach />
            </div>
            {loading ? (
              <button
                type="button"
                onClick={stopMessageGeneration}
                className="bg-rose-500 text-white hover:bg-rose-600 active:scale-95 transition duration-100 rounded-full p-2"
                title="Stop generating"
              >
                <StopCircle size={17} />
              </button>
            ) : (
              <button
                disabled={message.trim().length === 0}
                className="bg-gradient-to-r from-sky-500 to-blue-600 text-white disabled:text-black/50 dark:disabled:text-white/50 disabled:bg-[#e0e0dc] dark:disabled:bg-[#ececec21] disabled:bg-none hover:opacity-90 active:scale-95 transition duration-100 rounded-full p-2"
              >
                <ArrowRight className="bg-background" size={17} />
              </button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
};

export default EmptyChatMessageInput;
