// Test script for the prompt endpoint
const http = require('http');

const hostname = 'localhost';
const port = 3000;

// Test cases
const testCases = [
  {
    name: 'Get available prompts',
    method: 'GET',
    path: '/api/v1/prompts',
    data: null
  },
  {
    name: 'Generate default prompt',
    method: 'POST',
    path: '/api/v1/prompt',
    data: {
      promptType: 'default',
      query: 'What is the capital of France?'
    }
  },
  {
    name: 'Generate translation prompt',
    method: 'POST',
    path: '/api/v1/prompt',
    data: {
      promptType: 'translate',
      query: 'Hello, how are you?',
      language: 'French'
    }
  },
  {
    name: 'Generate code review prompt',
    method: 'POST',
    path: '/api/v1/prompt',
    data: {
      promptType: 'code_review',
      query: 'function add(a, b) { return a + b; }'
    }
  },
  {
    name: 'Add new prompt template',
    method: 'POST',
    path: '/api/v1/prompts',
    data: {
      name: 'qa',
      template: 'Answer the following question based on the provided context:\nContext: {context}\nQuestion: {query}'
    }
  },
  {
    name: 'Use new prompt template',
    method: 'POST',
    path: '/api/v1/prompt',
    data: {
      promptType: 'qa',
      query: 'What is the main topic?',
      context: 'The document discusses climate change and its effects on polar bears.'
    }
  }
];

function makeRequest(testCase, callback) {
  const options = {
    hostname: hostname,
    port: port,
    path: testCase.path,
    method: testCase.method,
    headers: {
      'Content-Type': 'application/json',
    }
  };

  const req = http.request(options, (res) => {
    let responseData = '';
    
    res.on('data', (chunk) => {
      responseData += chunk;
    });
    
    res.on('end', () => {
      console.log(`${testCase.method} ${testCase.path} - Status: ${res.statusCode}`);
      try {
        const jsonData = JSON.parse(responseData);
        console.log('Response:', JSON.stringify(jsonData, null, 2));
      } catch (e) {
        console.log('Response:', responseData);
      }
      console.log('---');
      callback();
    });
  });

  req.on('error', (error) => {
    console.error(`Error with ${testCase.method} ${testCase.path}:`, error.message);
    callback();
  });

  if (testCase.data) {
    req.write(JSON.stringify(testCase.data));
  }
  
  req.end();
}

// Run tests sequentially
function runTests(index = 0) {
  if (index >= testCases.length) {
    console.log('All tests completed!');
    return;
  }
  
  console.log(`Running test: ${testCases[index].name}`);
  makeRequest(testCases[index], () => {
    runTests(index + 1);
  });
}

console.log('Testing Prompt Server endpoints...\n');
runTests();