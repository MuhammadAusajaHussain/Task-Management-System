import API from "./axios";

export const getTasks = async () => {
  const response = await API.get("/task");
  return response.data;
};

export const getTaskStats = async () => {
  const response = await API.get("/task/stats");
  return response.data;
};

export const createTask = async (data) => {
  const response = await API.post("/task", data);
  return response.data;
};

export const updateTask = async (id, data) => {
  const response = await API.put(`/task/${id}`, data);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await API.delete(`/task/${id}`);
  return response.data;
};

export const getTaskById = async (id) => {
  const response = await API.get(`/task/${id}`);
  return response.data;
};

export const completeTask = async (id) => {
  const response = await API.post(`/task/${id}/complete`);
  return response.data;
};