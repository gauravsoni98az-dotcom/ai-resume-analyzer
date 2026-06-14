const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs');

const extractTextFromPDF = async (filePath) => {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text;
};

const extractTextFromDOCX = async (filePath) => {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
};

const extractText = async (filePath, fileType) => {
  if (fileType === 'pdf') {
    return await extractTextFromPDF(filePath);
  } else if (fileType === 'docx') {
    return await extractTextFromDOCX(filePath);
  }
  throw new Error('Unsupported file type');
};

// Basic resume parser to extract structured data from raw text
const parseResumeText = (text) => {
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);

  // Extract skills based on common tech keywords
  const commonSkills = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'React', 'Node.js', 'Express',
    'MongoDB', 'SQL', 'PostgreSQL', 'MySQL', 'Redis', 'Docker', 'Kubernetes',
    'AWS', 'Azure', 'GCP', 'Git', 'Linux', 'TypeScript', 'GraphQL', 'REST',
    'HTML', 'CSS', 'Vue', 'Angular', 'Spring', 'Django', 'Flask', 'Machine Learning',
    'Data Science', 'TensorFlow', 'PyTorch', 'Figma', 'Agile', 'Scrum',
  ];
  const foundSkills = commonSkills.filter(skill =>
    text.toLowerCase().includes(skill.toLowerCase())
  );

  return {
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0] : '',
    skills: foundSkills,
  };
};

module.exports = { extractText, parseResumeText };
