// c:\Users\hp\Desktop\S2creation\backend\controllers\adminController.js
const User = require('../models/User');
const ClientProfile = require('../models/ClientProfile');
const crypto = require('crypto');
const transporter = require('../config/nodemailer');
const { welcomeEmail } = require('../utils/emailTemplates');

exports.getClients = async (req, res, next) => {
  try {
    const clients = await User.find({ role: 'client' }).select('-password');
    const clientProfiles = await ClientProfile.find().populate('assignedProjects');
    
    // Merge user data with profile data
    const result = clients.map(client => {
      const profile = clientProfiles.find(p => p.userId.toString() === client._id.toString());
      return {
        ...client.toObject(),
        profile: profile || null
      };
    });

    res.status(200).json({ success: true, count: result.length, data: result });
  } catch (error) {
    next(error);
  }
};

exports.createClient = async (req, res, next) => {
  try {
    const { name, email, company, phone, address, notes } = req.body;

    // Generate random password
    const password = crypto.randomBytes(8).toString('hex');

    // Create User
    const user = await User.create({
      name,
      email,
      password,
      role: 'client'
    });

    // Create Profile
    const profile = await ClientProfile.create({
      userId: user._id,
      company,
      phone,
      address,
      notes
    });

    // Send Welcome Email
    const loginUrl = process.env.FRONTEND_URL + '/login';
    const mailOptions = {
      from: process.env.FROM_EMAIL,
      to: email,
      subject: 'Welcome to S2 Creative Solutions',
      html: welcomeEmail(name, email, password, loginUrl, req.user.name, req.user.title)
    };

    try {
      await transporter.sendMail(mailOptions);
    } catch (emailError) {
      console.error('Email could not be sent', emailError);
      // Still return success but note email failed
    }

    res.status(201).json({ success: true, generatedPassword: password, data: { user, profile } });

  } catch (error) {
    next(error);
  }
};

exports.getClient = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'Client not found' });
    
    const profile = await ClientProfile.findOne({ userId: user._id }).populate('assignedProjects');
    
    res.status(200).json({ success: true, data: { ...user.toObject(), profile } });
  } catch (error) {
    next(error);
  }
};

exports.updateClient = async (req, res, next) => {
  try {
    const { name, email, isActive, company, phone, address, notes } = req.body;

    const user = await User.findByIdAndUpdate(req.params.id, { name, email, isActive }, { new: true, runValidators: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'Client not found' });

    let profile = await ClientProfile.findOne({ userId: req.params.id });
    if (profile) {
      profile = await ClientProfile.findByIdAndUpdate(profile._id, { company, phone, address, notes }, { new: true });
    }

    res.status(200).json({ success: true, data: { ...user.toObject(), profile } });
  } catch (error) {
    next(error);
  }
};

exports.deleteClient = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Client not found' });

    await User.findByIdAndDelete(req.params.id);
    await ClientProfile.findOneAndDelete({ userId: req.params.id });

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
