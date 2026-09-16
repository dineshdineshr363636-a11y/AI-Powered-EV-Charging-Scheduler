import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { Loader } from '../../components/common/Loader';
import { Badge } from '../../components/common/Badge';
import { Search, UserCheck, UserX } from 'lucide-react';
import { formatDate } from '../../utils/formatters';

export const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await adminService.getUsers({ search });
      setUsers(res.data || []);
    } catch (err) {
      console.warn('Error fetching users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search]);

  const handleToggle = async (userId) => {
    try {
      await adminService.toggleUserStatus(userId);
      fetchUsers();
    } catch (err) {
      alert(err.message || 'Error toggling user status');
    }
  };

  if (loading) return <Loader text="Retrieving registered user accounts..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Manage User Accounts
          </h1>
          <p className="text-xs text-slate-500">
            Registered EV drivers, administrative roles, and account access permissions
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-xs"
          />
        </div>
      </div>

      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <th className="p-4">Driver Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4">Joined</th>
              <th className="p-4 text-right">Access Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {users.map((u) => (
              <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="p-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <img
                    src={u.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                    alt={u.name}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span>{u.name}</span>
                </td>
                <td className="p-4 text-slate-600 dark:text-slate-300 font-mono text-[11px]">{u.email}</td>
                <td className="p-4 text-slate-500">{u.phone || 'N/A'}</td>
                <td className="p-4">
                  <Badge variant={u.role === 'admin' ? 'purple' : 'neutral'} size="sm">
                    {u.role}
                  </Badge>
                </td>
                <td className="p-4">
                  <Badge variant={u.isVerified ? 'success' : 'danger'} size="sm" dot>
                    {u.isVerified ? 'Active' : 'Disabled'}
                  </Badge>
                </td>
                <td className="p-4 text-slate-400 text-[11px]">{formatDate(u.createdAt)}</td>
                <td className="p-4 text-right">
                  {u.role !== 'admin' && (
                    <button
                      onClick={() => handleToggle(u._id)}
                      className={`px-3 py-1 rounded-xl text-[11px] font-bold border transition-colors ${
                        u.isVerified
                          ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                          : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                      }`}
                    >
                      {u.isVerified ? 'Disable Account' : 'Enable Account'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
