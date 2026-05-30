import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { createTask } from "../../api/taskApi";
import { getUsers } from "../../api/userApi";
import { getUser } from "../../utils/auth";
import { getCategories } from "../../api/categoryApi";
import { toast } from "react-hot-toast";

export default function CreateTask() {
  const user = getUser();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "Pending",
    priority: "Medium",
    dueDate: "",
    assignedTo: "",
    categoryId: "",
  });

  useEffect(() => {
    if (user.role === "Admin") {
      fetchUsers();
    } else {
      setFormData(prev => ({ ...prev, assignedTo: user.id }));
    }
    fetchCategories();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
      if (data.length > 0) {
        setFormData((prev) => ({
          ...prev,
          assignedTo: user.role == "Admin" ? data[0].id : user.id,
        }));
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch users");
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
      if (data.length > 0) {
        setFormData((prev) => ({
          ...prev,
          categoryId: data[0].id,
        }));
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch categories");
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    setLoading(true);
    e.preventDefault();




    try {
      if (new Date(formData.dueDate) < new Date()) {
        toast.error("Due date cannot be in the past");
        setLoading(false);
        return;
      }
      await createTask({
        ...formData,
        assignedTo: Number(formData.assignedTo),
        categoryId: Number(formData.categoryId),
      });

      toast.success("Task created successfully");
      navigate("/tasks");
    } catch (error) {
      console.error(error);
      toast.error("Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  // const minDate = new Date().toISOString().slice(0, 16);

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10 animate-in fade-in slide-in-from-left-4 duration-500">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
              Create <span className="text-gradient">New Task</span>
            </h1>
            <p className="text-slate-500 mt-2 font-medium">
              Define a new objective and assign it to your team resources.
            </p>
          </div>
          <button
            onClick={() => navigate("/tasks")}
            className="p-3 bg-white text-slate-400 hover:text-primary rounded-2xl border border-slate-100 shadow-sm transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in zoom-in-95 duration-500">
          {/* Info Card */}
          <div className="lg:col-span-1 glass p-8 rounded-[2.5rem] flex flex-col items-center text-center border-white/60">
            <div className="w-20 h-20 rounded-[1.5rem] bg-slate-50 flex items-center justify-center text-slate-300 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h2 className="text-xl font-black text-slate-900">Task Blueprint</h2>
            <p className="text-slate-500 font-medium text-sm mt-2 leading-relaxed">
              Provide clear instructions and deadlines to ensure successful execution.
            </p>
          </div>

          {/* Form Section */}
          <div className="lg:col-span-2 bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Task Title</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Brief objective title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="input-field"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Detailed Description</label>
                <textarea
                  name="description"
                  placeholder="Provide full context and requirements..."
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  required
                  className="input-field resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Initial Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                    className="input-field cursor-pointer appearance-none"
                  >
                    <option value="InProgress" selected>In Progress</option>
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Priority Level</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    required
                    className="input-field cursor-pointer appearance-none"
                  >
                    <option value="Low" selected>Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Due Date</label>
                  <input
                    type="datetime-local"
                    name="dueDate"
                    // min={minDate}
                    value={formData.dueDate}
                    onChange={handleChange}
                    required
                    className="input-field"
                  />
                </div>
                {user.role === "Admin" ? (
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Assign To</label>
                    <select
                      name="assignedTo"
                      value={formData.assignedTo}
                      onChange={handleChange}
                      required
                      className="input-field cursor-pointer appearance-none"
                    >
                      <option value="">Select User</option>
                      {users.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                    <select
                      name="categoryId"
                      value={formData.categoryId}
                      onChange={handleChange}
                      required
                      className="input-field cursor-pointer appearance-none"
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {user.role === "Admin" && (
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    required
                    className="input-field cursor-pointer appearance-none"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-6 border-t border-slate-50 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/tasks")}
                  className="flex-1 py-3.5 px-6 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all border border-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-[2] btn-primary"
                >
                  {loading ? "Creating..." : "Launch Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}