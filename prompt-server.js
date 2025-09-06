const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: '50mb' }));

// Load prompts from JSON file
const promptsPath = path.join(__dirname, 'prompts.json');
let promptTemplates = { prompts: {}, categories: {} };

try {
  const rawData = fs.readFileSync(promptsPath, 'utf8');
  promptTemplates = JSON.parse(rawData);
  console.log('Prompts loaded successfully');
} catch (error) {
  console.error('Error loading prompts:', error.message);
  // Fallback to default templates
  promptTemplates = {
    "prompts": {
      "default": "You are a helpful AI assistant. Please answer the following question: {query}",
      "creative": "You are a creative writer. Write a detailed and imaginative response to this query: {query}",
      "technical": "You are a technical expert. Provide a precise and detailed technical answer to: {query}",
      "summarize": "Please provide a concise summary of the following content: {query}",
      "translate": "Translate the following text to {language}: {query}",
      "code_review": "Review the following code and provide suggestions for improvement:\n\n{query}",
      "debug": "Debug the following error or issue:\n\n{query}",
      "explain": "Explain the following concept in simple terms:\n\n{query}",
      "nextjs": "You are a Next.js expert. Provide guidance for the following Next.js question: {query}",
      "webdev": "You are a web development expert. Provide guidance for the following web development question: {query}"
    },
    "categories": {
      "general": ["default", "creative", "technical"],
      "text_processing": ["summarize", "translate"],
      "code": ["code_review", "debug", "explain"],
      "web": ["nextjs", "webdev"]
    }
  };
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Prompt endpoint - dynamically generates prompts based on URL parameters
app.get('/api/v1/prompt/:promptType', (req, res) => {
  const { promptType } = req.params;
  const { query, ...args } = req.query;
  
  // Check if prompt type exists
  if (!promptTemplates.prompts[promptType]) {
    return res.status(404).json({ 
      error: `Prompt type '${promptType}' not found`,
      availablePrompts: Object.keys(promptTemplates.prompts)
    });
  }
  
  // Get the template
  let template = promptTemplates.prompts[promptType];
  
  // Replace {query} placeholder if provided
  if (query) {
    template = template.replace(/{query}/g, query);
  }
  
  // Replace other placeholders with provided arguments
  Object.keys(args).forEach(key => {
    const placeholder = `{${key}}`;
    if (template.includes(placeholder)) {
      template = template.replace(new RegExp(placeholder, 'g'), args[key]);
    }
  });
  
  // Return the formatted prompt
  const response = {
    promptType: promptType,
    prompt: template,
    timestamp: new Date().toISOString()
  };
  
  // Include query in response if provided
  if (query) {
    response.query = query;
  }
  
  res.status(200).json(response);
});

// Handle multiple prompt types via query parameter (e.g., /api/v1/prompt?types=nextjs,webdev&query=How%20to%20optimize%20Next.js%20performance%3F)
app.get('/api/v1/prompt', (req, res) => {
  const { types, query, ...args } = req.query;
  
  if (!types) {
    return res.status(400).json({ 
      error: 'types parameter is required',
      availablePrompts: Object.keys(promptTemplates.prompts)
    });
  }
  
  // Split prompt types by comma
  const promptTypes = types.split(',');
  
  const results = {};
  
  promptTypes.forEach(type => {
    if (promptTemplates.prompts[type]) {
      let template = promptTemplates.prompts[type];
      
      // Replace {query} placeholder if provided
      if (query) {
        template = template.replace(/{query}/g, query);
      }
      
      // Replace other placeholders with provided arguments
      Object.keys(args).forEach(key => {
        const placeholder = `{${key}}`;
        if (template.includes(placeholder)) {
          template = template.replace(new RegExp(placeholder, 'g'), args[key]);
        }
      });
      
      results[type] = template;
    } else {
      results[type] = `Error: Prompt type '${type}' not found`;
    }
  });
  
  // Return the formatted prompts
  const response = {
    prompts: results,
    timestamp: new Date().toISOString()
  };
  
  // Include query in response if provided
  if (query) {
    response.query = query;
  }
  
  res.status(200).json(response);
});

// Get all available prompt templates
app.get('/api/v1/prompts', (req, res) => {
  res.status(200).json({
    prompts: Object.keys(promptTemplates.prompts),
    categories: promptTemplates.categories,
    timestamp: new Date().toISOString()
  });
});

// Add a new prompt template
app.post('/api/v1/prompts', (req, res) => {
  const { name, template } = req.body;
  
  if (!name || !template) {
    return res.status(400).json({ 
      error: 'Both name and template are required' 
    });
  }
  
  // Check if prompt already exists
  if (promptTemplates.prompts[name]) {
    return res.status(409).json({ 
      error: `Prompt '${name}' already exists` 
    });
  }
  
  // Add new prompt template
  promptTemplates.prompts[name] = template;
  
  // Save to file
  try {
    fs.writeFileSync(promptsPath, JSON.stringify(promptTemplates, null, 2));
  } catch (error) {
    console.error('Error saving prompts:', error.message);
  }
  
  res.status(201).json({
    message: `Prompt '${name}' created successfully`,
    prompt: { name, template },
    timestamp: new Date().toISOString()
  });
});

// Update an existing prompt template
app.put('/api/v1/prompts/:name', (req, res) => {
  const { name } = req.params;
  const { template } = req.body;
  
  if (!template) {
    return res.status(400).json({ 
      error: 'Template is required' 
    });
  }
  
  // Check if prompt exists
  if (!promptTemplates.prompts[name]) {
    return res.status(404).json({ 
      error: `Prompt '${name}' not found` 
    });
  }
  
  // Update prompt template
  promptTemplates.prompts[name] = template;
  
  // Save to file
  try {
    fs.writeFileSync(promptsPath, JSON.stringify(promptTemplates, null, 2));
  } catch (error) {
    console.error('Error saving prompts:', error.message);
  }
  
  res.status(200).json({
    message: `Prompt '${name}' updated successfully`,
    prompt: { name, template },
    timestamp: new Date().toISOString()
  });
});

// Delete a prompt template
app.delete('/api/v1/prompts/:name', (req, res) => {
  const { name } = req.params;
  
  // Check if prompt exists
  if (!promptTemplates.prompts[name]) {
    return res.status(404).json({ 
      error: `Prompt '${name}' not found` 
    });
  }
  
  // Prevent deletion of system prompts
  const systemPrompts = ['default', 'creative', 'technical', 'summarize', 'translate', 'code_review', 'debug', 'explain', 'nextjs', 'webdev'];
  if (systemPrompts.includes(name)) {
    return res.status(403).json({ 
      error: `Cannot delete system prompt '${name}'` 
    });
  }
  
  // Delete prompt template
  delete promptTemplates.prompts[name];
  
  // Save to file
  try {
    fs.writeFileSync(promptsPath, JSON.stringify(promptTemplates, null, 2));
  } catch (error) {
    console.error('Error saving prompts:', error.message);
  }
  
  res.status(200).json({
    message: `Prompt '${name}' deleted successfully`,
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Prompt Server listening on port ${PORT}`);
  console.log(`Available endpoints:`);
  console.log(`  GET  /health`);
  console.log(`  GET  /api/v1/prompts`);
  console.log(`  GET  /api/v1/prompt/:promptType`);
  console.log(`  GET  /api/v1/prompt?types=type1,type2`);
  console.log(`  POST /api/v1/prompts`);
  console.log(`  PUT  /api/v1/prompts/:name`);
  console.log(`  DELETE /api/v1/prompts/:name`);
});

module.exports = app;