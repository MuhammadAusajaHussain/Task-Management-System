import { Navigate } from "react-router-dom";
import { getUser } from "../utils/auth";

export default function AdminRoute({ children }) {
  const user = getUser();

  if (!user || user.role !== "Admin") {
    return <Navigate to="/login" replace />;
  }

  return children;
}