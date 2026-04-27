// c:\Users\hp\Desktop\S2creation\backend\controllers\projectController.js
const Project = require('../models/Project');
const ClientProfile = require('../models/ClientProfile');

exports.getProjects = async (req, res, next) => {
  try {
    let query;
    if (req.user.role === 'admin') {
      query = Project.find().populate('clientId', 'name email avatar');
    } else {
      query = Project.find({ clientId: req.user._id });
    }

    const projects = await query;
    res.status(200).json({ success: true, count: projects.length, data: projects });
  } catch (error) {
    next(error);
  }
};

exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate('clientId', 'name email avatar');
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

    // Client auth check is handled by middleware but good to double check
    if (req.user.role === 'client' && project.clientId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied to this project' });
    }

    res.status(200).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

exports.createProject = async (req, res, next) => {
  try {
    const project = await Project.create(req.body);

    // Update Client Profile assigned projects
    await ClientProfile.findOneAndUpdate(
      { userId: req.body.clientId },
      { $push: { assignedProjects: project._id } }
    );

    res.status(201).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

exports.updateProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

    res.status(200).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

    // Remove from client profile
    await ClientProfile.findOneAndUpdate(
      { userId: project.clientId },
      { $pull: { assignedProjects: project._id } }
    );

    await Project.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
