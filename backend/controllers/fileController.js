// c:\Users\hp\Desktop\S2creation\backend\controllers\fileController.js
const File = require('../models/File');
const cloudinary = require('../config/cloudinary');
const Project = require('../models/Project');

exports.uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file' });
    }

    const { projectId } = req.body;
    
    // Check if project exists
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Client auth check
    if (req.user.role === 'client' && project.clientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Upload to cloudinary directly from buffer using a stream
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: `s2-portal/${projectId}`, resource_type: 'auto' },
      async (error, result) => {
        if (error) {
          console.error(error);
          return res.status(500).json({ success: false, message: 'Error uploading to Cloudinary' });
        }

        // Save to DB
        const file = await File.create({
          projectId,
          uploadedBy: req.user._id,
          filename: req.file.originalname,
          originalName: req.file.originalname,
          cloudinaryUrl: result.secure_url,
          publicId: result.public_id,
          fileType: result.format || result.resource_type,
          size: result.bytes
        });

        res.status(201).json({ success: true, data: file });
      }
    );

    const { PassThrough } = require('stream');
    const bufferStream = new PassThrough();
    bufferStream.end(req.file.buffer);
    bufferStream.pipe(uploadStream);

  } catch (error) {
    next(error);
  }
};

exports.getFiles = async (req, res, next) => {
  try {
    const files = await File.find({ projectId: req.params.projectId }).populate('uploadedBy', 'name avatar role');
    res.status(200).json({ success: true, count: files.length, data: files });
  } catch (error) {
    next(error);
  }
};

exports.deleteFile = async (req, res, next) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });

    // Client can only delete their own files
    if (req.user.role === 'client' && file.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this file' });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(file.publicId);

    // Delete from DB
    await File.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
