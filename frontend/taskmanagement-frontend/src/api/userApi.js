import API from "./axios";

export const getUsers = async () => {
  const response = await API.get("/user");
  return response.data;
};

export const getProfile = async () => {
  const response = await API.get("/user/profile");
  return response.data;
};

export const updateProfile = async (data) => {
  const response = await API.put("/user/profile", data);
  return response.data;
};

export const createUser = async (data) => {
  const response = await API.post("/user", data);
  return response.data;
};

export const updateUser = async (id, data) => {
  const response = await API.put(`/user/${id}`, data);
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await API.delete(`/user/${id}`);
  return response.data;
};