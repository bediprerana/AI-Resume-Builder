import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useParams } from "react-router-dom";
import API from "../api";

const Dashboard = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const [resumes, setResumes] = useState([]);
  const { id } = useParams();
const isEditMode = Boolean(id);

  const fetchResumes = async () => {
    try {
      const res = await API.get("/resumes");
      setResumes(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const deleteResume = async (id) => {
    try {
      await API.delete(`/resumes/${id}`);
      setResumes(resumes.filter((resume) => resume._id !== id));
    } catch (error) {
      console.log(error);
    }
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f0f0f",
        color: "white",
        padding: "30px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={logout}
          style={{
            padding: "10px 20px",
            background: "#ff4d4d",
            border: "none",
            borderRadius: "8px",
            color: "white",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginTop: "80px",
        }}
      >
        <motion.h1
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          style={{
            fontSize: "4rem",
            fontWeight: "bold",
            marginBottom: "10px",
            textAlign: "center",
          }}
        >
          AI RESUME BUILDER
        </motion.h1>

        <h3 style={{ color: "#b3b3b3", marginBottom: "15px" }}>
          Welcome, {user?.name} 👋
        </h3>

        <p style={{ color: "#888", marginBottom: "35px" }}>
          Build ATS-Friendly Resumes Powered by AI
        </p>

       <button
  onClick={() =>
    (window.location.href = "/create-resume")
  }
  style={{
    width: "430px",
    padding: "18px",
    fontSize: "20px",
    fontWeight: "bold",
    border: "none",
    borderRadius: "50px",
    background:
      "linear-gradient(90deg,#7b2ff7,#f107a3)",
    color: "white",
    cursor: "pointer",
  }}
>
  + Create Resume
</button>
      </div>

      <div
        style={{
          marginTop: "80px",
          maxWidth: "900px",
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>My Resumes</h2>

        {resumes.length === 0 ? (
          <p style={{ color: "#999" }}>No resumes found</p>
        ) : (
          resumes.map((resume) => (
            <div
              key={resume._id}
              style={{
                background: "#1a1a1a",
                padding: "20px",
                marginBottom: "15px",
                borderRadius: "15px",
                border: "1px solid #333",
              }}
            >
              <h3>{resume.title}</h3>

  <button
  onClick={() => (window.location.href = `/edit-resume/${resume._id}`)}
>
  Edit
</button>

              <button onClick={() => deleteResume(resume._id)}>Delete</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;