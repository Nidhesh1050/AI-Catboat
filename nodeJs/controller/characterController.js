const Character = require('../model/character');
const User = require('../model/user');

// ✅ Create Character
exports.createCharacter = async (req, res) => {
    try {
        const { name, personality, mood } = req.body;

        const character = await Character.create({
            name,
            personality,
            mood
        });

        res.status(201).json({
            success: true,
            data: character
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Get All Characters
exports.getCharacters = async (req, res) => {
    try {
        const characters = await Character.find();

        res.json({
            success: true,
            data: characters
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ Select Character (assign to user)
exports.selectCharacter = async (req, res) => {
    try {
        const { userId, characterId } = req.body;

        const user = await User.findByIdAndUpdate(
            userId,
            { selectedCharacter: characterId },
            { new: true }
        );

        res.json({
            success: true,
            message: "Character selected",
            data: user
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};