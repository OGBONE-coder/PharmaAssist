"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Send, Loader2, User, Bot } from "lucide-react";

interface Message {
    role: "user" | "assistant";
    content: string;
}

export default function ChatPage() {
    const { user } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Faire défiler automatiquement vers le bas quand un nouveau message arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        // Ajouter le message de l'utilisateur
        const userMessage: Message = { role: "user", content: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setLoading(true);
        setError("");

        try {
            // Appel à l'API backend
            const response = await fetch("http://localhost:3001/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ question: input }),
            });

            if (!response.ok) {
                throw new Error("Erreur lors de la communication avec le serveur");
            }

            // Lire la réponse en streaming
            const reader = response.body?.getReader();
            const decoder = new TextDecoder("utf-8");

            if (!reader) throw new Error("Impossible de lire la réponse");

            // Créer un message assistant vide
            const assistantMessage: Message = { role: "assistant", content: "" };
            setMessages((prev) => [...prev, assistantMessage]);

            // Lire le flux morceau par morceau
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                // Mettre à jour le dernier message (celui de l'assistant)
                setMessages((prev) => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (lastMessage && lastMessage.role === "assistant") {
                        lastMessage.content += chunk;
                    }
                    return newMessages;
                });
            }
        } catch (err: any) {
            setError(err.message || "Erreur lors de l'envoi du message");
            // Supprimer le message assistant vide en cas d'erreur
            setMessages((prev) => prev.filter((msg) => msg.content !== ""));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background p-4 md:p-6">
            <div className="container mx-auto max-w-4xl">
                {/* En-tête */}
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-text-primary">
                        💬 Assistant Prévention
                    </h1>
                    <p className="text-text-secondary mt-1">
                        Posez vos questions sur la santé, la prévention et les premiers secours.
                        L'IA ne prescrit pas de médicaments.
                    </p>
                </div>

                {/* Zone de chat */}
                <Card className="shadow-md">
                    <CardContent className="p-4 md:p-6">
                        {/* Messages */}
                        <div className="h-[400px] overflow-y-auto space-y-4 mb-4">
                            {messages.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-text-secondary">
                                    <Bot className="h-12 w-12 text-primary/30 mb-4" />
                                    <p className="text-center">
                                        Posez votre première question sur la prévention santé.
                                    </p>
                                    <p className="text-sm text-center mt-2">
                                        Ex: "Que faire en cas de morsure de serpent ?"
                                    </p>
                                </div>
                            ) : (
                                messages.map((message, index) => (
                                    <div
                                        key={index}
                                        className={`flex items-start gap-3 ${
                                            message.role === "user" ? "flex-row-reverse" : ""
                                        }`}
                                    >
                                        <div
                                            className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${
                                                message.role === "user"
                                                    ? "bg-primary text-white"
                                                    : "bg-medical text-white"
                                            }`}
                                        >
                                            {message.role === "user" ? (
                                                <User className="h-4 w-4" />
                                            ) : (
                                                <Bot className="h-4 w-4" />
                                            )}
                                        </div>
                                        <div
                                            className={`max-w-[80%] rounded-lg px-4 py-2 ${
                                                message.role === "user"
                                                    ? "bg-primary text-white"
                                                    : "bg-slate-100 dark:bg-slate-800 text-text-primary"
                                            }`}
                                        >
                                            <p className="text-sm md:text-base whitespace-pre-wrap">
                                                {message.content}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                            {loading && (
                                <div className="flex items-center gap-3">
                                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-medical text-white flex items-center justify-center">
                                        <Bot className="h-4 w-4" />
                                    </div>
                                    <div className="bg-slate-100 dark:bg-slate-800 rounded-lg px-4 py-2">
                                        <Loader2 className="h-5 w-5 animate-spin text-primary" />
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Formulaire d'envoi */}
                        <form onSubmit={sendMessage} className="flex gap-2">
                            <Input
                                type="text"
                                placeholder="Écrivez votre message..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                disabled={loading}
                                className="flex-1 text-base"
                            />
                            <Button
                                type="submit"
                                disabled={loading || !input.trim()}
                                className="bg-primary hover:bg-primary-dark text-white px-4"
                            >
                                {loading ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    <Send className="h-5 w-5" />
                                )}
                            </Button>
                        </form>

                        {error && (
                            <div className="mt-2 text-sm text-red-500 bg-red-50 dark:bg-red-950/20 p-2 rounded">
                                {error}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Avertissement */}
                <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <p className="text-sm text-amber-700 dark:text-amber-400">
                        ⚠️ L'assistant ne remplace pas un avis médical. En cas d'urgence,
                        appelez le 15 (SAMU) ou rendez-vous aux urgences.
                    </p>
                </div>
            </div>
        </div>
    );
}