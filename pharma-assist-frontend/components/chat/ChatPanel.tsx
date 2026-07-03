// Ce composant doit s'exécuter côté navigateur, car il utilise l'état React,
// les interactions utilisateur, `window`, `crypto.randomUUID()` et `fetch`.
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    History,
    MessageCircle,
    MoreHorizontal,
    Pencil,
    Plus,
    Send,
    Trash2,
} from "lucide-react";

type Message = {
    role: "user" | "assistant";
    content: string;
};

type ChatConversation = {
    id: string;
    title: string;
    messages: Message[];
    createdAt: Date;
};

// Message d'accueil affiché dans toute nouvelle discussion.
const createInitialMessages = (): Message[] => [
    {
        role: "assistant",
        content:
            "Bonjour ! Je suis votre assistant prévention. Posez-moi vos questions sur la santé, l'hygiène, les premiers secours.",
    },
];

// Fabrique une conversation complète avec un identifiant unique.
const createConversation = (title = "Nouvelle discussion"): ChatConversation => ({
    id: crypto.randomUUID(),
    title,
    messages: createInitialMessages(),
    createdAt: new Date(),
});

const EMPTY_MESSAGES: Message[] = [];

export function ChatPanel({ isOpen }: { isOpen: boolean }) {
    // Liste locale des discussions.
    const [conversations, setConversations] = useState<ChatConversation[]>([
        createConversation("Assistant Prévention"),
    ]);
    // Discussion affichée à l'écran.
    const [activeConversationId, setActiveConversationId] = useState<string>(() => conversations[0].id);
    // Texte saisi dans le champ de saisie.
    const [input, setInput] = useState("");
    // Indique qu'une requête API est en cours.
    const [loading, setLoading] = useState(false);
    // Ouvre ou ferme l'historique des discussions.
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    // Identifie le menu "..." ouvert pour une discussion.
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    // Sert à faire défiler la zone de messages vers le dernier message.
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Récupère la conversation active à partir de son id.
    const activeConversation = useMemo(() => {
        return conversations.find((conversation) => conversation.id === activeConversationId) ?? conversations[0];
    }, [activeConversationId, conversations]);

    // Raccourci pour le rendu de la liste des messages.
    const messages = activeConversation?.messages ?? EMPTY_MESSAGES;

    // Auto-scroll vers le bas à chaque changement de message.
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages]);

    // Met à jour uniquement les messages de la conversation active.
    const updateActiveConversationMessages = (updater: (messages: Message[]) => Message[]) => {
        setConversations((previousConversations) =>
            previousConversations.map((conversation) =>
                conversation.id === activeConversationId
                    ? {
                        ...conversation,
                        messages: updater(conversation.messages),
                    }
                    : conversation
            )
            );
    };

    // Crée une nouvelle discussion et la rend immédiatement active.
    const handleNewChat = () => {
        const newConversation = createConversation(`Discussion ${conversations.length + 1}`);

        setConversations((previousConversations) => [newConversation, ...previousConversations]);
        setActiveConversationId(newConversation.id);
        setInput("");
        setLoading(false);
        setOpenMenuId(null);
    };

    // Change de conversation, sauf si un envoi est déjà en cours.
    const handleSelectConversation = (conversationId: string) => {
        if (loading) return;

        setActiveConversationId(conversationId);
        setIsHistoryOpen(false);
        setOpenMenuId(null);
    };

    // Renomme une discussion via une boîte de dialogue native.
    const handleRenameConversation = (conversationId: string) => {
        const conversation = conversations.find((item) => item.id === conversationId);
        const newTitle = window.prompt("Nouveau nom de la discussion :", conversation?.title);

        if (!newTitle?.trim()) return;

        setConversations((previousConversations) =>
            previousConversations.map((item) =>
                item.id === conversationId
                    ? {
                        ...item,
                        title: newTitle.trim(),
                    }
                    : item
            )
        );

        setOpenMenuId(null);
    };

    // Supprime une discussion. Si elle est la seule, on en recrée une.
    const handleDeleteConversation = (conversationId: string) => {
        if (conversations.length === 1) {
            const freshConversation = createConversation("Assistant Prévention");

            setConversations([freshConversation]);
            setActiveConversationId(freshConversation.id);
            setOpenMenuId(null);
            return;
        }

        const shouldDelete = window.confirm("Voulez-vous vraiment supprimer cette discussion ?");
        if (!shouldDelete) return;

        setConversations((previousConversations) => {
            const nextConversations = previousConversations.filter((item) => item.id !== conversationId);

            if (conversationId === activeConversationId) {
                setActiveConversationId(nextConversations[0].id);
            }

            return nextConversations;
        });

        setOpenMenuId(null);
    };

    // Point principal: envoie la question à l'API puis lit la réponse en streaming.
    const handleSend = async () => {
        const question = input.trim();
        if (!question || loading) return;

        const userMessage: Message = { role: "user", content: question };
        const updatedMessages = [...messages, userMessage];

        // On ajoute le message utilisateur dans la conversation active.
        updateActiveConversationMessages((previousMessages) => [...previousMessages, userMessage]);

        setInput("");
        setLoading(true);

        try {
            // L'API reçoit la question courante et l'historique de la conversation.
            const response = await fetch("http://localhost:3001/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    question,
                    history: updatedMessages,
                }),
            });

            if (!response.ok) throw new Error("Erreur API");

            const reader = response.body?.getReader();
            if (!reader) throw new Error("Pas de flux");

            const decoder = new TextDecoder();
            let fullResponse = "";

            // On crée un message assistant vide avant de le remplir en streaming.
            updateActiveConversationMessages((previousMessages) => [
                ...previousMessages,
                { role: "assistant", content: "" },
            ]);

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                fullResponse += chunk;

                updateActiveConversationMessages((previousMessages) => {
                    const newMessages = [...previousMessages];
                    const lastIndex = newMessages.length - 1;

                    newMessages[lastIndex] = {
                        ...newMessages[lastIndex],
                        content: fullResponse,
                    };

                    return newMessages;
                });
            }
        } catch (error) {
            console.error(error);

            updateActiveConversationMessages((previousMessages) => [
                ...previousMessages,
                { role: "assistant", content: "❌ Erreur de connexion au serveur." },
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        // Le panneau entier peut se replier via `isOpen`.
        <aside
            className={`flex h-full min-h-0 flex-col border-l border-border bg-slate-50 dark:bg-slate-950 transition-all duration-300 ${
                isOpen ? "w-[400px] min-w-[400px]" : "w-0 min-w-0 overflow-hidden"
            }`}
        >
            {isOpen && (
                <>
                    {/* En-tête: titre de la discussion et boutons d'action rapides. */}
                    <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-border bg-white p-4 dark:bg-slate-900">
                        <div className="flex min-w-0 items-center gap-2">
                            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                                <MessageCircle className="h-4 w-4 text-primary" />
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-text-primary">
                                    {activeConversation?.title ?? "Assistant Prévention"}
                                </p>
                                <p className="text-xs text-text-secondary">
                                    Assistant IA prévention
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-shrink-0 items-center gap-1">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={handleNewChat}
                                title="Nouvelle discussion"
                            >
                                <Plus className="h-4 w-4" />
                            </Button>

                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => setIsHistoryOpen((previousValue) => !previousValue)}
                                title="Historique des discussions"
                            >
                                <History className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Historique: liste des conversations créées dans ce composant. */}
                    {isHistoryOpen && (
                        <div className="flex max-h-64 flex-shrink-0 flex-col border-b border-border bg-white dark:bg-slate-900">
                            <div className="flex items-center justify-between px-4 py-3">
                                <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                                    Historique
                                </p>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-2 text-xs"
                                    onClick={handleNewChat}
                                >
                                    <Plus className="mr-1 h-3 w-3" />
                                    Nouveau
                                </Button>
                            </div>

                            <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
                                {conversations.map((conversation) => (
                                    <div
                                        key={conversation.id}
                                        className={`group relative mb-1 flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors ${
                                            conversation.id === activeConversationId
                                                ? "bg-primary/10 text-primary"
                                                : "text-text-secondary hover:bg-slate-100 hover:text-text-primary dark:hover:bg-slate-800"
                                        }`}
                                    >
                                        <button
                                            type="button"
                                            className="min-w-0 flex-1 text-left"
                                            onClick={() => handleSelectConversation(conversation.id)}
                                        >
                                            <span className="block truncate font-medium">
                                                {conversation.title}
                                            </span>
                                            <span className="block text-xs opacity-70">
                                                {conversation.messages.length} message(s)
                                            </span>
                                        </button>

                                        <div className="relative">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7"
                                                onClick={() =>
                                                    setOpenMenuId((previousId) =>
                                                        previousId === conversation.id ? null : conversation.id
                                                    )
                                                }
                                                title="Options"
                                            >
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>

                                            {openMenuId === conversation.id && (
                                                <div className="absolute right-0 top-8 z-20 w-36 overflow-hidden rounded-lg border border-border bg-white shadow-lg dark:bg-slate-900">
                                                    <button
                                                        type="button"
                                                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-text-primary hover:bg-slate-100 dark:hover:bg-slate-800"
                                                        onClick={() => handleRenameConversation(conversation.id)}
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                        Renommer
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                                                        onClick={() => handleDeleteConversation(conversation.id)}
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        Supprimer
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Zone centrale: elle contient les messages et défile indépendamment. */}
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
                        <div className="space-y-4">
                            {messages.map((msg, idx) => (
                                <div
                                    key={`${activeConversationId}-${idx}`}
                                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                                >
                                    <div
                                        className={`max-w-[82%] rounded-2xl p-3 text-sm leading-relaxed ${
                                            msg.role === "user"
                                                ? "rounded-br-md bg-primary text-white"
                                                : "rounded-bl-md border border-border bg-white text-text-primary dark:bg-slate-800"
                                        }`}
                                    >
                                        <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                                    </div>
                                </div>
                            ))}

                            {loading && (
                                <div className="flex justify-start">
                                    <div className="rounded-2xl rounded-bl-md border border-border bg-white p-3 dark:bg-slate-800">
                                        <div className="flex gap-1">
                                            <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
                                            <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:0.2s]" />
                                            <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:0.4s]" />
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>
                    </div>

                    {/* Pied de panneau: saisie du message et bouton d'envoi. */}
                    <div className="flex-shrink-0 border-t border-border bg-white p-4 dark:bg-slate-900">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleSend();
                            }}
                            className="flex gap-2"
                        >
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Posez votre question..."
                                className="flex-1"
                                disabled={loading}
                            />

                            <Button
                                type="submit"
                                size="icon"
                                className="bg-primary hover:bg-primary-dark"
                                disabled={loading || !input.trim()}
                                title="Envoyer"
                            >
                                <Send className="h-4 w-4" />
                            </Button>
                        </form>

                        <p className="mt-2 text-center text-xs text-text-secondary">
                            Conseils préventifs uniquement · Aucun médicament prescrit
                        </p>
                    </div>
                </>
            )}
        </aside>
    );
}
