import { useState } from "react";
import { MessageCircle, X, Send, Bot } from "lucide-react";
import API from "../services/api";
import "./FloatingAssistant.css";

function FloatingAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([
        {
            role: "assistant",
            text: "Hi! I'm Tracky AI. How can I help you manage your expenses?"
        }
    ]);
    const [loading, setLoading] = useState(false);

    const sendMessage = async (e) => {
        e.preventDefault();

        if (!message.trim() || loading) return;

        const userMessage = message.trim();

        setMessages(prev => [
            ...prev,
            { role: "user", text: userMessage }
        ]);

        setMessage("");
        setLoading(true);

        try {
            const response = await API.post("/chatbot", {
                message: userMessage
            });

            setMessages(prev => [
                ...prev,
                {
                    role: "assistant",
                    text: response.data.reply
                }
            ]);

        } catch (error) {
            setMessages(prev => [
                ...prev,
                {
                    role: "assistant",
                    text: error.response?.data?.message ||
                        "AI is temporarily unavailable. Please try again."
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {!isOpen && (
                <button
                    className="floating-ai-button"
                    onClick={() => setIsOpen(true)}
                    title="Talk to Tracky AI"
                >
                    <Bot size={30} />
                </button>
            )}

            {isOpen && (
                <div className="floating-ai-window">

                    <div className="floating-ai-header">
                        <div>
                            <h5>
                                <Bot size={22} /> Tracky AI
                            </h5>
                            <small>Your Personal Expense Assistant</small>
                        </div>

                        <button onClick={() => setIsOpen(false)}>
                            <X size={22} />
                        </button>
                    </div>

                    <div className="floating-ai-messages">
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`floating-message ${msg.role}`}
                            >
                                {msg.text}
                            </div>
                        ))}

                        {loading && (
                            <div className="floating-message assistant">
                                Tracky AI is thinking...
                            </div>
                        )}
                    </div>

                    <form
                        className="floating-ai-input"
                        onSubmit={sendMessage}
                    >
                        <input
                            type="text"
                            placeholder="Ask Tracky AI..."
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                            disabled={loading}
                        />

                        <button type="submit" disabled={loading}>
                            <Send size={19} />
                        </button>
                    </form>

                </div>
            )}

            {isOpen && (
                <button
                    className="floating-ai-close"
                    onClick={() => setIsOpen(false)}
                >
                    <MessageCircle size={25} />
                </button>
            )}
        </>
    );
}

export default FloatingAssistant;