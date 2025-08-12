#!/bin/bash
# Replace <your-worker-url> below with your deployed worker URL

curl -X POST "https://cf-workers-ai-demo.pramodraneblogs.workers.dev/" \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is the meaning of life?"}'
