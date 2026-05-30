import { useEffect, useState } from "react";

import DashboardLayout from "../../components/layout/DashboardLayout";

import { toast } from "react-hot-toast";

import {
  getUsers,
  deleteUser,
} from "../../api/userApi";

export default function Users() {
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(false);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState(null);

  const fetchUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch users");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = (user) => {
    setDeleteConfirmUser(user);
  };

  const confirmDeleteUser = async () => {
    if (!deleteConfirmUser) return;

    setLoading(true);

    try {
      await deleteUser(deleteConfirmUser.id);

      toast.success("User deleted successfully");

      fetchUsers();
    } catch (error) {
      console.error(error);

      let errorMessage = "Failed to delete user";

      if (error.response?.data) {
        if (typeof error.response.data === "string") {
          errorMessage = error.response.data;
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
      setDeleteConfirmUser(null);
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-6">
        <div className="animate-in fade-in slide-in-from-left-4 duration-500">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            User <span className="text-gradient">Directory</span>
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            Manage permissions and roles for all system users.
          </p>
        </div>

        <button
          onClick={() => (window.location.href = "/users/create")}
          className="btn-primary flex items-center justify-center space-x-2 animate-in fade-in slide-in-from-right-4 duration-500"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6v1H2v-1a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
          </svg>
          <span>Add New User</span>
        </button>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 animate-in fade-in zoom-in-95 duration-500">
        {users.map((user, index) => (
          <div
            key={user.id}
            className="group glass p-8 rounded-[2.5rem] border-white/60 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 flex flex-col items-center text-center relative"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Top Badge */}
            <div className="absolute top-6 right-8">
              <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${user.role?.name === 'Admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                }`}>
                {user.role?.name || "Member"}
              </span>
            </div>

            {/* Avatar */}
            <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-tr from-primary/10 to-secondary/10 flex items-center justify-center text-primary font-black text-3xl mb-6 group-hover:scale-110 transition-transform duration-500">
              {user.name.charAt(0)}
            </div>

            {/* Info */}
            <div className="flex-1 w-full">
              <h2 className="text-2xl font-black text-slate-900 group-hover:text-primary transition-colors">
                {user.name}
              </h2>
              <p className="text-slate-500 font-medium text-sm mt-1">{user.email}</p>

              <div className="mt-6 pt-6 border-t border-slate-50 w-full flex items-center justify-center space-x-8">
                <div className="text-center">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Joined</p>
                  <p className="text-sm font-bold text-slate-700 mt-0.5">
                    {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</p>
                  <p className="text-sm font-bold text-emerald-500 mt-0.5">Active</p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-8 flex w-full gap-3">
              <button
                onClick={() => (window.location.href = `/users/edit/${user.id}`)}
                className="flex-1 py-3 bg-slate-50 text-slate-600 hover:bg-primary hover:text-white rounded-2xl transition-all font-bold text-xs border border-slate-100 flex items-center justify-center space-x-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Edit Profile</span>
              </button>

              <button
                onClick={() => handleDelete(user)}
                disabled={loading}
                className="px-4 py-3 bg-slate-50 text-slate-400 hover:bg-accent hover:text-white rounded-2xl transition-all border border-slate-100"
                title="Delete User"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {users.length === 0 && (
        <div className="p-20 text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-900">No users available</h3>
          <p className="text-slate-500 mt-2 font-medium">There are currently no other users registered in the system.</p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-200">
          {/* Backdrop */}
          <div
            className="absolute inset-0"
            onClick={() => setDeleteConfirmUser(null)}
          />

          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl border border-slate-100/50 relative z-10 animate-in zoom-in-95 duration-200 text-center">
            {/* Warning Icon */}
            <div className="w-16 h-16 rounded-[1.5rem] bg-rose-50 text-rose-500 flex items-center justify-center mb-6 mx-auto shadow-sm">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </div>

            <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-2">
              Delete User?
            </h3>

            <p className="text-slate-500 font-medium text-sm leading-relaxed mb-6">
              Are you sure you want to delete{" "}
              <span className="font-extrabold text-slate-800">
                "{deleteConfirmUser.name}"
              </span>
              ? This action cannot be undone and will permanently remove the user
              from the system.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmUser(null)}
                className="flex-1 py-3 px-6 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all border border-slate-100 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteUser}
                disabled={loading}
                className="flex-1 py-3 px-6 rounded-2xl font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/25 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
