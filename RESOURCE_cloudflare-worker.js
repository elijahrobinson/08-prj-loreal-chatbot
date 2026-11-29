export default {
  async fetch(request, env) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Use POST to send a chat message.' }), {
        status: 405,
        headers: corsHeaders
      });
    }

    const apiKey = env.OPENAI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'The OPENAI_API_KEY Worker secret is not configured.' }), {
        status: 500,
        headers: corsHeaders
      });
    }

    const apiUrl = 'https://api.openai.com/v1/chat/completions';
    let userInput;
    try {
      userInput = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Request body must be valid JSON.' }), {
        status: 400,
        headers: corsHeaders
      });
    }

    if (!userInput || !Array.isArray(userInput.messages) || userInput.messages.length === 0) {
      return new Response(JSON.stringify({ error: 'A non-empty messages array is required.' }), {
        status: 400,
        headers: corsHeaders
      });
    }

    const requestBody = {
      model: 'gpt-4.1',
      messages: userInput.messages,
      max_completion_tokens: 300,
    };

    let response;
    try {
      response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });
    } catch {
      return new Response(JSON.stringify({ error: 'Could not reach the OpenAI API.' }), {
        status: 502,
        headers: corsHeaders
      });
    }

    const responseText = await response.text();

    return new Response(responseText, {
      status: response.status,
      headers: corsHeaders
    });
  }
};
