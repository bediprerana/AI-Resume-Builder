import { useState, useRef, useEffect } from "react";
import { useParams } from "react-router-dom";
import API from "../api";
import html2pdf from "html2pdf.js";

const CreateResume = () => {
  const resumeRef = useRef();
  const { id } = useParams();
  const isEditMode = window.location.pathname.includes("/edit-resume");

  const [showSecondary, setShowSecondary] = useState(false);
  const [showHigherSecondary, setShowHigherSecondary] = useState(false);
  const [showExperience, setShowExperience] = useState(false);

  const [projects, setProjects] = useState([
    { name: "", techStack: "", link: "", description: "" },
  ]);

  const [achievements, setAchievements] = useState([
    { description: "", year: "", certificateLink: "" },
  ]);

  const [experiences, setExperiences] = useState([
    { role: "", company: "", startDate: "", endDate: "", description: "" },
  ]);

  const [formData, setFormData] = useState({
    title: "",
    fullName: "",
    email: "",
    linkedin: "",
    github: "",
    secondarySchool: "",
    secondaryYear: "",
    secondaryLocation: "",
    secondaryMarks: "",
    higherSchool: "",
    higherYear: "",
    higherLocation: "",
    higherMarks: "",
    collegeName: "",
    collegeDegree: "",
    collegeLocation: "",
    collegeStartDate: "",
    collegeEndDate: "",
    collegeCgpa: "",
    languages: "",
    databases: "",
    tools: "",
    frameworks: "",
    softSkills: "",
    targetRole: "",
  });

  const inputStyle = {
    width: "100%",
    padding: "12px",
    marginBottom: "12px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    boxSizing: "border-box",
  };

  const sectionTitle = {
    textAlign: "center",
    fontSize: "13px",
    fontWeight: "bold",
    borderTop: "1px solid #000",
    borderBottom: "1px solid #000",
    padding: "4px 0",
    marginTop: "14px",
    marginBottom: "8px",
  };

  const linkStyle = { color: "#000", textDecoration: "none" };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const makeLink = (url) => {
    if (!url) return "#";
    return url.startsWith("http") ? url : `https://${url}`;
  };

  const listItems = (text) =>
    text.split(",").map((item) => item.trim()).filter(Boolean).join(", ");

  useEffect(() => {
    const fetchResume = async () => {
      if (!isEditMode) return;

      try {
        const res = await API.get(`/resumes/${id}`);
        const resume = res.data;

        const secondary = resume.education?.find(
          (e) => e.degree === "Secondary Education"
        );

        const higher = resume.education?.find(
          (e) => e.degree === "Higher Secondary Education"
        );

        const college =
          resume.education?.find(
            (e) =>
              e.degree !== "Secondary Education" &&
              e.degree !== "Higher Secondary Education"
          ) || {};

        setFormData({
          title: resume.title || "",
          fullName: resume.personalInfo?.fullName || "",
          email: resume.personalInfo?.email || "",
          linkedin: resume.personalInfo?.linkedin || "",
          github: resume.personalInfo?.github || "",

          secondarySchool: secondary?.institution || "",
          secondaryYear: secondary?.endYear || "",
          secondaryLocation: secondary?.location || "",
          secondaryMarks: secondary?.percentage || "",

          higherSchool: higher?.institution || "",
          higherYear: higher?.endYear || "",
          higherLocation: higher?.location || "",
          higherMarks: higher?.percentage || "",

          collegeName: college?.institution || "",
          collegeDegree: college?.degree || "",
          collegeLocation: college?.location || "",
          collegeStartDate: college?.startYear || "",
          collegeEndDate: college?.endYear || "",
          collegeCgpa: college?.percentage || "",

          targetRole: "",
          languages:
            resume.skills
              ?.find((s) => s.startsWith("Languages:"))
              ?.replace("Languages:", "")
              .trim() || "",
          databases:
            resume.skills
              ?.find((s) => s.startsWith("Databases:"))
              ?.replace("Databases:", "")
              .trim() || "",
          tools:
            resume.skills
              ?.find((s) => s.startsWith("Tools:"))
              ?.replace("Tools:", "")
              .trim() || "",
          frameworks:
            resume.skills
              ?.find((s) => s.startsWith("Frameworks:"))
              ?.replace("Frameworks:", "")
              .trim() || "",
          softSkills:
            resume.skills
              ?.find((s) => s.startsWith("Soft Skills:"))
              ?.replace("Soft Skills:", "")
              .trim() || "",
        });

        if (secondary) setShowSecondary(true);
        if (higher) setShowHigherSecondary(true);

        if (resume.projects?.length > 0) {
          setProjects(
            resume.projects.map((p) => ({
              name: p.name || "",
              techStack: p.techStack || "",
              link: p.githubLink || "",
              description: Array.isArray(p.description)
                ? p.description.join("\n")
                : "",
            }))
          );
        }

        if (resume.achievements?.length > 0) {
          setAchievements(resume.achievements);
        }

        if (resume.experience?.length > 0) {
          setShowExperience(true);
          setExperiences(
            resume.experience.map((e) => ({
              role: e.role || "",
              company: e.company || "",
              startDate: e.startDate || "",
              endDate: e.endDate || "",
              description: Array.isArray(e.description)
                ? e.description.join("\n")
                : "",
            }))
          );
        }
      } catch (error) {
        alert("Failed to load resume");
      }
    };

    fetchResume();
  }, [id, isEditMode]);

  const handleProjectChange = (index, e) => {
    const updated = [...projects];
    updated[index][e.target.name] = e.target.value;
    setProjects(updated);
  };

  const generateSkillsAI = async () => {
    try {
      if (!formData.targetRole) {
        alert("Please enter target role first");
        return;
      }

      const res = await API.post("/ai/generate-skills", {
        role: formData.targetRole,
      });

      const text = res.data.skills;

      const getValue = (label) => {
        const line = text
          .split("\n")
          .find((l) => l.toLowerCase().startsWith(label.toLowerCase()));

        return line ? line.split(":").slice(1).join(":").trim() : "";
      };

      setFormData({
        ...formData,
        languages: getValue("Languages"),
        databases: getValue("Databases"),
        tools: getValue("Tools"),
        frameworks: getValue("Frameworks"),
        softSkills: getValue("Soft Skills"),
      });
    } catch (error) {
      alert(error.response?.data?.message || "AI skill generation failed");
    }
  };

  const generateProjectAI = async (index) => {
    try {
      const project = projects[index];

      if (!project.name || !project.techStack) {
        alert("Please enter project name and tech stack first");
        return;
      }

      const res = await API.post("/ai/generate-project", {
        projectName: project.name,
        techStack: project.techStack,
      });

      const updated = [...projects];
      updated[index].description = res.data.description;
      setProjects(updated);
    } catch (error) {
      alert(error.response?.data?.message || "AI generation failed");
    }
  };

  const addProject = () => {
    setProjects([...projects, { name: "", techStack: "", link: "", description: "" }]);
  };

  const removeProject = (index) => {
    setProjects(projects.filter((_, i) => i !== index));
  };

  const handleAchievementChange = (index, e) => {
    const updated = [...achievements];
    updated[index][e.target.name] = e.target.value;
    setAchievements(updated);
  };

  const improveAchievementAI = async (index) => {
    try {
      const achievement = achievements[index];

      if (!achievement.description) {
        alert("Please write achievement first");
        return;
      }

      const res = await API.post("/ai/improve-achievement", {
        achievement: achievement.description,
      });

      const updated = [...achievements];
      updated[index].description = res.data.achievement;
      setAchievements(updated);
    } catch (error) {
      alert(error.response?.data?.message || "AI improvement failed");
    }
  };

  const addAchievement = () => {
    setAchievements([
      ...achievements,
      { description: "", year: "", certificateLink: "" },
    ]);
  };

  const removeAchievement = (index) => {
    setAchievements(achievements.filter((_, i) => i !== index));
  };

  const handleExperienceChange = (index, e) => {
    const updated = [...experiences];
    updated[index][e.target.name] = e.target.value;
    setExperiences(updated);
  };

  const addExperience = () => {
    setExperiences([
      ...experiences,
      { role: "", company: "", startDate: "", endDate: "", description: "" },
    ]);
  };

  const removeExperience = (index) => {
    setExperiences(experiences.filter((_, i) => i !== index));
  };

  const downloadPDF = () => {
    const element = resumeRef.current;

    const oldWidth = element.style.width;
    const oldBoxShadow = element.style.boxShadow;

    element.style.width = "794px";
    element.style.boxShadow = "none";

    const options = {
      margin: 0,
      filename: `${formData.fullName || "Resume"}_Resume.pdf`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: { scale: 2, useCORS: true, scrollY: 0 },
      jsPDF: { unit: "px", format: [794, 1123], orientation: "portrait" },
    };

    html2pdf()
      .set(options)
      .from(element)
      .save()
      .then(() => {
        element.style.width = oldWidth;
        element.style.boxShadow = oldBoxShadow;
      });
  };

  const saveResume = async (e) => {
    e.preventDefault();

    const payload = {
      title: formData.title || formData.fullName || "Untitled Resume",

      personalInfo: {
        fullName: formData.fullName,
        email: formData.email,
        linkedin: formData.linkedin,
        github: formData.github,
      },

      education: [
        ...(showSecondary
          ? [
              {
                degree: "Secondary Education",
                institution: formData.secondarySchool,
                location: formData.secondaryLocation,
                endYear: formData.secondaryYear,
                percentage: formData.secondaryMarks,
              },
            ]
          : []),

        ...(showHigherSecondary
          ? [
              {
                degree: "Higher Secondary Education",
                institution: formData.higherSchool,
                location: formData.higherLocation,
                endYear: formData.higherYear,
                percentage: formData.higherMarks,
              },
            ]
          : []),

        {
          degree: formData.collegeDegree,
          institution: formData.collegeName,
          location: formData.collegeLocation,
          startYear: formData.collegeStartDate,
          endYear: formData.collegeEndDate,
          percentage: formData.collegeCgpa,
        },
      ],

      skills: [
        `Languages: ${formData.languages}`,
        `Databases: ${formData.databases}`,
        `Tools: ${formData.tools}`,
        `Frameworks: ${formData.frameworks}`,
        `Soft Skills: ${formData.softSkills}`,
      ],

      projects: projects.map((project) => ({
        name: project.name,
        techStack: project.techStack,
        githubLink: project.link,
        description: project.description
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      })),

      achievements,

      experience: showExperience
        ? experiences.map((exp) => ({
            role: exp.role,
            company: exp.company,
            startDate: exp.startDate,
            endDate: exp.endDate,
            description: exp.description
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean),
          }))
        : [],
    };

    try {
      if (isEditMode) {
        await API.put(`/resumes/${id}`, payload);
        alert("Resume Updated Successfully");
      } else {
        await API.post("/resumes", payload);
        alert("Resume Saved Successfully");
      }

      window.location.href = "/dashboard";
    } catch (error) {
      console.log(error.response?.data || error.message);
      alert(error.response?.data?.message || "Failed to save");
    }
  };

  return (
    <div style={{ background: "#f3f4f6", minHeight: "100vh", padding: "25px" }}>
      <h1 style={{ textAlign: "center", color: "#111", marginBottom: "25px" }}>
        {isEditMode ? "Edit Your Resume" : "Create Your Resume"}
      </h1>

      <button
        type="button"
        onClick={downloadPDF}
        style={{
          position: "fixed",
          top: "20px",
          right: "20px",
          padding: "12px 20px",
          background: "#111",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          zIndex: 1000,
        }}
      >
        Download PDF
      </button>

      <div style={{ display: "flex", gap: "25px", alignItems: "flex-start", maxWidth: "1500px", margin: "0 auto" }}>
        <form onSubmit={saveResume} style={{ width: "42%", background: "white", padding: "25px", borderRadius: "10px", boxShadow: "0 5px 20px rgba(0,0,0,0.1)" }}>
          <h3>Personal Details</h3>

          <input name="title" placeholder="Resume Title" value={formData.title} onChange={handleChange} style={inputStyle} />
          <input name="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleChange} style={inputStyle} />
          <input name="email" placeholder="Email" value={formData.email} onChange={handleChange} style={inputStyle} />
          <input name="linkedin" placeholder="LinkedIn" value={formData.linkedin} onChange={handleChange} style={inputStyle} />
          <input name="github" placeholder="GitHub" value={formData.github} onChange={handleChange} style={inputStyle} />

          <h3>Education</h3>

          <button type="button" onClick={() => setShowSecondary(!showSecondary)} style={inputStyle}>
            {showSecondary ? "- Remove Secondary Education" : "+ Add Secondary Education"}
          </button>

          {showSecondary && (
            <>
              <input name="secondarySchool" placeholder="Secondary School Name" value={formData.secondarySchool} onChange={handleChange} style={inputStyle} />
              <input name="secondaryYear" placeholder="Passing Year" value={formData.secondaryYear} onChange={handleChange} style={inputStyle} />
              <input name="secondaryLocation" placeholder="Location" value={formData.secondaryLocation} onChange={handleChange} style={inputStyle} />
              <input name="secondaryMarks" placeholder="Marks Percentage" value={formData.secondaryMarks} onChange={handleChange} style={inputStyle} />
            </>
          )}

          <button type="button" onClick={() => setShowHigherSecondary(!showHigherSecondary)} style={inputStyle}>
            {showHigherSecondary ? "- Remove Higher Secondary" : "+ Add Higher Secondary"}
          </button>

          {showHigherSecondary && (
            <>
              <input name="higherSchool" placeholder="Higher Secondary School Name" value={formData.higherSchool} onChange={handleChange} style={inputStyle} />
              <input name="higherYear" placeholder="Passing Year" value={formData.higherYear} onChange={handleChange} style={inputStyle} />
              <input name="higherLocation" placeholder="Location" value={formData.higherLocation} onChange={handleChange} style={inputStyle} />
              <input name="higherMarks" placeholder="Marks Percentage" value={formData.higherMarks} onChange={handleChange} style={inputStyle} />
            </>
          )}

          <h3>College Education</h3>

          <input name="collegeName" placeholder="College Name" value={formData.collegeName} onChange={handleChange} style={inputStyle} />
          <input name="collegeDegree" placeholder="Degree / Course" value={formData.collegeDegree} onChange={handleChange} style={inputStyle} />
          <input name="collegeLocation" placeholder="College Location" value={formData.collegeLocation} onChange={handleChange} style={inputStyle} />
          <input name="collegeStartDate" placeholder="Start Date" value={formData.collegeStartDate} onChange={handleChange} style={inputStyle} />
          <input name="collegeEndDate" placeholder="End Date" value={formData.collegeEndDate} onChange={handleChange} style={inputStyle} />
          <input name="collegeCgpa" placeholder="CGPA" value={formData.collegeCgpa} onChange={handleChange} style={inputStyle} />

          <h3>Skills Summary</h3>

          <input name="targetRole" placeholder="Target Role: Full Stack Developer" value={formData.targetRole} onChange={handleChange} style={inputStyle} />

          <button type="button" onClick={generateSkillsAI} style={{ ...inputStyle, background: "#6c4edb", color: "white", fontWeight: "bold", cursor: "pointer" }}>
            Generate Skills with AI
          </button>

          <input name="languages" placeholder="Languages: Java, Python, C" value={formData.languages} onChange={handleChange} style={inputStyle} />
          <input name="databases" placeholder="Databases: MongoDB, MySQL" value={formData.databases} onChange={handleChange} style={inputStyle} />
          <input name="tools" placeholder="Tools: Git, VS Code, Postman" value={formData.tools} onChange={handleChange} style={inputStyle} />
          <input name="frameworks" placeholder="Frameworks: React, Express" value={formData.frameworks} onChange={handleChange} style={inputStyle} />
          <input name="softSkills" placeholder="Soft Skills: Communication, Teamwork" value={formData.softSkills} onChange={handleChange} style={inputStyle} />

          <h3>Projects</h3>

          {projects.map((project, index) => (
            <div key={index}>
              <input name="name" placeholder="Project Name" value={project.name} onChange={(e) => handleProjectChange(index, e)} style={inputStyle} />
              <input name="techStack" placeholder="Tech Stack" value={project.techStack} onChange={(e) => handleProjectChange(index, e)} style={inputStyle} />
              <input name="link" placeholder="Project Link" value={project.link} onChange={(e) => handleProjectChange(index, e)} style={inputStyle} />

              <button type="button" onClick={() => generateProjectAI(index)} style={{ ...inputStyle, background: "#6c4edb", color: "white", fontWeight: "bold", cursor: "pointer" }}>
                Generate AI Project Points
              </button>

              <textarea name="description" placeholder="Project points, one line each" rows="5" value={project.description} onChange={(e) => handleProjectChange(index, e)} style={inputStyle} />

              {projects.length > 1 && (
                <button type="button" onClick={() => removeProject(index)} style={inputStyle}>
                  - Remove Project
                </button>
              )}
            </div>
          ))}

          <button type="button" onClick={addProject} style={{ ...inputStyle, background: "#111", color: "white" }}>
            + Add Project
          </button>

          <h3>Achievements</h3>

          {achievements.map((achievement, index) => (
            <div key={index}>
              <input name="description" placeholder="Achievement / Certification Name" value={achievement.description} onChange={(e) => handleAchievementChange(index, e)} style={inputStyle} />

              <button type="button" onClick={() => improveAchievementAI(index)} style={{ ...inputStyle, background: "#6c4edb", color: "white", fontWeight: "bold", cursor: "pointer" }}>
                Improve with AI
              </button>

              <input name="year" placeholder="Year" value={achievement.year} onChange={(e) => handleAchievementChange(index, e)} style={inputStyle} />
              <input name="certificateLink" placeholder="Certificate Link Optional" value={achievement.certificateLink} onChange={(e) => handleAchievementChange(index, e)} style={inputStyle} />

              {achievements.length > 1 && (
                <button type="button" onClick={() => removeAchievement(index)} style={inputStyle}>
                  - Remove Achievement
                </button>
              )}
            </div>
          ))}

          <button type="button" onClick={addAchievement} style={{ ...inputStyle, background: "#111", color: "white" }}>
            + Add Achievement
          </button>

          <h3>Experience</h3>

          <button type="button" onClick={() => setShowExperience(!showExperience)} style={inputStyle}>
            {showExperience ? "- Remove Experience" : "+ Add Experience"}
          </button>

          {showExperience && (
            <>
              {experiences.map((exp, index) => (
                <div key={index}>
                  <input name="role" placeholder="Role / Position" value={exp.role} onChange={(e) => handleExperienceChange(index, e)} style={inputStyle} />
                  <input name="company" placeholder="Company Name" value={exp.company} onChange={(e) => handleExperienceChange(index, e)} style={inputStyle} />
                  <input name="startDate" placeholder="Start Date" value={exp.startDate} onChange={(e) => handleExperienceChange(index, e)} style={inputStyle} />
                  <input name="endDate" placeholder="End Date" value={exp.endDate} onChange={(e) => handleExperienceChange(index, e)} style={inputStyle} />
                  <textarea name="description" placeholder="Experience points, one line each" rows="5" value={exp.description} onChange={(e) => handleExperienceChange(index, e)} style={inputStyle} />

                  {experiences.length > 1 && (
                    <button type="button" onClick={() => removeExperience(index)} style={inputStyle}>
                      - Remove Experience
                    </button>
                  )}
                </div>
              ))}

              <button type="button" onClick={addExperience} style={{ ...inputStyle, background: "#111", color: "white" }}>
                + Add More Experience
              </button>
            </>
          )}

          <button type="submit" style={{ width: "100%", padding: "14px", border: "none", borderRadius: "8px", background: "#111", color: "white", fontWeight: "bold", cursor: "pointer" }}>
            {isEditMode ? "Update Resume" : "Save Resume"}
          </button>
        </form>

        <div style={{ width: "58%", display: "flex", justifyContent: "center", alignItems: "flex-start", overflow: "hidden" }}>
          <div style={{ transform: "scale(0.72)", transformOrigin: "top center", width: "794px" }}>
            <div ref={resumeRef} style={{ width: "794px", background: "white", padding: "35px 45px", minHeight: "1123px", height: "auto", fontFamily: "Arial, sans-serif", color: "#000", boxShadow: "0 5px 25px rgba(0,0,0,0.15)", boxSizing: "border-box" }}>
              <h1 style={{ textAlign: "center", fontSize: "26px", marginBottom: "8px" }}>
                {formData.fullName || "FULL NAME"}
              </h1>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "12px" }}>
                <div>
                  <div><b>LinkedIn:</b> <a href={makeLink(formData.linkedin)} target="_blank" rel="noreferrer" style={linkStyle}>{formData.linkedin || "linkedin.com/in/username"}</a></div>
                  <div><b>GitHub:</b> <a href={makeLink(formData.github)} target="_blank" rel="noreferrer" style={linkStyle}>{formData.github || "github.com/username"}</a></div>
                </div>

                <div>
                  <b>Email:</b> <a href={formData.email ? `mailto:${formData.email}` : "#"} style={linkStyle}>{formData.email || "email@example.com"}</a>
                </div>
              </div>

              <div style={sectionTitle}>EDUCATION</div>

              <div style={{ fontSize: "12px", lineHeight: "1.5" }}>
                {showSecondary && (
                  <>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <b>{formData.secondarySchool || "Secondary School Name"}</b>
                      <span>{formData.secondaryLocation || "Location"}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>Secondary Education{formData.secondaryMarks && ` | Percentage: ${formData.secondaryMarks}`}</span>
                      <span>{formData.secondaryYear || "Year"}</span>
                    </div>
                    <br />
                  </>
                )}

                {showHigherSecondary && (
                  <>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <b>{formData.higherSchool || "Higher Secondary School Name"}</b>
                      <span>{formData.higherLocation || "Location"}</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>Higher Secondary Education{formData.higherMarks && ` | Percentage: ${formData.higherMarks}`}</span>
                      <span>{formData.higherYear || "Year"}</span>
                    </div>
                    <br />
                  </>
                )}

                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <b>{formData.collegeName || "College / University Name"}</b>
                  <span>{formData.collegeLocation || "Location"}</span>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>{formData.collegeDegree || "Degree Name"}{formData.collegeCgpa && ` | CGPA: ${formData.collegeCgpa}`}</span>
                  <span>{formData.collegeStartDate || "Start"} - {formData.collegeEndDate || "End"}</span>
                </div>
              </div>

              <div style={sectionTitle}>SKILLS SUMMARY</div>

              <ul style={{ fontSize: "12px", lineHeight: "1.6", paddingLeft: "18px" }}>
                <li><b>Languages:</b> {formData.languages ? listItems(formData.languages) : "Java, Python, C"}</li>
                <li><b>Databases:</b> {formData.databases ? listItems(formData.databases) : "MongoDB, MySQL"}</li>
                <li><b>Tools:</b> {formData.tools ? listItems(formData.tools) : "Git, VS Code, Postman"}</li>
                <li><b>Frameworks:</b> {formData.frameworks ? listItems(formData.frameworks) : "React, Express"}</li>
                <li><b>Soft Skills:</b> {formData.softSkills ? listItems(formData.softSkills) : "Communication, Teamwork"}</li>
              </ul>

              <div style={sectionTitle}>PROJECTS</div>

              {projects.map((project, index) => (
                <div key={index} style={{ fontSize: "12px", lineHeight: "1.5", marginBottom: "10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <b>{project.name || "Project Name"}</b>
                    <a href={makeLink(project.link)} target="_blank" rel="noreferrer" style={linkStyle}>Link</a>
                  </div>

                  <i>{project.techStack || "Tech Stack"}</i>

                  <ul style={{ paddingLeft: "18px", marginTop: "5px" }}>
                    {project.description ? (
                      project.description.split("\n").filter((point) => point.trim() !== "").map((point, i) => <li key={i}>{point}</li>)
                    ) : (
                      <li>Project description points will appear here</li>
                    )}
                  </ul>
                </div>
              ))}

              <div style={sectionTitle}>ACHIEVEMENTS</div>

              {achievements.map((achievement, index) => (
                <div key={index} style={{ fontSize: "12px", marginBottom: "10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <b>{achievement.description || "Achievement / Certification"}</b>
                    <span>{achievement.year || "Year"}</span>
                  </div>

                  {achievement.certificateLink && (
                    <a href={makeLink(achievement.certificateLink)} target="_blank" rel="noreferrer" style={{ color: "#000", textDecoration: "underline" }}>
                      View Certificate
                    </a>
                  )}
                </div>
              ))}

              {showExperience && (
                <>
                  <div style={sectionTitle}>WORK EXPERIENCE</div>

                  {experiences.map((exp, index) => (
                    <div key={index} style={{ fontSize: "12px", lineHeight: "1.5", marginBottom: "10px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <b>{exp.role || "Role / Position"}</b>
                        <span>{exp.startDate || "Start"} - {exp.endDate || "End"}</span>
                      </div>

                      <div>{exp.company || "Company Name"}</div>

                      <ul style={{ paddingLeft: "18px", marginTop: "5px" }}>
                        {exp.description ? (
                          exp.description.split("\n").filter((point) => point.trim() !== "").map((point, i) => <li key={i}>{point}</li>)
                        ) : (
                          <li>Experience description points will appear here</li>
                        )}
                      </ul>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateResume;