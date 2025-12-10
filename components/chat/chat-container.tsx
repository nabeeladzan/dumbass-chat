'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Message } from '@/lib/types';
import { MessageList } from './message-list';
import { MessageInput } from './message-input';

interface WorkerProgress {
    status: 'initiate' | 'download' | 'progress' | 'ready' | 'done';
    file?: string;
    progress?: number;
}

interface WorkerComplete {
    status: 'complete';
    output: string;
}

interface WorkerError {
    status: 'error';
    error: string;
}

type WorkerMessage = WorkerProgress | WorkerComplete | WorkerError;

export function ChatContainer() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [modelStatus, setModelStatus] = useState<string | null>(null);
    const workerRef = useRef<Worker | null>(null);
    const pendingMessageIdRef = useRef<string | null>(null);

    // Initialize worker
    useEffect(() => {
        if (!workerRef.current) {
            workerRef.current = new Worker(new URL('../../app/worker.ts', import.meta.url), {
                type: 'module',
            });
        }

        const onMessageReceived = (e: MessageEvent<WorkerMessage>) => {
            const data = e.data;

            switch (data.status) {
                case 'initiate':
                    setModelStatus('Loading model...');
                    break;
                case 'download':
                    setModelStatus(`Downloading: ${data.file}`);
                    break;
                case 'progress':
                    if (data.progress !== undefined) {
                        setModelStatus(`Loading: ${Math.round(data.progress)}%`);
                    }
                    break;
                case 'ready':
                case 'done':
                    setModelStatus(null);
                    break;
                case 'complete':
                    // Add the assistant message
                    if (pendingMessageIdRef.current) {
                        const assistantMessage: Message = {
                            id: pendingMessageIdRef.current,
                            role: 'assistant',
                            content: data.output,
                            timestamp: new Date(),
                        };
                        setMessages(prev => [...prev, assistantMessage]);
                        pendingMessageIdRef.current = null;
                    }
                    setIsLoading(false);
                    break;
                case 'error':
                    setMessages(prev => [...prev, {
                        id: crypto.randomUUID(),
                        role: 'assistant',
                        content: `Error: ${data.error}`,
                        timestamp: new Date(),
                    }]);
                    setIsLoading(false);
                    setModelStatus(null);
                    break;
            }
        };

        workerRef.current.addEventListener('message', onMessageReceived);

        return () => {
            workerRef.current?.removeEventListener('message', onMessageReceived);
        };
    }, []);

    const handleSend = useCallback((content: string) => {
        // Add user message
        const userMessage: Message = {
            id: crypto.randomUUID(),
            role: 'user',
            content,
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        // Generate a pending message ID for the response
        pendingMessageIdRef.current = crypto.randomUUID();

        // Send to worker
        if (workerRef.current) {
            workerRef.current.postMessage({
                messages: [...messages, userMessage].map(m => ({
                    role: m.role,
                    content: m.content,
                })),
            });
        }
    }, [messages]);

    return (
        <div className="flex flex-col h-full">
            {modelStatus && (
                <div className="px-4 py-2 text-xs text-center text-muted-foreground bg-muted/50 border-b">
                    {modelStatus}
                </div>
            )}
            <MessageList messages={messages} isLoading={isLoading} />
            <MessageInput onSend={handleSend} disabled={isLoading} />
        </div>
    );
}
