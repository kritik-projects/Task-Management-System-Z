const express = require('express');
const router = express.Router();
const { auth, checkRole } = require('../middleware/auth');
const Team = require('../models/Team');

// @route   POST /teams
// @desc    Create a new team
// @access  Private (Admin & Manager only)
router.post('/', auth, checkRole(['Admin', 'Manager']), async (req, res) => {
    try {
        const { name } = req.body;

        const newTeam = new Team({
            name,
            createdBy: req.user.id // We get this ID from the token!
        });

        const team = await newTeam.save();
        res.json(team);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   GET /teams
// @desc    Get all teams
// @access  Private (Any logged in user)
router.get('/', auth, async (req, res) => {
    try {
        // .populate() replaces the ID with actual User data (name, email)
        const teams = await Team.find().populate('createdBy', 'name email');
        res.json(teams);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;