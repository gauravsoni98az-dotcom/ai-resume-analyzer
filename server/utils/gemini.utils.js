const https = require('https');

const analyzeResumeWithAI = async (resumeText, jobDescription) => {
  const apiKey = process.env.GEMINI_API_KEY;

  const body = JSON.stringify({
    model: 'llama-3.3-70b-versatile',
    messages: [{
      role: 'user',
      content: `You are an ATS specialist. Analyze this resume vs job description. Return ONLY valid JSON, no explanation.

RESUME: ${resumeText.substring(0, 2000)}
JOB: ${jobDescription.substring(0, 800)}

Return exactly this JSON structure:
{"atsScore":{"overall":75,"skillsMatch":80,"experienceMatch":70,"educationMatch":85,"keywordsMatch":65},"summary":"summary here","strengths":["s1","s2","s3"],"weaknesses":["w1","w2"],"missingSkills":["skill1","skill2"],"improvementSuggestions":["i1","i2"],"interviewTips":["t1","t2"],"matchedKeywords":["k1","k2"],"missingKeywords":["k1","k2"]}`
    }],
    temperature: 0.1,
    max_tokens: 1000
  });

  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'api.groq.com',
      path: '/openai/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Content-Length': Buffer.byteLength(body)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          const text = response.choices[0].message.content;
          const jsonMatch = text.match(/({[\s\S]*})/);
          resolve(JSON.parse(jsonMatch ? jsonMatch[1] : text));
        } catch (e) {
          console.error('Error:', data.substring(0, 300));
          reject(new Error('Failed to parse response'));
        }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
};

module.exports = { analyzeResumeWithAI };