# L'Oréal Beauty Assistant

A responsive beauty-consultant chat experience built with plain HTML, CSS, and JavaScript. The browser sends the conversation to a Cloudflare Worker, which securely calls the OpenAI API using a Worker secret.

## Run the page locally

Open `index.html` with a local static web server or the Codespaces live preview. The page loads without a Worker URL, but it will display a connection reminder when you send a message until the Worker is configured.

In GitHub Codespaces, open the repository's **Code** menu, choose **Codespaces**, and start a codespace. Open `index.html` in the live preview to view the page.

## Connect a Cloudflare Worker

1. Deploy the code in `RESOURCE_cloudflare-worker.js` as a Cloudflare Worker.
2. In the Worker settings, add an encrypted secret named `OPENAI_API_KEY` and set its value to your OpenAI API key. Never put this key in this repository or in a browser file.
3. In `script.js`, replace the placeholder value for `WORKER_URL` near the top with your deployed Worker URL:

   ```js
   const WORKER_URL = "https://YOUR-WORKER-URL.workers.dev/";
   ```

4. Save, reload the page, and test a message. The browser sends a `messages` array, including the system instructions and the conversation so far. The Worker returns the chat completion response.

The starter Worker allows cross-origin requests so a GitHub Pages site can call it. For a public production deployment, consider restricting `Access-Control-Allow-Origin` in the Worker to your own site origin.

## Test before publishing

1. Open the site locally with the Worker URL configured.
2. Try a suggested prompt, send a follow-up question, and verify that the assistant remembers details from earlier messages.
3. Check that the latest-question panel changes with each submission, the typing indicator appears while waiting, and pressing Enter sends the message.
4. Try the page at desktop and mobile widths. If the Worker URL or secret is not configured, check the browser console and Worker logs for the reported connection or configuration error.
5. Publish the static files to GitHub Pages. Keep the Worker endpoint and API key configuration separate; never add the API key to GitHub Pages.

Enjoy building your L’Oréal beauty assistant! 💄
