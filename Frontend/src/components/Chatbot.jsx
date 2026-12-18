import "./Chatbot.css";
import { useState } from "react";
import API from "../services/api";

const Chatbot = () => {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([
        {
            role: "assistant",
            text: "Hi! I'm your Expense Assistant. Ask me anything about your expenses and budget!"
        }
    ]);
    const [loading, setLoading] = useState(false);

    const sendMessage = async (e) => {
        e.preventDefault();

        if (!message.trim() || loading) return;

        const userMessage = message.trim();

        setMessages((prev) => [
            ...prev,
            { role: "user", text: userMessage }
        ]);

        setMessage("");
        setLoading(true);

        try {
            const response = await API.post("/chatbot", {
                message: userMessage
            });

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    text: response.data.reply
                }
            ]);
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    text:
                        error.response?.data?.message ||
                        "Something went wrong. Please try again."
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="chatbot-container">
            <div className="chatbot-header">
                <div>
                    <h3>Expense Assistant</h3>
                    <p>Your personal AI financial assistant</p>
                </div>
                <span>AI</span>
            </div>

            <div className="chatbot-messages">
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`chat-message ${msg.role}`}
                    >
                        {msg.text}
                    </div>
                ))}

                {loading && (
                    <div className="chat-message assistant">
                        Thinking...
                    </div>
                )}
            </div>

            <form
                className="chatbot-input"
                onSubmit={sendMessage}
            >
                <input
                    type="text"
                    placeholder="Ask about your expenses..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    disabled={loading}
                />

                <button type="submit" disabled={loading}>
                    Send
                </button>
            </form>
        </div>
    );
};

export default Chatbot;