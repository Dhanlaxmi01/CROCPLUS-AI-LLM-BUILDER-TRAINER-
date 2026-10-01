import React, { useState } from 'react';
import { 
  UserPlus
} from 'lucide-react';
import { RBACUser } from '../types';

type UserRole = 'Super Admin' | 'Lead ML Engineer' | 'Data Scientist' | 'Compliance Auditor' | 'Viewer';

interface RBACManagerProps {
  users: RBACUser[];
  onUpdateUserPermissions: (userId: string, permissionKey: string, val: boolean) => void;
  onAddUser: (user: RBACUser) => void;
}

export const RBACManager: React.FC<RBACManagerProps> = ({
  users,
  onUpdateUserPermissions,
  onAddUser,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('Data Scientist');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim() || !newName.trim()) return;

    const initials = newName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
    const newUser: RBACUser = {
      id: `usr-${Date.now().toString().slice(-4)}`,
      name: newName,
      email: newEmail,
      role: newRole,
      avatarInitials: initials,
      permissions: {
        canTrain: newRole === 'Super Admin' || newRole === 'Lead ML Engineer' || newRole === 'Data Scientist',
        canDeploy: newRole === 'Super Admin' || newRole === 'Lead ML Engineer',
        canModifyCluster: newRole === 'Super Admin' || newRole === 'Lead ML Engineer',
        canViewAuditLogs: true,
        canManageRoles: newRole === 'Super Admin',
      },
      lastActive: 'Just joined',
    };

    onAddUser(newUser);
    setNewName('');
    setNewEmail('');
    setShowAddModal(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
              Project Governance
            </span>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
              Role-Based Access Control (RBAC)
            </h1>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Enforce granular permissions for model pretraining, cluster modification, and production deployments.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Invite Team Member</span>
        </button>
      </div>

      {/* Permissions Table */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
            Active Team Members & Permission Matrix
          </h3>
          <span className="text-xs text-neutral-400">
            {users.length} Active Accounts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-800/60 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800 font-medium">
              <tr>
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4 text-center">Train Models</th>
                <th className="py-3 px-4 text-center">Deploy Endpoint</th>
                <th className="py-3 px-4 text-center">Modify Cluster</th>
                <th className="py-3 px-4 text-center">Audit Logs</th>
                <th className="py-3 px-4 text-center">Manage Roles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40 transition-colors">
                  {/* Member info */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-purple-700 text-white flex items-center justify-center font-bold text-xs shrink-0">
                        {user.avatarInitials}
                      </div>
                      <div>
                        <div className="font-semibold text-neutral-900 dark:text-white flex items-center gap-1.5">
                          <span>{user.name}</span>
                          {user.email === 'dhanlaxmihaldwani@gmail.com' && (
                            <span className="text-[9px] bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold px-1.5 py-0.2 rounded">
                              Owner
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-neutral-400">{user.email}</div>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 rounded-md text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                      {user.role}
                    </span>
                  </td>

                  {/* Permissions checkboxes / toggles */}
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      checked={user.permissions.canTrain}
                      disabled={user.role === 'Super Admin'}
                      onChange={(e) => onUpdateUserPermissions(user.id, 'canTrain', e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 accent-blue-600 cursor-pointer disabled:opacity-70"
                    />
                  </td>

                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      checked={user.permissions.canDeploy}
                      disabled={user.role === 'Super Admin'}
                      onChange={(e) => onUpdateUserPermissions(user.id, 'canDeploy', e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 accent-blue-600 cursor-pointer disabled:opacity-70"
                    />
                  </td>

                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      checked={user.permissions.canModifyCluster}
                      disabled={user.role === 'Super Admin'}
                      onChange={(e) => onUpdateUserPermissions(user.id, 'canModifyCluster', e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 accent-blue-600 cursor-pointer disabled:opacity-70"
                    />
                  </td>

                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      checked={user.permissions.canViewAuditLogs}
                      disabled={user.role === 'Super Admin'}
                      onChange={(e) => onUpdateUserPermissions(user.id, 'canViewAuditLogs', e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 accent-blue-600 cursor-pointer disabled:opacity-70"
                    />
                  </td>

                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      checked={user.permissions.canManageRoles}
                      disabled={user.role === 'Super Admin'}
                      onChange={(e) => onUpdateUserPermissions(user.id, 'canManageRoles', e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 accent-blue-600 cursor-pointer disabled:opacity-70"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form onSubmit={handleAddSubmit} className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">
              Add Team Member to CROCPLUS
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Alex Mercer"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Corporate Email
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="name@organization.com"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Assigned Role
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-xs"
                >
                  <option value="Lead ML Engineer">Lead ML Engineer</option>
                  <option value="Data Scientist">Data Scientist</option>
                  <option value="Compliance Auditor">Compliance Auditor</option>
                  <option value="Viewer">Viewer (Read-only)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-neutral-600 dark:text-neutral-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
              >
                Create Account
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
