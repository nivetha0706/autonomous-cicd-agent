
import React, { useState, useRef, useEffect } from 'react';
import '../index.css';

const AgentChat = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Hello! I'm your CI/CD Healing Agent. Ask me anything about the recent build failure.", sender: "agent" }
    ]);
    const [input, setInput] = useState("");
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef(null);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Initialize Speech Recognition
    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setInput(transcript);
                setIsListening(false);
                // Optional: Auto-send after voice input
                // handleSend(transcript); 
            };

            recognitionRef.current.onerror = (event) => {
                console.error("Speech recognition error", event.error);
                setIsListening(false);
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };
        }
    }, []);

    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
        } else {
            recognitionRef.current?.start();
            setIsListening(true);
        }
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage = { text: input, sender: "user" };
        setMessages(prev => [...prev, userMessage]);
        setInput("");

        // Simulate Agent processing
        setTimeout(() => {
            const agentResponse = generateAgentResponse(input);
            setMessages(prev => [...prev, { text: agentResponse, sender: "agent" }]);
            speakResponse(agentResponse); // Voice Output
        }, 1000);
    };

    // Text-to-Speech Function
    const speakResponse = (text) => {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSend();
    };

    return (
        <div className={`chat-widget ${isOpen ? 'open' : ''}`}>
            {!isOpen && (
                <button className="chat-toggle-btn" onClick={() => setIsOpen(true)}>
                    💬 Ask Agent
                </button>
            )}

            {isOpen && (
                <div className="chat-window card">
                    <div className="chat-header">
                        <h3>Agent Assistant</h3>
                        <button className="close-chat" onClick={() => setIsOpen(false)}>&times;</button>
                    </div>

                    <div className="chat-body">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`chat-message ${msg.sender}`}>
                                <div className="message-bubble">{msg.text}</div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="chat-footer">
                        <button
                            className={`mic-btn ${isListening ? 'listening' : ''}`}
                            onClick={toggleListening}
                            title="Speak"
                        >
                            🎤
                        </button>
                        <input
                            type="text"
                            className="chat-input"
                            placeholder="Type a question..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                        />
                        <button className="send-btn" onClick={handleSend}>➤</button>
                    </div>
                </div>
            )}
        </div>
    );
};

// Simple heuristic response generator
const generateAgentResponse = (query) => {
    const q = query.toLowerCase();

    if (q.includes("fail") || q.includes("error") || q.includes("bug")) {
        return "I detected a null reference exception in the payment module. It caused the build to fail during integration tests.";
    }
    if (q.includes("fix") || q.includes("solve")) {
        return "I applied a null check validation patch. This ensures the object is initialized before access.";
    }
    if (q.includes("time") || q.includes("long")) {
        return "The analysis took 45 seconds. Most of the time was spent running the regression test suite.";
    }
    if (q.includes("team") || q.includes("leader")) {
        return "This project belongs to the 'Elite thinkers' team, led by Nivetha.";
    }

    return "I'm analyzing the logs. Could you be more specific about which part of the pipeline you're interested in?";
};

export default AgentChat;
