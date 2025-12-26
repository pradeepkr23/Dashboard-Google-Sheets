
import React from 'react';
import { UserRole } from '../types';
import { Shield, Hammer } from 'lucide-react';

interface RoleSwitcherProps {
  role: UserRole;
  setRole: (role: UserRole) => void;
}

const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ role, setRole }) => {
  return (
    <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-lg">
      <button
        onClick={() => setRole('Staff')}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
          role === 'Staff' 
            ? 'bg-blue-600 text-white shadow-md' 
            : 'text-slate-400 hover:text-white'
        }`}
      >
        <Hammer size={14} />
        Staff
      </button>
      <button
        onClick={() => setRole('Owner')}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
          role === 'Owner' 
            ? 'bg-amber-600 text-white shadow-md' 
            : 'text-slate-400 hover:text-white'
        }`}
      >
        <Shield size={14} />
        Owner
      </button>
    </div>
  );
};

export default RoleSwitcher;
