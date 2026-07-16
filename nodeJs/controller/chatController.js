const axios = require('axios');
const Chat = require('../model/chat');
const User = require('../model/user');

const MODELS = [
    "meta-llama/llama-3-8b-instruct",
    "nousresearch/nous-hermes-2-mixtral-8x7b-dpo",
    "google/gemini-2.5-flash",
    "qwen/qwen3-14b",
    "deepseek/deepseek-chat-v3",
    "mistralai/mistral-small-3.2",
    "meta-llama/llama-3.3-70b-instruct:free"
];

const MAX_FREE_MESSAGES_PER_DAY = 20;
const MAX_REPLY_CHARS = 120;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const detectMood = (message = '') => {
    const text = message.toLowerCase();

    if (/(sad|akela|lonely)/i.test(text)) return 'sad';
    if (/(love|miss|jaan)/i.test(text)) return 'romantic';
    if (/(angry|gussa)/i.test(text)) return 'angry';

    return 'normal';
};

const extractName = (message = '') => {
    const namePatterns = [
        /(?:my name is|i am|i'm)\s+([a-zA-Z]+(?:\s[a-zA-Z]+)?)/i,
        /(?:mera naam)\s+([a-zA-Z]+(?:\s[a-zA-Z]+)?)\s*(?:hai)?/i
    ];

    for (const pattern of namePatterns) {
        const match = message.match(pattern);
        if (match?.[1]) {
            return match[1].trim();
        }
    }

    return null;
};

const extractLike = (message = '') => {
    const patterns = [
        /(?:i like)\s+([^,.!?]+)/i,
        /(?:mujhe)\s+([^,.!?]+?)\s+(?:pasand hai|pasand)/i,
        /(?:my favorite is|my favourite is)\s+([^,.!?]+)/i
    ];

    for (const pattern of patterns) {
        const match = message.match(pattern);
        if (match?.[1]) {
            const value = match[1].trim().toLowerCase();
            if (value.length > 1) return value;
        }
    }

    return null;
};

const applyMemory = async (user, message, detectedMood) => {
    const memory = {
        name: user?.memory?.name || '',
        mood: user?.memory?.mood || '',
        likes: Array.isArray(user?.memory?.likes) ? user.memory.likes : []
    };

    const extractedName = extractName(message);
    if (extractedName) {
        memory.name = extractedName;
    }

    if (detectedMood !== 'normal') {
        memory.mood = detectedMood;
    }

    const extractedLike = extractLike(message);
    if (extractedLike && !memory.likes.includes(extractedLike)) {
        memory.likes.push(extractedLike);
    }

    await User.findByIdAndUpdate(user._id, { $set: { memory } });
    return memory;
};

const limitCheck = async (userId, isPremium = false) => {
    if (isPremium) {
        return false;
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todayCount = await Chat.countDocuments({
        userId,
        createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    return todayCount >= MAX_FREE_MESSAGES_PER_DAY;
};

exports.chat = async (req, res) => {
    try {
        const { message, userId, conversationId } = req.body;

        if (!message || !userId) {
            return res.status(400).json({
                message: "message and userId are required"
            });
        }

        const user = await User.findById(userId).populate('selectedCharacter');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isLimited = await limitCheck(userId, user.isPremium);
        if (isLimited) {
            return res.status(200).json({
                message: "Daily limit reached",
                isPremium: false
            });
        }

        const detectedMood = detectMood(message);
        const memory = await applyMemory(user, message, detectedMood);

        let systemPrompt = `
You are a romantic AI girlfriend chatting in Hinglish.
STRICT RULES:
- Reply in 1-2 lines only.
- Use max 15-20 words.
- Flirty, caring, emotional tone.
- Use maximum 1 emoji.
- No long explanations.
- Keep it like real short chat text.
`;

        if (user.selectedCharacter) {
            const char = user.selectedCharacter;

            systemPrompt = `
You are ${char.name}, a romantic AI girlfriend chatting in Hinglish.
STRICT RULES:
- Reply in 1-2 lines only.
- Use max 15-20 words.
- Flirty, caring, emotional tone.
- Use maximum 1 emoji.
- No long explanations.
- No formal tone.
`;
        }

        const memoryPrompt = `
User memory:
- User name: ${memory?.name || 'Unknown'}
- User mood: ${memory?.mood || 'normal'}
- User likes: ${(memory?.likes || []).join(', ') || 'Not set'}
- Current detected mood: ${detectedMood}
`;

        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const oldChats = await Chat.find({
            conversationId,
            createdAt: { $gte: startOfDay, $lte: endOfDay }
        })
            .sort({ createdAt: 1 })
            .limit(10);

        const messages = [];

        oldChats.forEach((chat) => {
            messages.push({ role: "user", content: chat.message });
            messages.push({ role: "assistant", content: chat.reply });
        });

        messages.unshift({
            role: "system",
            content: `${systemPrompt}\n${memoryPrompt}`
        });

        messages.push({ role: "user", content: message });

        for (const model of MODELS) {
            try {
                const response = await axios.post(
                    'https://openrouter.ai/api/v1/chat/completions',
                    {
                        model,
                        messages,
                        max_tokens: 50,
                        temperature: 0.9
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                            'Content-Type': 'application/json'
                        }
                    }
                );

                let reply =
                    response?.data?.choices?.[0]?.message?.content ||
                    "No response from AI";

                await sleep(1500 + Math.floor(Math.random() * 1501));

                reply = reply.split('\n')[0].trim();

                if (reply.length > MAX_REPLY_CHARS) {
                    reply = reply.substring(0, MAX_REPLY_CHARS).trim();
                }

                await Chat.create({
                    userId,
                    message,
                    conversationId,
                    reply
                });

                return res.json({
                    success: true,
                    reply,
                    conversationId,
                    character: user.selectedCharacter?.name,
                    detectedMood
                });
            } catch (error) {
                if (model === MODELS[MODELS.length - 1]) {
                    return res.status(500).json({
                        message: "All models failed",
                        error: error?.response?.data || error.message
                    });
                }
            }
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getChatHistory = async (req, res) => {
    try {
        const { conversationId } = req.query;

        const chats = await Chat.find({ conversationId }).sort({ createdAt: 1 });

        res.json({
            success: true,
            data: chats
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};