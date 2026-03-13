import React, { useState, useEffect, useRef } from 'react';

export default function Messenger() {
    const [messages, setMessages] = useState<any[]>([]);
    const [text, setText] = useState('');
    const [author, setAuthor] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const fetchMessages = async () => {
        try {
            const res = await fetch('/api/messages');
            const data = await res.json();
            if (Array.isArray(data)) {
                setMessages(data);
            }
        } catch (e) {
            console.error('Failed to fetch messages', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
        const interval = setInterval(fetchMessages, 3000); // Poll every 3 seconds
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;

        const currentText = text;
        const currentAuthor = author.trim() || 'Anonymous';
        setText('');
        
        try {
            const res = await fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: currentText, author: currentAuthor })
            });
            if (res.ok) {
                const savedMessage = await res.json();
                setMessages(prev => {
                    if (prev.some(m => m.id === savedMessage.id)) return prev;
                    return [...prev, savedMessage];
                });
            }
        } catch (e) {
            console.error('Failed to send message', e);
        }
    };

    return (
        <div className="flex flex-col h-[600px] max-w-2xl mx-auto border border-gray-700 rounded-xl overflow-hidden bg-gray-900 shadow-2xl mt-10">
            <div className="bg-purple-700 p-4 text-white text-center font-bold text-xl tracking-wider">
                SCAMM
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto bg-gray-800 flex flex-col gap-4">
                {loading ? (
                    <div className="text-center text-gray-400 my-auto">Loading...</div>
                ) : messages.length === 0 ? (
                    <div className="text-center text-gray-400 my-auto">No messages yet. Say hi!</div>
                ) : (
                    messages.map((msg, idx) => {
                        const isMe = msg.author === author || (!author && msg.author === 'Anonymous');
                        return (
                            <div key={msg.id || idx} className={`flex flex-col max-w-[80%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}>
                                <span className="text-xs text-gray-400 mb-1 px-1">{msg.author}</span>
                                <div className={`px-4 py-2 rounded-2xl ${isMe ? 'bg-purple-600 text-white rounded-tr-none' : 'bg-gray-700 text-gray-100 rounded-tl-none'}`}>
                                    {msg.text}
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={sendMessage} className="p-3 bg-gray-900 border-t border-gray-700 flex gap-2 flex-col sm:flex-row">
                <input
                    type="text"
                    placeholder="Your name..."
                    value={author}
                    onChange={e => setAuthor(e.target.value)}
                    className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-sm text-white focus:outline-none focus:border-purple-500 w-full sm:w-1/4 placeholder-gray-500"
                />
                <div className="flex flex-1 gap-2">
                    <input
                        type="text"
                        placeholder="Type a message..."
                        value={text}
                        onChange={e => setText(e.target.value)}
                        className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-sm text-white focus:outline-none focus:border-purple-500 placeholder-gray-500"
                    />
                    <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-md font-medium transition-colors">
                        Send
                    </button>
                </div>
            </form>
        </div>
    );
}
