const express = require('express');
const app = express();
const Conversation = require('../model/conversation');

// Create Conversation
exports.createConversation = async (req, res) => {
    try {
        const { userId, title } = req.body;

        if (!userId) {
            return res.status(400).json({
                message: "userId is required"
            });
        }

        const newConversation = await Conversation.create({
            userId,
            title
        });

        res.status(201).json({
            success: true,
            data: newConversation
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Conversations by user
exports.getConversations = async (req, res) => {
    try {
        const { userId } = req.query;

    
        const conversations = await Conversation.find({ userId })
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: conversations
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete Conversation
exports.deleteConversation = async (req, res) => {
    try {
        const { id } = req.query;



        const conversation = await Conversation.findByIdAndDelete(id);

        if (!conversation) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        res.json({
            success: true,
            message: "Conversation deleted"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};