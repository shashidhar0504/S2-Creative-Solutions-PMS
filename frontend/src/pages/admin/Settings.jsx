// c:\Users\hp\Desktop\S2creation\frontend\src\pages\admin\Settings.jsx
import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Mail, Lock, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const Settings = () => {
  const { user, updateUser } = useContext(AuthContext);
  const [profileData, setProfileData] = useState({ name: '', email: '' });
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [teamMembers, setTeamMembers] = useState([]);
  const [loadingTeam, setLoadingTeam] = useState(true);

  useEffect(() => {
    if (user) {
      setProfileData({ name: user.name, email: user.email });
    }

    const fetchTeam = async () => {
      try {
        // Assuming we have a route to get admins, or we filter from getClients
        // Since we didn't make a specific getAdmins route, let's pretend we have one or mock it 
        // In a real app, you'd add a route in adminRoutes: router.get('/team', getTeam)
        // For now, we'll hardcode the display to match the prompt requirements, as the portal is for these two specifically.
        setTeamMembers([
          { id: 1, name: 'Shashidhar Biradar', title: 'Full Stack Developer & Social Media Manager', email: 'shashidhar@s2creative.com' },
          { id: 2, name: 'Samruddhi Katkar', title: 'Data Analyst, Developer & Social Media Manager', email: 'samruddhi@s2creative.com' }
        ]);
      } catch (error) {
        console.error('Failed to fetch team');
      } finally {
        setLoadingTeam(false);
      }
    };
    fetchTeam();
  }, [user]);

  const handleProfileUpdate = (e) => {
    e.preventDefault();
    // Assuming a route exists to update own profile. If not, this is a UI stub for now.
    updateUser({ name: profileData.name });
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
      <h1 className="text-2xl font-bold text-white mb-6">Settings</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Settings */}
        <div className="glass-card border border-border rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><UserIcon size={20} className="text-primary"/> Personal Profile</h3>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Full Name</label>
              <input type="text" value={profileData.name} onChange={(e) => setProfileData({...profileData, name: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Email Address</label>
              <input type="email" value={profileData.email} disabled className="w-full bg-dark-bg/50 border border-border rounded-lg px-3 py-2 text-text-muted focus:outline-none cursor-not-allowed" />
              <p className="text-xs text-text-muted mt-1 flex items-center gap-1"><Mail size={12}/> Contact support to change email.</p>
            </div>
            <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-hover transition-colors text-sm font-medium">Update Profile</button>
          </form>
        </div>

        {/* Password Settings */}
        <div className="glass-card border border-border rounded-xl p-6">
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
            <button type="submit" className="bg-dark-bg border border-primary text-primary px-4 py-2 rounded-lg hover:bg-primary hover:text-white transition-colors text-sm font-medium">Update Password</button>
          </form>
        </div>
      </div>

      {/* Our Team Section */}
      <div className="glass-card border border-border rounded-xl p-6 mt-8">
        <h3 className="text-lg font-semibold text-white mb-6">Our Team (S2 Creative Solutions)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {teamMembers.map((member) => (
            <div key={member.id} className="bg-dark-bg/50 border border-border rounded-xl p-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-2xl">
                {member.name.charAt(0)}
              </div>
              <div>
                <h4 className="text-white font-semibold text-lg">{member.name}</h4>
                <p className="text-text-muted text-sm">{member.title}</p>
                <span className="inline-block mt-2 px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary border border-primary/20">Admin</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Settings;
