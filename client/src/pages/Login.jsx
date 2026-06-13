import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";

const Login = () => {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", form);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      window.location.href = "/dashboard";
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#050505",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "30px",
      }}
    >
      <motion.div
        initial={{ opacity: 0, x: -80 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        style={{ width: "50%", padding: "40px" }}
      >
        <h1 style={{ fontSize: "55px", lineHeight: "1.1", marginBottom: "20px" }}>
          Build Your Resume <br /> With AI
        </h1>

        <p style={{ color: "#b3b3b3", fontSize: "18px", maxWidth: "500px" }}>
          Create professional, ATS-friendly resumes with live preview,
          smart templates, and AI-powered resume content suggestions.
        </p>
      </motion.div>

      <motion.form
        onSubmit={handleLogin}
        initial={{ opacity: 0, x: 80 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        style={{
          width: "380px",
          background: "#111",
          padding: "35px",
          borderRadius: "20px",
          boxShadow: "0 0 30px rgba(123,47,247,0.4)",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "25px" }}>Login</h2>

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          onChange={handleChange}
          style={{
            width: "100%",
            padding: "14px",
            marginBottom: "15px",
            borderRadius: "10px",
            border: "1px solid #333",
            background: "#1a1a1a",
            color: "white",
          }}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
          style={{
            width: "100%",
            padding: "14px",
            marginBottom: "20px",
            borderRadius: "10px",
            border: "1px solid #333",
            background: "#1a1a1a",
            color: "white",
          }}
        />

        <button
          style={{
            width: "100%",
            padding: "15px",
            border: "none",
            borderRadius: "30px",
            background: "linear-gradient(90deg,#7b2ff7,#f107a3)",
            color: "white",
            fontWeight: "bold",
            fontSize: "16px",
            cursor: "pointer",
          }}
        >
          Login
        </button>

        <p style={{ textAlign: "center", marginTop: "18px", color: "#aaa" }}>
          New user?{" "}
          <Link to="/register" style={{ color: "#f107a3", fontWeight: "bold" }}>
            Create Account
          </Link>
        </p>
      </motion.form>
    </div>
  );
};

export default Login;