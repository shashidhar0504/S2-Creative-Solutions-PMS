// c:\Users\hp\Desktop\S2creation\backend\controllers\moduleController.js
const Module = require('../models/Module');
const Task = require('../models/Task');

// Modules
exports.getModules = async (req, res, next) => {
  try {
    const modules = await Module.find({ projectId: req.params.projectId }).sort('order');
    res.status(200).json({ success: true, count: modules.length, data: modules });
  } catch (error) {
    next(error);
  }
};

exports.createModule = async (req, res, next) => {
  try {
    req.body.projectId = req.params.projectId;
    const module = await Module.create(req.body);
    res.status(201).json({ success: true, data: module });
  } catch (error) {
    next(error);
  }
};

exports.updateModule = async (req, res, next) => {
  try {
    const module = await Module.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!module) return res.status(404).json({ success: false, message: 'Module not found' });
    res.status(200).json({ success: true, data: module });
  } catch (error) {
    next(error);
  }
};

exports.deleteModule = async (req, res, next) => {
  try {
    const module = await Module.findByIdAndDelete(req.params.id);
    if (!module) return res.status(404).json({ success: false, message: 'Module not found' });
    
    // Delete all tasks in module
    await Task.deleteMany({ moduleId: req.params.id });

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

// Tasks
exports.getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ moduleId: req.params.moduleId }).populate('assignedTo', 'name avatar');
    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    next(error);
  }
};

exports.createTask = async (req, res, next) => {
  try {
    req.body.moduleId = req.params.moduleId;
    const task = await Task.create(req.body);
    await updateModuleProgress(req.params.moduleId);
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    await updateModuleProgress(task.moduleId);
    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    await updateModuleProgress(task.moduleId);
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

// Helper to auto-calculate module progress based on tasks
const updateModuleProgress = async (moduleId) => {
  const tasks = await Task.find({ moduleId });
  if (tasks.length === 0) return;

  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const progressPercent = Math.round((doneTasks / tasks.length) * 100);
  
  let status = 'pending';
  if (progressPercent > 0 && progressPercent < 100) status = 'in-progress';
  if (progressPercent === 100) status = 'completed';

  await Module.findByIdAndUpdate(moduleId, { progressPercent, status });
};
