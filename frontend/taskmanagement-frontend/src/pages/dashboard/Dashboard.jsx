import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import DashboardLayout from "../../components/layout/DashboardLayout";

import { getTasks } from "../../api/taskApi";
import { getActivities } from "../../api/activityApi";
import { getUser } from "../../utils/auth";

export default function Dashboard() {
  const user = getUser();
  const [stats, setStats] = useState({
    pending: 0,
    inProgress: 0,
    completed: 0,
    total: 0,
    completionRate: 0,
  });
  const [notifications, setNotifications] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [role, setRole] = useState("");
  const [selectedRange, setSelectedRange] = useState("All");

  const fetchNotifications = async () => {
    const data = await getActivities();
    setNotifications(data);
  };

  const fetchStats = async () => {
    try {
      const tasks = await getTasks();
      const now = new Date();

      const filteredTasks = tasks.filter(task => {
        if (selectedRange === "All") return true;

        const taskDate = new Date(task.createdAt);
        if (selectedRange === "Today") {
          return taskDate.toDateString() === now.toDateString();
        } else if (selectedRange === "Week") {
          const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return taskDate >= oneWeekAgo;
        } else if (selectedRange === "Month") {
          const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          return taskDate >= oneMonthAgo;
        }
        return true;
      });

      const pending = filteredTasks.filter(t => t.status === "Pending").length;
      const inProgress = filteredTasks.filter(t => t.status === "InProgress").length;
      const completed = filteredTasks.filter(t => t.status === "Completed").length;
      const total = filteredTasks.length;

      setStats({
        pending,
        inProgress,
        completed,
        total,
        completionRate: total > 0 ? (completed / total) * 100 : 0
      });

      // Keep recent 5 tasks for the UI
      setRecentTasks(filteredTasks.slice(0, 5));
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchNotifications();
    if (user) {
      setRole(user.role);
    }
  }, [selectedRange]);
  return (
    <DashboardLayout>
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div className="animate-in fade-in slide-in-from-left-4 duration-500">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            Hello, <span className="text-gradient capitalize">{user.name.split(' ')[0]}</span>
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            {role === "Admin"
              ? `Here's what's happening across the entire system ${selectedRange === "All" ? "over all time" : selectedRange.toLowerCase()}.`
              : `Here's an overview of your progress and tasks ${selectedRange === "All" ? "over all time" : selectedRange.toLowerCase()}.`}
          </p>
        </div>

        <div className="flex items-center space-x-3 bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-right-4 duration-500">
          <button
            onClick={() => setSelectedRange("All")}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${selectedRange === "All" ? "bg-slate-50 text-slate-600 shadow-sm" : "text-slate-400 hover:bg-slate-50"}`}
          >
            All
          </button>
          <button
            onClick={() => setSelectedRange("Today")}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${selectedRange === "Today" ? "bg-slate-50 text-slate-600 shadow-sm" : "text-slate-400 hover:bg-slate-50"}`}
          >
            Today
          </button>
          <button
            onClick={() => setSelectedRange("Week")}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${selectedRange === "Week" ? "bg-slate-50 text-slate-600 shadow-sm" : "text-slate-400 hover:bg-slate-50"}`}
          >
            Week
          </button>
          <button
            onClick={() => setSelectedRange("Month")}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${selectedRange === "Month" ? "bg-slate-50 text-slate-600 shadow-sm" : "text-slate-400 hover:bg-slate-50"}`}
          >
            Month
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Tasks */}
        <div className="glass p-6 rounded-[2rem] border-white/60 hover:scale-[1.02] transition-transform duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total</span>
          </div>
          <h3 className="text-slate-500 font-bold text-sm">Total Tasks</h3>
          <p className="text-4xl font-black text-slate-900 mt-1">{stats.total}</p>
        </div>

        {/* Pending */}
        <div className="glass p-6 rounded-[2rem] border-white/60 hover:scale-[1.02] transition-transform duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending</span>
          </div>
          <h3 className="text-slate-500 font-bold text-sm">Awaiting Action</h3>
          <p className="text-4xl font-black text-slate-900 mt-1">{stats.pending}</p>
        </div>

        {/* In Progress */}
        <div className="glass p-6 rounded-[2rem] border-white/60 hover:scale-[1.02] transition-transform duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active</span>
          </div>
          <h3 className="text-slate-500 font-bold text-sm">In Progress</h3>
          <p className="text-4xl font-black text-slate-900 mt-1">{stats.inProgress}</p>
        </div>

        {/* Completed */}
        <div className="glass p-6 rounded-[2rem] border-white/60 hover:scale-[1.02] transition-transform duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Done</span>
          </div>
          <h3 className="text-slate-500 font-bold text-sm">Completed</h3>
          <p className="text-4xl font-black text-slate-900 mt-1">{stats.completed}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">
        {/* Recent Activity Logs (Admin) or Recent Tasks (User) */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 h-full">
          {role === "Admin" ? (
            <>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-extrabold text-slate-900">Recent Activity</h2>
                <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-lg">Live Feed</span>
              </div>

              <div className="space-y-6 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
                {notifications.map((notification) => {
                  const content = (
                    <>
                      <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform duration-300 shadow-sm border border-slate-100 shrink-0">
                        {notification.icon}
                      </div>
                      <div className="flex-1 border-b border-slate-50 pb-6 group-last:border-none group-last:pb-0">
                        <p className="text-sm font-bold text-slate-800 group-hover:text-primary transition-colors">{notification.message}</p>
                        <p className="text-xs font-medium text-slate-400 mt-1">{new Date(notification.timestamp).toLocaleString()}</p>
                      </div>
                    </>
                  );

                  let linkTo = "";
                  if (notification.activityType === "DeadlineExceeded" && notification.taskId != null) {
                    linkTo = `/tasks/edit/${notification.taskId}`;
                  }
                  else if (notification.activityType === "UserRegistration" && notification.userId != null) {
                    linkTo = `/users/edit/${notification.userId}`;
                  }
                  else if (notification.activityType === "TaskReviewRequested" && notification.taskId != null) {
                    linkTo = `/tasks/edit/${notification.taskId}`;
                  }
                  else if (notification.activityType === "TaskAdded" && notification.taskId != null) {
                    linkTo = `/tasks/edit/${notification.taskId}`;
                  }
                  else {
                    linkTo = null;
                  }

                  return linkTo ? (
                    <Link
                      key={notification.id}
                      to={linkTo}
                      className="flex items-start space-x-4 group block hover:bg-slate-50/60 p-3 rounded-2xl transition-all"
                    >
                      {content}
                    </Link>
                  ) : (
                    <div key={notification.id} className="flex items-start space-x-4 group p-3">
                      {content}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-extrabold text-slate-900">Your Recent Tasks</h2>
                <button
                  onClick={() => window.location.href = '/tasks'}
                  className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="space-y-4">
                {recentTasks.length > 0 ? (
                  recentTasks.map((task) => (
                    <div key={task.id} className="p-5 rounded-2xl border border-slate-50 bg-slate-50/50 hover:bg-white hover:border-primary/20 hover:shadow-md transition-all group flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-slate-800 group-hover:text-primary transition-colors">{task.title}</h3>
                        <p className="text-xs text-slate-400 font-medium mt-1">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No deadline'}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${task.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' :
                        task.status === 'InProgress' ? 'bg-blue-100 text-blue-600' : 'bg-amber-100 text-amber-600'
                        }`}>
                        {task.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="py-20 text-center flex flex-col items-center">
                    <p className="text-slate-400 font-medium italic">No tasks found for this period.</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Completion Progress */}
        <div className="lg:col-span-1 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <h2 className="text-xl font-extrabold text-slate-900 mb-6">Efficiency</h2>

          <div className="flex flex-col items-center justify-center py-4">
            <div className="relative w-40 h-40 flex items-center justify-center mb-6">
              <svg className="w-full h-full -rotate-90">
                <circle cx="80" cy="80" r="70" className="stroke-slate-100 fill-none" strokeWidth="12" />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  className="stroke-primary fill-none transition-all duration-1000 ease-out"
                  strokeWidth="12"
                  strokeDasharray={440}
                  strokeDashoffset={440 - (440 * stats.completionRate) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-black text-slate-900">{Math.round(stats.completionRate)}%</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Done</span>
              </div>
            </div>

            <p className="text-center text-slate-500 font-medium text-sm px-4">
              You've completed <span className="text-primary font-bold">{stats.completed}</span> out of <span className="font-bold text-slate-900">{stats.total}</span> tasks assigned for this period.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
