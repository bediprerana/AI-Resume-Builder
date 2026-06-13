const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      default: "Untitled Resume",
    },
    template: {
  type: String,
  default: "classic",
},
    personalInfo: {
      fullName: String,
      email: String,
      phone: String,
      location: String,
      linkedin: String,
      github: String,
      portfolio: String,
    },

    summary: String,

    skills: [String],

    education: [
      {
        degree: String,
        institution: String,
        location: String,
        startYear: String,
        endYear: String,
        percentage: String,
      },
    ],

    experience: [
      {
        role: String,
        company: String,
        location: String,
        startDate: String,
        endDate: String,
        description: [String],
      },
    ],

    projects: [
      {
        name: String,
        techStack: String,
        description: [String],
        githubLink: String,
        liveLink: String,
      },
    ],

    certifications: [
      {
        name: String,
        issuer: String,
        date: String,
      },
    ],
  },

  { timestamps: true }

 

);

module.exports = mongoose.model("Resume", resumeSchema);