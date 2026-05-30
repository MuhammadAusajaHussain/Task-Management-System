import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { toast } from "react-hot-toast";

import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  getTasks,
  deleteTask,
  completeTask,
} from "../../api/taskApi";
import { getUser } from "../../utils/auth";

export default function Tasks() {
  const [search, setSearch] = useState("");
  const [statusFilters, setStatusFilters] = useState([]);
  const [priorityFilters, setPriorityFilters] = useState([]);

  const [openStatusMenu, setOpenStatusMenu] = useState(false);
  const [openPriorityMenu, setOpenPriorityMenu] = useState(false);

  const user = getUser();
  const [tasks, setTasks] = useState([]);
  const [deleteConfirmTask, setDeleteConfirmTask] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (user) fetchTasks();
    if (!user) navigate("/auth/login");
  }, [user]);

  const fetchTasks = async () => {
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch tasks");
    }
  };

  const handleStatusToggle = (status) => {
    setStatusFilters((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  };

  const handlePriorityToggle = (priority) => {
    setPriorityFilters((prev) =>
      prev.includes(priority) ? prev.filter((p) => p !== priority) : [...prev, priority]
    );
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus = statusFilters.length > 0
      ? statusFilters.includes(task.status)
      : true;

    const matchesPriority = priorityFilters.length > 0
      ? priorityFilters.includes(task.priority)
      : true;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleDelete = (task) => {
    setDeleteConfirmTask(task);
  };

  const confirmDeleteTask = async () => {
    if (!deleteConfirmTask) return;

    try {
      await deleteTask(deleteConfirmTask.id);
      toast.success("Task deleted successfully");
      fetchTasks();
    } catch (error) {
      toast.error("Failed to delete task");
    } finally {
      setDeleteConfirmTask(null);
    }
  };

  const handleComplete = async (id) => {
    try {
      await completeTask(id);
      toast.success("Review requested! Admin has been notified.");
      fetchTasks();
    } catch (error) {
      console.error(error);
      let errorMessage = "Failed to complete task";

      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.errors) {
          // Handle ASP.NET Core validation errors
          errorMessage = Object.values(error.response.data.errors).flat().join(", ");
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      }

      toast.error(errorMessage);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-700";

      case "InProgress":
        return "bg-blue-100 text-blue-700";

      case "Completed":
        return "bg-green-100 text-green-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-6">
        <div className="animate-in fade-in slide-in-from-left-4 duration-500">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            System <span className="text-gradient">Tasks</span>
          </h1>
          <p className="text-slate-500 mt-2 font-medium flex items-center">
            <span className="w-2 h-2 bg-primary rounded-full mr-2 animate-pulse"></span>
            Total {filteredTasks.length} tasks matching your criteria.
          </p>
        </div>

        <button
          onClick={() => navigate("/tasks/create")}
          className="btn-primary flex items-center justify-center space-x-2 animate-in fade-in slide-in-from-right-4 duration-500"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          <span>Create New Task</span>
        </button>
      </div>

      {/* Filters */}
      <div className="relative z-10 bg-white/70 backdrop-blur-sm rounded-[2rem] shadow-sm border border-slate-100 p-6 mb-8 flex flex-col lg:flex-row gap-4 animate-in fade-in zoom-in-95 duration-500">
        <div className="relative flex-1 group">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-[1.25rem] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all font-medium"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 relative">
          {/* Status Filter Button & Dropdown */}
          <div className="relative z-30">
            <button
              onClick={() => { setOpenStatusMenu(!openStatusMenu); setOpenPriorityMenu(false); }}
              className="w-full sm:w-auto bg-slate-50 border border-slate-100 rounded-[1.25rem] px-5 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 hover:bg-white transition-all font-bold text-slate-600 text-sm flex items-center justify-between min-w-[150px] cursor-pointer"
            >
              <span>Status {statusFilters.length > 0 ? `(${statusFilters.length})` : ""}</span>
              <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 ml-2 text-slate-400 transition-transform duration-200 ${openStatusMenu ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {openStatusMenu && (
              <div className="absolute left-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 z-40 animate-in fade-in zoom-in-95 duration-150">
                <div className="space-y-3">
                  {[
                    { label: "Pending", value: "Pending" },
                    { label: "In Progress", value: "InProgress" },
                    { label: "Completed", value: "Completed" }
                  ].map((item) => (
                    <label key={item.value} className="flex items-center space-x-3 cursor-pointer group p-1 hover:bg-slate-50 rounded-xl transition-colors">
                      <input
                        type="checkbox"
                        checked={statusFilters.includes(item.value)}
                        onChange={() => handleStatusToggle(item.value)}
                        className="rounded-lg border-slate-300 text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                      />
                      <span className="text-sm font-bold text-slate-700 group-hover:text-primary transition-colors">{item.label}</span>
                    </label>
                  ))}
                </div>
                {statusFilters.length > 0 && (
                  <button
                    onClick={() => setStatusFilters([])}
                    className="w-full mt-3 pt-3 border-t border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Priority Filter Button & Dropdown */}
          <div className="relative z-30">
            <button
              onClick={() => { setOpenPriorityMenu(!openPriorityMenu); setOpenStatusMenu(false); }}
              className="w-full sm:w-auto bg-slate-50 border border-slate-100 rounded-[1.25rem] px-5 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 hover:bg-white transition-all font-bold text-slate-600 text-sm flex items-center justify-between min-w-[150px] cursor-pointer"
            >
              <span>Urgency {priorityFilters.length > 0 ? `(${priorityFilters.length})` : ""}</span>
              <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 ml-2 text-slate-400 transition-transform duration-200 ${openPriorityMenu ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {openPriorityMenu && (
              <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 z-40 animate-in fade-in zoom-in-95 duration-150">
                <div className="space-y-3">
                  {[
                    { label: "Low Urgency", value: "Low" },
                    { label: "Medium Urgency", value: "Medium" },
                    { label: "High Urgency", value: "High" }
                  ].map((item) => (
                    <label key={item.value} className="flex items-center space-x-3 cursor-pointer group p-1 hover:bg-slate-50 rounded-xl transition-colors">
                      <input
                        type="checkbox"
                        checked={priorityFilters.includes(item.value)}
                        onChange={() => handlePriorityToggle(item.value)}
                        className="rounded-lg border-slate-300 text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                      />
                      <span className="text-sm font-bold text-slate-700 group-hover:text-primary transition-colors">{item.label}</span>
                    </label>
                  ))}
                </div>
                {priorityFilters.length > 0 && (
                  <button
                    onClick={() => setPriorityFilters([])}
                    className="w-full mt-3 pt-3 border-t border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Overlay to close menus when clicking outside */}
        {(openStatusMenu || openPriorityMenu) && (
          <div className="fixed inset-0 z-20" onClick={() => { setOpenStatusMenu(false); setOpenPriorityMenu(false); }} />
        )}
      </div>

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredTasks.map((task, index) => (
          <div
            key={task.id}
            className="group glass p-8 rounded-[2.5rem] border-white/50 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1.5 transition-all duration-300 flex flex-col relative animate-in fade-in slide-in-from-bottom-4"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Priority Bar */}
            <div className={`absolute top-0 left-10 right-10 h-1 rounded-b-full 
              ${task.priority === 'High' ? 'bg-accent' : task.priority === 'Medium' ? 'bg-amber-400' : 'bg-emerald-400'
              }`}>
            </div>

            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${getStatusColor(task.status)}`}>
                    {task.status}
                  </span>
                  {task.category && (
                    <span className="px-3 py-1 bg-slate-50 text-slate-400 rounded-lg text-[9px] font-bold uppercase tracking-wider border border-slate-100">
                      {task.category.name}
                    </span>
                  )}
                </div>
              </div>

              <h2 className="text-xl font-black text-slate-900 leading-tight group-hover:text-primary transition-colors line-clamp-2" title={task.title}>
                {task.title}
              </h2>

              <p className="text-slate-500 mt-3 text-sm font-medium line-clamp-2">
                {task.description}
              </p>

              {/* Assignee Badge */}
              {user.role == "Admin" && <div className="mt-auto pt-5 flex items-center">
                <div className="w-full flex items-center space-x-2.5 bg-slate-50/50 py-1.5 pl-1 pr-4 rounded-full border border-slate-100/20 transition-colors hover:bg-slate-50 group/assignee" title={`Assigned to: ${task.assignedToUser?.name || 'Unassigned'}`}>
                  <div className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center text-[12px] font-black text-primary shadow-sm group-hover/assignee:scale-105 transition-transform">
                    {task.assignedToUser?.name?.charAt(0) || '?'}
                  </div>
                  <div className="flex flex-col justify-center">
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 leading-none mb-1 group-hover/assignee:text-primary/70 transition-colors">Assigned To</span>
                    <span className="text-xs font-bold text-slate-700 leading-none truncate max-w-[150px]">{task.assignedToUser?.name || 'Unassigned'}</span>
                  </div>
                </div>
              </div>}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Due Date</p>
                <p className="text-sm font-bold text-slate-700 mt-0.5 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : "Flexible"}
                </p>
              </div>

              <div className="flex space-x-2">
                {(() => {
                  const isCreatedByAdmin = task.createdByUser?.role?.name === 'Admin';
                  const canEdit = user?.role === 'Admin' || (user?.role !== 'Admin' && task.createdBy === Number(user?.id));
                  const canDelete = canEdit; // Same logic for delete as edit
                  const canComplete = user?.role !== 'Admin' && isCreatedByAdmin && task.status !== 'Completed';

                  return (
                    <>
                      {canComplete && (
                        <button
                          onClick={() => handleComplete(task.id)}
                          className="p-3 bg-emerald-50 text-emerald-500 hover:bg-emerald-500 hover:text-white rounded-2xl transition-all shadow-sm border border-emerald-100"
                          title="Mark as Complete"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </button>
                      )}
                      <button
                        onClick={() => navigate(`/tasks/edit/${task.id}`)}
                        className={`p-3 rounded-2xl transition-all shadow-sm border bg-slate-50 text-slate-400 hover:bg-primary hover:text-white border-slate-100 cursor-pointer`}
                        title={!canEdit && isCreatedByAdmin ? "View Task" : "Edit Task"}
                      >
                        {canEdit ? (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 8.024 5 12 5c3.976 0 8.268 2.943 9.542 7-1.274 4.057-5.566 7-9.542 7-3.976 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>

                      <button
                        onClick={() => canDelete && handleDelete(task)}
                        className={`p-3 rounded-2xl transition-all shadow-sm border ${canDelete
                          ? 'bg-slate-50 text-slate-400 hover:bg-accent hover:text-white border-slate-100 cursor-pointer'
                          : 'bg-slate-50 text-slate-200 border-slate-50 cursor-not-allowed'
                          }`}
                        title={!canDelete && isCreatedByAdmin ? "Task created by Admin, cannot be deleted" : "Delete Task"}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {
        filteredTasks.length === 0 && (
          <div className="bg-white p-20 rounded-[3rem] shadow-sm border border-slate-100 text-center flex flex-col items-center animate-in fade-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">
              No tasks found
            </h2>
            <p className="text-slate-500 mt-3 font-medium max-w-sm">
              Try adjusting your filters or search query, or create a brand new task to get things moving.
            </p>
            <button
              onClick={() => navigate("/tasks/create")}
              className="btn-primary mt-8"
            >
              Start Fresh
            </button>
          </div>
        )
      }

      {/* Delete Confirmation Modal */}
      {deleteConfirmTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-200">
          {/* Backdrop click close */}
          <div className="absolute inset-0" onClick={() => setDeleteConfirmTask(null)} />
          
          <div className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl border border-slate-100/50 relative z-10 animate-in zoom-in-95 duration-200 text-center">
            {/* Warning Icon */}
            <div className="w-16 h-16 rounded-[1.5rem] bg-rose-50 text-rose-500 flex items-center justify-center mb-6 mx-auto shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            
            <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-2">
              Delete Task?
            </h3>
            
            <p className="text-slate-500 font-medium text-sm leading-relaxed mb-6">
              Are you sure you want to delete <span className="font-extrabold text-slate-800">"{deleteConfirmTask.title}"</span>? This action cannot be undone and will permanently remove it from the system.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmTask(null)}
                className="flex-1 py-3 px-6 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all border border-slate-100 cursor-pointer"
              >
                Keep Task
              </button>
              <button
                type="button"
                onClick={confirmDeleteTask}
                className="flex-1 py-3 px-6 rounded-2xl font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/25 transition-all cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
