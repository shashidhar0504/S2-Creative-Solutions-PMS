// c:\Users\hp\Desktop\S2creation\frontend\src\components\layouts\AuthLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-dark-bg text-text-light flex items-center justify-center relative overflow-hidden">
      {/* Animated Background (tsParticles will be injected in the Login component or here) */}
      <div className="z-10 w-full max-w-md p-6">
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
