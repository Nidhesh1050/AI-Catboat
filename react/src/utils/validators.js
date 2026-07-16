export const isEmail = (email) => /\S+@\S+\.\S+/.test(email);

export const isStrongPassword = (password) => typeof password === "string" && password.length >= 8;

export const isMobile = (value) => /^\d{10,15}$/.test(String(value || "").trim());
