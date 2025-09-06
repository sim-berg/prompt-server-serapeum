# Prompt Server

A REST API for dynamically generating prompts based on predefined templates using URL parameters.

## Features

- Dynamic prompt generation based on templates
- URL parameter based interface
- Support for multiple prompt types in a single request
- CRUD operations for prompt templates
- JSON request parsing
- Error handling

## Endpoints

- `GET /health` - Server health check
- `GET /api/v1/prompts` - Get all available prompt templates
- `GET /api/v1/prompt/:promptType` - Generate a prompt based on a template
- `GET /api/v1/prompt/:promptTypes` - Generate multiple prompts (types separated by &)
- `POST /api/v1/prompts` - Create a new prompt template
- `PUT /api/v1/prompts/:name` - Update an existing prompt template
- `DELETE /api/v1/prompts/:name` - Delete a prompt template

## Installation

```bash
npm install express
```

## Usage

```bash
node prompt-server.js
```

## Example Usage

### Get Available Prompts
```bash
curl http://localhost:3000/api/v1/prompts
```

### Generate a Single Prompt (with query)
```bash
curl "http://localhost:3000/api/v1/prompt/technical?query=Explain%20how%20React%20hooks%20work"
```

### Generate a Single Prompt (without query)
```bash
curl "http://localhost:3000/api/v1/prompt/technical"
```

### Generate a Prompt with Additional Arguments
```bash
curl "http://localhost:3000/api/v1/prompt/translate?query=Hello,%20how%20are%20you?&language=French"
```

### Generate Multiple Prompts in One Request
```bash
curl "http://localhost:3000/api/v1/prompt?types=nextjs,webdev&query=How%20to%20optimize%20Next.js%20performance?"
```

### Create a New Prompt Template
```bash
curl -X POST http://localhost:3000/api/v1/prompts \
  -H "Content-Type: application/json" \
  -d '{"name": "qa", "template": "Answer the following question based on the provided context:\nContext: {context}\nQuestion: {query}"}'
```

### Update an Existing Prompt Template
```bash
curl -X PUT http://localhost:3000/api/v1/prompts/qa \
  -H "Content-Type: application/json" \
  -d '{"template": "Context: {context}\nQuestion: {query}\nAnswer:"}'
```

### Delete a Prompt Template
```bash
curl -X DELETE http://localhost:3000/api/v1/prompts/qa
```