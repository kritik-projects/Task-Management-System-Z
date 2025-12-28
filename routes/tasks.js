const express = require('express');
const router = express.Router();
const { auth, checkRole } = require('../middleware/auth');
const Task = require('../models/Task');
const Team = require('../models/Team');

// @route   POST /tasks
// @desc    Create a task (Assign to a user)
// @access  Private (Manager only)
router.post('/', auth, checkRole(['Manager', 'Admin']), async (req, res) => {
    try {
        // We need the Team ID and the User ID to assign the task
        const { title, teamId, assignedToId } = req.body;

        // Verify the team exists
        const team = await Team.findById(teamId);
        if (!team) return res.status(404).json({ message: 'Team not found' });

        const newTask = new Task({
            title,
            team: teamId,
            assignedTo: assignedToId,
            status: 'todo' // Default status
        });

        const task = await newTask.save();
        res.json(task);
    } catch (err) {
        res.status(500).send('Server Error: ' + err.message);
    }
});

// @route   GET /tasks
// @desc    Get all tasks for the logged-in user
// @access  Private (Any logged-in user)
router.get('/', auth, async (req, res) => {
    try {
        // Find tasks where the logged-in user is the one assigned
        // OR if the user is a Manager/Admin, maybe show all tasks (optional logic)
        const tasks = await Task.find({ assignedTo: req.user.id })
            .populate('team', 'name') // Show Team Name instead of just ID
            .populate('assignedTo', 'name'); // Show User Name instead of just ID
            
        res.json(tasks);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   PATCH /tasks/:id
// @desc    Update task status (Members) or details (Manager)
// @access  Private
router.patch('/:id', auth, async (req, res) => {
    try {
        const { status } = req.body;
        let task = await Task.findById(req.params.id);

        if (!task) return res.status(404).json({ message: 'Task not found' });

        // LOGIC CHECK:
        // Only the Assigned User OR a Manager can update the task
        if (task.assignedTo.toString() !== req.user.id && req.user.role !== 'Manager') {
            return res.status(401).json({ message: 'Not authorized to update this task' });
        }

        // Update the status
        if (status) task.status = status;
        
        await task.save();
        res.json(task);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /tasks/:id
// @desc    Delete a task
// @access  Private (Manager Only)
router.delete('/:id', auth, checkRole(['Manager', 'Admin']), async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        await task.deleteOne();
        res.json({ message: 'Task removed' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;