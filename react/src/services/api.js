import http from "./http";

const extract = (response) => response.data;

export const authApi = {
  register: (payload) => http.post("/register", payload).then(extract),
  login: (payload) => http.post("/login", payload).then(extract),
  logout: () => http.post("/logout").then(extract),
  forgotPassword: (payload) => http.post("/forgot-password", payload).then(extract),
  verifyOtp: (payload) => http.post("/verify-forgot-password-otp", payload).then(extract),
  resetPassword: (payload) => http.post("/reset-password", payload).then(extract),
  refreshToken: () => http.post("/refresh-token").then(extract)
};

export const userApi = {
  getUsers: (id = "") => http.get("/", { params: id ? { _id: id } : {} }).then(extract),
  updateUser: (id, payload) => http.put("/updatedata", payload, { params: { _id: id } }).then(extract),
  deleteUser: (id) => http.delete("/deleteuser", { params: { _id: id } }).then(extract),
  uploadProfile: (formData) =>
    http.post("/profile", formData, { headers: { "Content-Type": "multipart/form-data" } }).then(extract)
};

export const characterApi = {
  getCharacters: () => http.get("/character").then(extract),
  selectCharacter: (payload) => http.post("/select-character", payload).then(extract)
};

export const conversationApi = {
  createConversation: (payload) => http.post("/conversation", payload).then(extract),
  getConversations: (userId) => http.get("/conversation", { params: { userId } }).then(extract),
  deleteConversation: (conversationId) =>
    http.delete("/conversation-delete", { params: { conversationId } }).then(extract)
};

export const chatApi = {
  sendMessage: (payload) => http.post("/chat", payload).then(extract),
  getHistory: (conversationId) => http.get("/chat-history", { params: { conversationId } }).then(extract)
};