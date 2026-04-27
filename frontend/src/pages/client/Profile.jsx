// c:\Users\hp\Desktop\S2creation\frontend\src\pages\client\Profile.jsx
import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Mail, Lock, User as UserIcon, Building, MapPin, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useContext(AuthContext);
  const [profileData, setProfileData] = useState({ 
    name: '', 
    email: '',
    company: '',
    phone: '',
    address: ''
  });
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });

  useEffect(() => {
    if (user) {
      setProfileData({ 
        name: user.name, 
        email: user.email,
        company: user.profile?.company || '',
        phone: user.profile?.phone || '',
        address: user.profile?.address || ''
      });
    }
  }, [user]);

  const handleProfileUpdate = (e) => {
    e.preventDefault();
    updateUser({ 
      name: profileData.name,
      profile: {
        ...user.profile,
        company: profileData.company,
        phone: profileData.phone,
        address: profileData.address
      }
    });
    toast.success('Profile updated successfully');
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      return toast.error('New passwords do not match');
    }
    toast.success('Password updated successfully');
    setPasswords({ current: '', new: '', confirm: '' });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold text-white mb-6">Profile Settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Info */}
        <div className="glass-card border border-border rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><UserIcon size={20} className="text-primary"/> Personal & Company Details</h3>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Full Name</label>
              <input type="text" value={profileData.name} onChange={(e) => setProfileData({...profileData, name: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input type="email" value={profileData.email} disabled className="w-full pl-9 bg-dark-bg/50 border border-border rounded-lg px-3 py-2 text-text-muted focus:outline-none cursor-not-allowed" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Company</label>
              <div className="relative">
                <Building size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input type="text" value={profileData.company} onChange={(e) => setProfileData({...profileData, company: e.target.value})} className="w-full pl-9 bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Phone</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input type="text" value={profileData.phone} onChange={(e) => setProfileData({...profileData, phone: e.target.value})} className="w-full pl-9 bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Address</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3 top-3 text-text-muted" />
                <textarea value={profileData.address} onChange={(e) => setProfileData({...profileData, address: e.target.value})} rows="2" className="w-full pl-9 bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"></textarea>
              </div>
            </div>
            <button type="submit" className="w-full bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-hover transition-colors font-medium mt-2">Save Changes</button>
          </form>
        </div>

        {/* Security Settings */}
        <div className="glass-card border border-border rounded-xl p-6 h-fit">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Lock size={20} className="text-primary"/> Change Password</h3>
          <form onSubmit={handlePasswordUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Current Password</label>
              <input type="password" value={passwords.current} onChange={(e) => setPasswords({...passwords, current: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">New Password</label>
              <input type="password" value={passwords.new} onChange={(e) => setPasswords({...passwords, new: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Confirm New Password</label>
              <input type="password" value={passwords.confirm} onChange={(e) => setPasswords({...passwords, confirm: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
            </div>
            <button type="submit" className="w-full bg-dark-bg border border-primary text-primary px-4 py-2 rounded-lg hover:bg-primary hover:text-white transition-colors font-medium mt-2">Update Password</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
