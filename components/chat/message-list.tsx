'use client';

import { Message } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useEffect, useRef } from 'react';
import { User, Bot } from 'lucide-react';

interface MessageListProps {
    messages: Message[];
    isLoading?: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    return (
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="flex flex-col gap-4 max-w-3xl mx-auto">
                {messages.length === 0 && !isLoading && (
                    <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                        <Bot className="w-12 h-12 mb-4 opacity-50" />
                        <p className="text-lg font-medium">Start a conversation</p>
                        <p className="text-sm">Type a message below to begin</p>
                    </div>
                )}

                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={cn(
                            'flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300',
                            message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                        )}
                    >
                        <Avatar className={cn(
                            'w-8 h-8 shrink-0',
                            message.role === 'user'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted text-muted-foreground'
                        )}>
                            <AvatarFallback className={cn(
                                message.role === 'user'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted text-muted-foreground'
                            )}>
                                {message.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                            </AvatarFallback>
                        </Avatar>

                        <div
                            className={cn(
                                'rounded-2xl px-4 py-2.5 max-w-[80%] shadow-sm',
                                message.role === 'user'
                                    ? 'bg-primary text-primary-foreground rounded-br-md'
                                    : 'bg-muted text-foreground rounded-bl-md'
                            )}
                        >
                            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                                {message.content}
                            </p>
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <Avatar className="w-8 h-8 shrink-0 bg-muted text-muted-foreground">
                            <AvatarFallback className="bg-muted text-muted-foreground">
                                <Bot className="w-4 h-4" />
                            </AvatarFallback>
                        </Avatar>
                        <div className="rounded-2xl rounded-bl-md px-4 py-3 bg-muted shadow-sm">
                            <div className="flex gap-1.5">
                                <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" />
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>
        </ScrollArea>
    );
}
