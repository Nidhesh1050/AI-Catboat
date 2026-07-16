import React, { useState } from "react";

const Register = ({ onNext }) => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      //const res = await fetch("http://localhost:3000/register", {
        const res = await fetch("https://ai-catboat.onrender.com/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();

      if (data.saveItem) {
        alert("Register Success ✅");

        // 🔥 userId save karo
        localStorage.setItem("userId", data.saveItem._id);

        onNext(); // next screen (character)
      } else {
        alert(data.message);
      }

    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Register</h2>

      <form onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Name"
          onChange={handleChange}
        /><br />

        <input
          name="email"
          placeholder="Email"
          onChange={handleChange}
        /><br />

        <input
          name="mobile"
          placeholder="Mobile"
          onChange={handleChange}
        /><br />

        <input
          name="password"
          type="password"
          placeholder="Password"
          onChange={handleChange}
        /><br />

        <input
          name="confirmPassword"
          type="password"
          placeholder="Confirm Password"
          onChange={handleChange}
        /><br />

        <button type="submit">Register</button>
      </form>
    </div>
  );
};

export default Register;