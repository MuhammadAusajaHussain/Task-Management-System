import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { getUsers, updateUser } from "../../api/userApi";
import { getRoles } from "../../api/roleApi";

export default function EditUser() {
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [roles, setRoles] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    roleId: "",
    password: "",
  });

  const fetchRoles = async () => {
    try {
      const data = await getRoles();
      setRoles(data);
    } catch (error) {
      toast.error("Failed to fetch roles");
    }
  };

  const fetchUser = async () => {
    try {
      const users = await getUsers();
      const user = users.find((u) => u.id === Number(id));

      if (!user) {
        toast.error("User not found");
        navigate("/users");
        return;
      }

      setFormData({
        name: user.name,
        email: user.email,
        roleId: user.roleId,
        password: "",
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch user");
    }
  };

  useEffect(() => {
    fetchUser();
    fetchRoles();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]:
        e.target.name === "roleId" ? Number(e.target.value) : e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    setLoading(true);
    e.preventDefault();

    try {
      const submissionData = { ...formData };
      if (!submissionData.password) {
        delete submissionData.password;
      }

      await updateUser(id, submissionData);
      toast.success("User updated successfully");
      navigate("/users");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10 animate-in fade-in slide-in-from-left-4 duration-500">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
              Edit <span className="text-gradient">Member</span>
            </h1>
            <p className="text-slate-500 mt-2 font-medium">
              Update account details and access permissions for this user.
            </p>
          </div>
          <button
            onClick={() => navigate("/users")}
            className="p-3 bg-white text-slate-400 hover:text-primary rounded-2xl border border-slate-100 shadow-sm transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in zoom-in-95 duration-500">
          {/* Preview Card */}
          <div className="lg:col-span-1 glass p-8 rounded-[2.5rem] flex flex-col items-center text-center border-white/60">
            <div className="w-20 h-20 rounded-[1.5rem] bg-gradient-to-tr from-primary/10 to-secondary/10 flex items-center justify-center text-primary font-black text-2xl mb-4">
              {formData.name?.charAt(0) || '?'}
            </div>
            <h2 className="text-xl font-black text-slate-900 line-clamp-1">{formData.name || 'Member'}</h2>
            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1">ID: #{id}</p>

            <div className="mt-6 pt-6 border-t border-slate-100 w-full">
              <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 text-slate-600`}>
                {roles.find(r => r.id === formData.roleId)?.name || 'Member'}
              </span>
            </div>
          </div>

          {/* Form Section */}
          <div className="lg:col-span-2 bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="input-field"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Access Role</label>
                  <select
                    name="roleId"
                    value={formData.roleId}
                    onChange={handleChange}
                    className="input-field cursor-pointer appearance-none"
                    required
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.25rem' }}
                  >
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">New Password</label>
                  <input
                    type="password"
                    name="password"
                    placeholder="Optional"
                    value={formData.password}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-50 flex flex-col sm:flex-row gap-4">
                <button
                  type="button"
                  onClick={() => navigate("/users")}
                  className="flex-1 py-2.5 px-6 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all border border-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 btn-primary py-2.5"
                >
                  {loading ? "Saving Changes..." : "Update Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}