const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Cloudflare Workers AI + Gateway AI</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: #f0f4f8;
      color: #333;
      margin: 0;
      padding: 2rem;
      display: flex;
      justify-content: center;
      min-height: 100vh;
    }
    .container {
      background: white;
      padding: 2rem 3rem;
      border-radius: 8px;
      box-shadow: 0 6px 18px rgba(0,0,0,0.1);
      max-width: 700px;
      width: 100%;
    }
    h1 {
      color: #0176d3;
      margin-bottom: 1rem;
      text-align: center;
      font-weight: 700;
    }
    label {
      font-weight: 600;
      margin-bottom: 0.5rem;
      display: block;
      font-size: 1.1rem;
    }
    textarea {
      width: 100%;
      min-height: 100px;
      padding: 0.75rem;
      font-size: 1rem;
      border-radius: 6px;
      border: 1px solid #ccc;
      resize: vertical;
      font-family: monospace;
      box-sizing: border-box;
      margin-bottom: 1rem;
      transition: border-color 0.3s ease;
    }
    textarea:focus {
      outline: none;
      border-color: #0176d3;
      box-shadow: 0 0 8px #0176d3aa;
    }
    button {
      background-color: #0176d3;
      color: white;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 700;
      font-size: 1.1rem;
      transition: background-color 0.3s ease;
      display: block;
      margin: 0 auto 1.5rem auto;
      width: 100%;
      max-width: 200px;
    }
    button:hover {
      background-color: #025ea8;
    }
    #response {
      background: #e9f1fa;
      border-radius: 6px;
      padding: 1rem;
      white-space: pre-wrap;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.5;
      min-height: 120px;
      border: 1px solid #c4d7f5;
      color: #024e7f;
      user-select: text;
    }
    .footer {
      text-align: center;
      font-size: 0.9rem;
      color: #666;
      margin-top: 2rem;
    }
    .footer a {
      color: #0176d3;
      text-decoration: none;
    }
    .footer a:hover {
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Workers AI Demo</h1>

    <label for="prompt">Ask me anything:</label>
    <textarea id="prompt" placeholder="Type your question here..."></textarea>
    <button id="submit">Send</button>

    <label for="response">Response:</label>
    <pre id="response">...</pre>

    <div class="footer">
      Powered by <a href="https://developers.cloudflare.com/workers/learning/ai" target="_blank" rel="noopener noreferrer">Cloudflare Workers AI</a> & Gateway AI
    </div>
  </div>

  <script>
    document.getElementById("submit").onclick = async () => {
      const prompt = document.getElementById("prompt").value.trim();
      if (!prompt) {
        alert("Please enter a question!");
        return;
      }
      const resElem = document.getElementById("response");
      resElem.textContent = "Thinking...";
      try {
        const resp = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt })
        });
        if (!resp.ok) throw new Error(await resp.text());
        const data = await resp.json();
        resElem.textContent = "💬 AI Reply:\\n" + data.reply;
      } catch (e) {
        resElem.textContent = "Error: " + e.message;
      }
    };
  </script>
</body>
</html>`;

export default {
  async fetch(request, env) {
    if (request.method === "GET") {
      return new Response(html, {
        headers: { "Content-Type": "text/html;charset=UTF-8" }
      });
    }

    if (request.method === "POST") {
      try {
        const contentType = request.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          return new Response("Content-Type must be application/json", { status: 400 });
        }

        const { prompt } = await request.json();

        const aiResult = await env.AI.run(
          "@cf/meta/llama-3-8b-instruct",
          {
            messages: [
              { role: "system", content: "You are a helpful assistant." },
              { role: "user", content: prompt }
            ]
          },
          {
            gateway: {
              id: "ai-chatbox", // 🔁 Replace with your actual Gateway ID
              skipCache: false,
              cacheTtl: 3600
            }
          }
        );

        return new Response(JSON.stringify({ reply: aiResult.response }), {
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(`Error: ${err.message}`, { status: 500 });
      }
    }

    return new Response("Method not allowed", { status: 405 });
  }
};
