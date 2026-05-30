import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { toast } from "react-hot-toast";
import { getTasks, updateTask } from "../../api/taskApi";
import { getUsers } from "../../api/userApi";
import { getCategories } from "../../api/categoryApi";
import { getUser } from "../../utils/auth";

export default function EditTask() {
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const user = getUser();
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "Pending",
    priority: "Low",
    dueDate: "",
    assignedTo: "",
    categoryId: "",
  });

  const [canEdit, setCanEdit] = useState(false);
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    fetchTask();
    if (user.role === "Admin") {
      fetchUsers();
    }
    fetchCategories();
  }, []);

  const fetchTask = async () => {
    try {
      const tasks = await getTasks();
      const task = tasks.find((t) => t.id === Number(id));

      if (!task) {
        toast.error("Task not found");
        navigate("/tasks");
        return;
      }

      setCanEdit(user.role === "Admin" || (user.role !== "Admin" && task.createdBy === Number(user.id)));

      setFormData({
        title: task.title || "",
        description: task.description || "",
        status: task.status || "Pending",
        priority: task.priority || "Low",
        dueDate: task.dueDate ? task.dueDate.slice(0, 16) : "",
        assignedTo: task.assignedTo || "",
        categoryId: task.categoryId || 1,
      });

      setMinDate(task.dueDate < new Date().toISOString() ? task.dueDate.slice(0, 16) : new Date().toISOString().slice(0, 16));

    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch task");
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch users");
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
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

      await updateTask(id, {
        ...formData,
        assignedTo: Number(formData.assignedTo),
        categoryId: Number(formData.categoryId),
      });
      toast.success("Task updated successfully");
      navigate("/tasks");
    } catch (error) {
      console.error(error);
      toast.error(error.response.data.message || "Failed to update task");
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
              {canEdit ? 'Edit' : 'View'} <span className="text-gradient">Task</span>
            </h1>
            <p className="text-slate-500 mt-2 font-medium">
              {canEdit
                ? "Modify requirements and track progress for this objective."
                : "This task is read-only. Only an Admin can edit it."
              }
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
          {/* Summary Card */}
          <div className="lg:col-span-1 glass p-8 rounded-[2.5rem] border-white/60">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Objective Snapshot</h3>

            <div className="space-y-6">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Status</p>
                <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-slate-100 text-slate-600`}>
                  {formData.status}
                </span>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Priority Level</p>
                <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${formData.priority === 'High' ? 'bg-accent/10 text-accent' : 'bg-amber-100 text-amber-600'
                  }`}>
                  {formData.priority}
                </span>
              </div>
              <div className="pt-6 border-t border-slate-100">
                <p className="text-sm font-medium text-slate-500 italic">"{formData.description}"</p>
              </div>
            </div>
          </div>

          {/* Form Section */}
          <div className="lg:col-span-2 bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Task Title Input */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Task Title</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Brief objective title"
                  value={formData.title}
                  onChange={handleChange}
                  disabled={!canEdit}
                  required
                  className="input-field"
                />
              </div>

              {/* Description Input */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Detailed Description</label>
                <textarea
                  name="description"
                  placeholder="Provide full context and requirements..."
                  value={formData.description}
                  onChange={handleChange}
                  required
                  disabled={!canEdit}
                  rows="4"
                  className="input-field resize-none"
                />
              </div>


              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Status Input */}
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Progress Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                    disabled={!canEdit}
                    className="input-field cursor-pointer appearance-none"
                  >
                    <option value="Pending">Pending</option>
                    <option value="InProgress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                {/* Priority Input */}
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Priority Level</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    required
                    disabled={!canEdit}
                    className="input-field cursor-pointer appearance-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              {/* Due Date Input */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Target Deadline</label>
                  <input
                    type="datetime-local"
                    name="dueDate"
                    min={minDate}
                    value={formData.dueDate}
                    onChange={handleChange}
                    className="input-field"
                    required
                    disabled={!canEdit}
                  />
                </div>

                {/* Assignee Input */}
                {user.role === "Admin" ? (
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Assignee</label>
                    <select
                      name="assignedTo"
                      value={formData.assignedTo}
                      onChange={handleChange}
                      required
                      disabled={!canEdit}
                      className="input-field cursor-pointer appearance-none"
                    >
                      <option value="">Select Resource</option>
                      {users.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  // Non-admin users can only change category, not assignee
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                    <select
                      name="categoryId"
                      value={formData.categoryId}
                      onChange={handleChange}
                      required
                      disabled={!canEdit}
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
                  {/* Category Input */}
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    required
                    disabled={!canEdit}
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

              <div className="pt-6 border-t border-slate-50 flex flex-col sm:flex-row gap-4">
                <button
                  type="button"
                  onClick={() => navigate("/tasks")}
                  disabled={!canEdit}
                  className="flex-1 py-2.5 px-6 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all border border-slate-100"
                >
                  Discard Changes
                </button>
                <button
                  type="submit"
                  disabled={loading || !canEdit}
                  className="flex-1 btn-primary py-2.5"
                >
                  {loading ? "Updating System..." : "Apply Updates"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}