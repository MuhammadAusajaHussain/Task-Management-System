import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { getProfile, updateProfile } from "../../api/userApi";
import { toast } from "react-hot-toast";

export default function Profile() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await getProfile();

      setFormData({
        name: data.name,
        email: data.email,
        password: "",
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Create a copy of formData for submission
      const submissionData = { ...formData };

      // If password is empty, remove it from submission to avoid overwriting with empty string
      if (!submissionData.password) {
        delete submissionData.password;
      }

      await updateProfile(submissionData);

      toast.success("Profile updated successfully");

      // Clear password field after success
      setFormData(prev => ({ ...prev, password: "" }));
    } catch (error) {
      console.error(error);
      toast.error("Failed to update profile");
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center text-slate-600 text-lg">
          Loading profile...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-10 animate-in fade-in slide-in-from-left-4 duration-500">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            Account <span className="text-gradient">Settings</span>
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            Manage your personal profile and account credentials.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch animate-in fade-in zoom-in-95 duration-500">
          {/* Profile Preview Card */}
          <div className="lg:col-span-1 glass p-8 rounded-[2.5rem] flex flex-col items-center text-center border-white/60 h-full">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-primary to-secondary p-1 mb-4 shadow-xl">
              <div className="w-full h-full bg-white rounded-[1.25rem] flex items-center justify-center text-primary font-black text-3xl uppercase">
                {formData.name.charAt(0)}
              </div>
            </div>
            <h2 className="text-xl font-black text-slate-900 line-clamp-1">{formData.name}</h2>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Authorized User</p>

            <div className="mt-8 pt-8 border-t border-slate-100 w-full space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-medium">Status</span>
                <span className="flex items-center text-emerald-500 font-bold">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></span>
                  Active
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-medium">Security</span>
                <span className="text-slate-700 font-bold">Encrypted</span>
              </div>
            </div>
          </div>

          {/* Form Section */}
          <div className="lg:col-span-2 bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col">
            <form onSubmit={handleSubmit} className="space-y-8 flex-1 flex flex-col">
              <div className="space-y-6 flex-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your Name"
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="your@email.com"
                      className="input-field"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">New Security Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Leave blank to keep current password"
                    className="input-field"
                  />
                  <p className="text-[10px] text-slate-400 font-medium ml-1">Use at least 8 characters with a mix of letters and numbers.</p>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-50 flex justify-end mt-auto">
                <button
                  type="submit"
                  className="btn-primary px-10"
                >
                  Save Account Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}