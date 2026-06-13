const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.generateProjectDescription = async (req, res) => {
  try {
    const { projectName, techStack } = req.body;

    if (!projectName || !techStack) {
      return res.status(400).json({
        message: "Project name and tech stack are required",
      });
    }

 const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

    const prompt = `
Generate 3 professional ATS-friendly resume bullet points for this project.

Project Name: ${projectName}
Tech Stack: ${techStack}

Rules:
- Each point should start with an action verb
- Keep each point short
- Do not use numbering
- Return only bullet points
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    res.status(200).json({
      description: text,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.improveAchievement = async (req, res) => {
  try {
    const { achievement } = req.body;

    if (!achievement) {
      return res.status(400).json({
        message: "Achievement text is required",
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `
Improve this resume achievement into one professional ATS-friendly sentence.

Achievement: ${achievement}

Rules:
- Keep it short
- Make it professional
- Do not add fake numbers
- Return only one sentence
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    res.status(200).json({
      achievement: text,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.generateSkills = async (req, res) => {
  try {
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({
        message: "Role is required",
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `
Generate resume skills for this target role: ${role}

Return exactly in this format:
Languages: ...
Databases: ...
Tools: ...
Frameworks: ...
Soft Skills: ...

Rules:
- Use comma separated values
- Keep it ATS-friendly
- Do not add extra explanation
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    res.status(200).json({ skills: text });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};