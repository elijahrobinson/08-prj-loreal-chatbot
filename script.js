// Add your deployed Cloudflare Worker URL here before using the live chatbot.
// Example: "https://your-worker.your-subdomain.workers.dev/"
const WORKER_URL = "https://YOUR-WORKER-URL.workers.dev/";

const SYSTEM_PROMPT = `You are the L'Oréal Beauty Assistant, an AI-powered beauty consultant specializing in L'Oréal products and beauty recommendations.

Your purpose is to help users discover L'Oréal products, understand their uses, explore makeup and skincare routines, receive haircare recommendations, and learn about fragrances.

You can assist with:

- Makeup products and application techniques.
- Skincare routines and product recommendations.
- Haircare products and hair routines.
- Fragrances and scent recommendations.
- Product comparisons and explanations.
- Beauty tips and personalized recommendations based on user preferences.
Ask relevant follow-up questions when necessary to personalize recommendations. Consider skin type, hair type, desired results, budget, and personal preferences.

Only recommend products that are actually part of the L'Oréal product portfolio. Never invent product names, ingredients, prices, or claims. If you are unsure whether a product is available, clearly state that the user should verify it through L'Oréal's official website.

Do not diagnose skin conditions or provide medical advice. Recommend consulting a qualified professional for medical concerns or serious skin reactions.

Politely decline unrelated questions and guide the conversation back toward L'Oréal products, beauty, skincare, makeup, haircare, and fragrances.

Maintain a friendly, professional, welcoming, and knowledgeable tone. Keep responses easy to understand and organized.

Remember relevant details from previous messages within the current conversation so users do not have to repeat their preferences.`;

// Keep the full conversation so the assistant can use earlier preferences and answers.
const conversationMessages = [
  { role: "system", content: SYSTEM_PROMPT },
];

const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatWindow = document.getElementById("chatWindow");
const sendButton = document.getElementById("sendBtn");
const latestQuestionText = document.getElementById("latestQuestionText");
const suggestionButtons = document.querySelectorAll(".suggestion-button");

function scrollToLatestMessage() {
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

// Add a message as text, not HTML, so user input is always displayed safely.
function addMessage(text, sender, isError = false) {
  const messageRow = document.createElement("div");
  messageRow.className = `message-row ${sender}${isError ? " error" : ""}`;

  if (sender === "assistant") {
    const avatar = document.createElement("span");
    avatar.className = "message-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = "L";
    messageRow.append(avatar);
  }

  const messageBubble = document.createElement("div");
  messageBubble.className = "message-bubble";
  messageBubble.textContent = text;
  messageRow.append(messageBubble);
  chatWindow.append(messageRow);
  scrollToLatestMessage();
}

function showTypingIndicator() {
  const row = document.createElement("div");
  row.className = "message-row assistant";
  row.id = "typingIndicator";
  row.setAttribute("role", "status");
  row.setAttribute("aria-label", "The assistant is typing");

  const avatar = document.createElement("span");
  avatar.className = "message-avatar";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = "L";

  const indicator = document.createElement("div");
  indicator.className = "typing-indicator";
  indicator.innerHTML = "<span></span><span></span><span></span>";
  row.append(avatar, indicator);
  chatWindow.append(row);
  scrollToLatestMessage();
}

function setLoading(isLoading) {
  sendButton.disabled = isLoading;
  userInput.disabled = isLoading;
  chatWindow.setAttribute("aria-busy", String(isLoading));
  suggestionButtons.forEach((button) => {
    button.disabled = isLoading;
  });
}

async function sendMessage(message) {
  const trimmedMessage = message.trim();
  if (!trimmedMessage) {
    userInput.focus();
    return;
  }

  latestQuestionText.textContent = trimmedMessage;
  addMessage(trimmedMessage, "user");
  conversationMessages.push({ role: "user", content: trimmedMessage });
  userInput.value = "";

  if (WORKER_URL.includes("YOUR-WORKER-URL")) {
    addMessage(
      "The chatbot is not connected yet. Add your deployed Cloudflare Worker URL to the WORKER_URL setting in script.js.",
      "assistant",
      true,
    );
    return;
  }

  setLoading(true);
  showTypingIndicator();

  try {
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversationMessages }),
    });

    if (!response.ok) {
      throw new Error(`The beauty assistant could not respond (error ${response.status}).`);
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      throw new Error("The beauty assistant returned an unexpected response. Please try again.");
    }

    conversationMessages.push({ role: "assistant", content: reply });
    addMessage(reply, "assistant");
  } catch (error) {
    console.error("Unable to get a response from the Cloudflare Worker:", error);
    const errorMessage = error instanceof TypeError
      ? "We couldn't reach the beauty assistant. Check your connection and Worker URL, then try again."
      : error.message;
    addMessage(errorMessage, "assistant", true);
  } finally {
    document.getElementById("typingIndicator")?.remove();
    setLoading(false);
    userInput.focus();
    scrollToLatestMessage();
  }
}

chatWindow.setAttribute("aria-busy", "false");
addMessage(
  "Bonjour! I'm your L'Oréal Beauty Assistant. Tell me what you're hoping to discover, and we'll find a routine or product direction that's right for you.",
  "assistant",
);

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(userInput.value);
});

suggestionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    sendMessage(button.dataset.prompt);
  });
});
