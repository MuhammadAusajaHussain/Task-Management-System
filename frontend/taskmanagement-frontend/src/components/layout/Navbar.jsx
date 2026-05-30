import { useState, useEffect } from "react";
import { getUser } from "../../utils/auth";
import { getRecentActivities } from "../../api/activityApi";
import { useLocation, Link } from "react-router-dom";

export default function Navbar() {
  const user = getUser();
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user.role === "Admin") {
      fetchNotifications();
    }
  }, [user.role]);

  const fetchNotifications = async () => {
    const data = await getRecentActivities();
    setNotifications(data);
  };

  const timeAgo = (date) => {
    // Ensure the date is treated as UTC by appending 'Z' if missing
    const dateToParse = date.endsWith("Z") ? date : date + "Z";
    const seconds = Math.floor((new Date() - new Date(dateToParse)) / 1000);

    // Fallback for negative results (due to slight clock drifts)
    if (seconds < 0) return "just now";

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return "just now";
  };


  const getPageDetails = () => {
    const path = location.pathname;
    if (path === "/") return { title: "Dashboard", subtitle: "Overview" };
    if (path.startsWith("/tasks")) return { title: "Tasks", subtitle: "Management" };
    if (path.startsWith("/users")) return { title: "Users", subtitle: "Directory" };
    if (path.startsWith("/profile")) return { title: "Profile", subtitle: "Account Settings" };
    return { title: "System", subtitle: "TaskFlow" };
  };

  const { title, subtitle } = getPageDetails();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/60 bg-white/80 px-6 backdrop-blur-md lg:h-20">
      <div className="flex items-center">
        <h2 className="text-xl font-bold text-slate-800 tracking-tight lg:text-2xl">
          {title} <span className="text-slate-400 font-medium ml-2 text-sm lg:text-base">/ {subtitle}</span>
        </h2>
      </div>

      <div className="flex items-center space-x-4 relative">
        {user.role === "Admin" && (<button
          onClick={() => setShowNotifications(!showNotifications)}
          className={`relative p-2 transition-all duration-300 rounded-xl ${showNotifications ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:text-primary hover:bg-slate-50'}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span className="absolute top-2 right-2 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
          </span>
        </button>)}

        {/* Notifications Dropdown */}
        {showNotifications && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setShowNotifications(false)}
            />
            <div className="absolute top-full right-0 mt-4 w-80 glass p-6 rounded-[2rem] shadow-2xl border-white/60 z-50 animate-in fade-in zoom-in-95 duration-200">
              <h3 className="text-sm font-black text-slate-900 mb-4 uppercase tracking-widest">Recent Activity</h3>
              <div className="space-y-4 overflow-y-auto h-64 scrollbar-thin">
                {notifications.map((n) => {
                  const content = (
                    <>
                      <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center text-lg shrink-0">
                        {n.icon}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-primary transition-colors">{n.message}</p>
                        <p className="text-[10px] font-medium text-slate-400 mt-1">{timeAgo(n.timestamp)}</p>
                      </div>
                    </>
                  );

                  const linkTo = n.taskId
                    ? `/tasks/edit/${n.taskId}`
                    : n.userId
                      ? `/users/edit/${n.userId}`
                      : null;

                  return linkTo ? (
                    <Link
                      key={n.id}
                      to={linkTo}
                      onClick={() => setShowNotifications(false)}
                      className="flex items-start space-x-3 p-3 rounded-2xl hover:bg-slate-50/80 transition-colors group block"
                    >
                      {content}
                    </Link>
                  ) : (
                    <div key={n.id} className="flex items-start space-x-3 p-3 rounded-2xl hover:bg-slate-50/50 transition-colors group">
                      {content}
                    </div>
                  );
                })}
              </div>
              <Link to="/dashboard">
                <button className="w-full mt-6 py-3 text-xs font-black text-primary uppercase tracking-widest hover:bg-primary/5 rounded-xl transition-all">View All Activity</button>
              </Link>
            </div>
          </>
        )}

        <div className="h-8 w-px bg-slate-200 mx-2"></div>

        <Link to="/profile" className="flex items-center space-x-3 group cursor-pointer hover:opacity-80 transition-all">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-800 group-hover:text-primary transition-colors">{user?.name || "User"}</p>
            <p className="text-xs font-medium text-slate-400 capitalize">{user?.role || "Member"}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary/20 to-secondary/20 border-2 border-white shadow-sm flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform">
            <span className="text-primary font-bold text-sm">{user?.name?.charAt(0) || "U"}</span>
          </div>
        </Link>
      </div>
    </header>
  );
}