# Prompt Server - Standalone Project

I've successfully moved the prompt server to its own separate project directory with all the necessary files to run independently.

## Project Structure

```
prompt-server/
├── prompt-server.js      # Main Express.js server implementation
├── prompts.json          # JSON file containing all prompt templates
├── package.json          # Project dependencies and scripts
├── README.md             # Project documentation
├── PROMPT_SERVER.md      # Detailed API documentation
├── PROMPT_IMPLEMENTATION_SUMMARY.md # Implementation details
├── nixos/
│   └── prompt-server.nix # NixOS systemd service configuration
├── test.js               # Simple test script
├── simple-prompt-server.js # Simplified version
└── test-prompt.js        # Additional test script
```

## Key Features

1. **Standalone Server**: The prompt server can now run independently of the RAG server
2. **External JSON Storage**: All prompt templates are stored in `prompts.json`
3. **URL Parameter Interface**: Generate prompts using URL parameters instead of JSON bodies
4. **Optional Query Parameter**: The `query` parameter is optional
5. **Multiple Prompt Generation**: Generate multiple prompts in a single request
6. **CRUD Operations**: Create, read, update, and delete prompt templates
7. **Persistent Storage**: Changes to templates are saved back to the JSON file

## API Endpoints

- `GET /health` - Server health check
- `GET /api/v1/prompts` - Get all available prompt templates
- `GET /api/v1/prompt/:promptType` - Generate a single prompt
- `GET /api/v1/prompt?types=type1,type2` - Generate multiple prompts
- `POST /api/v1/prompts` - Create a new prompt template
- `PUT /api/v1/prompts/:name` - Update an existing prompt template
- `DELETE /api/v1/prompts/:name` - Delete a prompt template

## Usage

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   npm start
   ```

3. The server will be available at `http://localhost:3000` (or PORT environment variable)

## NixOS Deployment

The `nixos/prompt-server.nix` file provides a systemd service configuration for deploying on NixOS. By default, it runs on port 3001.

To deploy on NixOS:
1. Add the module to your NixOS configuration
2. Rebuild your system configuration
3. Start the service with `systemctl start prompt-server`

## Example Usage

Generate a Next.js prompt:
```bash
curl "http://localhost:3000/api/v1/prompt/nextjs?query=How%20to%20optimize%20Next.js%20performance?"
```

Generate multiple prompts:
```bash
curl "http://localhost:3000/api/v1/prompt?types=nextjs,webdev&query=Optimization%20tips"
```

The prompt server is now a fully independent microservice that can be deployed and scaled separately from the RAG server.