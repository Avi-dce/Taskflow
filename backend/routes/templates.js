const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const auth = require('../middleware/auth');

// GET /api/templates
router.get('/', auth, async (req, res) => {
  try {
    const templates = await Task.find({ user: req.user.id, isTemplate: true });
    res.json(templates);
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// POST /api/templates
router.post('/', auth, async (req, res) => {
  try {
    const tmpl = await Task.create({ ...req.body, user: req.user.id, isTemplate: true });
    res.status(201).json(tmpl);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
});

// POST /api/templates/:id/use - Create real task from template
router.post('/:id/use', auth, async (req, res) => {
  try {
    const tmpl = await Task.findOne({ _id: req.params.id, user: req.user.id, isTemplate: true });
    if (!tmpl) return res.status(404).json({ message: 'Template not found' });
    const obj = tmpl.toObject();
    delete obj._id; delete obj.isTemplate; delete obj.templateName;
    delete obj.createdAt; delete obj.updatedAt;
    const task = await Task.create({ ...obj, ...req.body, isTemplate: false, user: req.user.id });
    res.status(201).json(task);
  } catch (err) { res.status(500).json({ message: 'Server error', error: err.message }); }
});

// DELETE /api/templates/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id, isTemplate: true });
    res.json({ message: 'Template deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
