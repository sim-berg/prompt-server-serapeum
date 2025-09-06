const express = require('express');
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Simple prompt data
const promptTemplates = {
  "default": "You are a helpful AI assistant. Please answer the following question: {query}",
  "creative": "You are a creative writer. Write a detailed and imaginative response to this query: {query}",
  "technical": "You are a technical expert. Provide a precise and detailed technical answer to: {query}"
};

// Prompt endpoint
app.post('/api/v1/prompt', (req, res) => {
  const { promptType, query, ...args } = req.body;
  
  if (!promptType) {
    return res.status(400).json({ 
      error: 'promptType is required',
      availablePrompts: Object.keys(promptTemplates)
    });
  }
  
  if (!promptTemplates[promptType]) {
    return res.status(404).json({ 
      error: `Prompt type '${promptType}' not found`,
      availablePrompts: Object.keys(promptTemplates)
    });
  }
  
  let template = promptTemplates[promptType];
  
  if (query) {
    template = template.replace(/{query}/g, query);
  }
  
  Object.keys(args).forEach(key => {
    const placeholder = `{${key}}`;
    if (template.includes(placeholder)) {
      template = template.replace(new RegExp(placeholder, 'g'), args[key]);
    }
  });
  
  res.status(200).json({
    promptType: promptType,
    prompt: template,
    timestamp: new Date().toISOString()
  });
});

// Get all available prompts
app.get('/api/v1/prompts', (req, res) => {
  res.status(200).json({
    prompts: Object.keys(promptTemplates),
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Simple Prompt Server listening on port ${PORT}`);
});

module.exports = app;