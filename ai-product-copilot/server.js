const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8" };

function send(res, status, data, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type, "X-Content-Type-Options": "nosniff" });
  res.end(type.startsWith("application/json") ? JSON.stringify(data) : data);
}
function demoOutput(input) {
  const audience = input.audience || "target users";
  const problem = input.problem || "the workflow is currently fragmented";
  const feature = input.feature || "the proposed feature";
  return {
    mode: "demo",
    prd: {
      title: feature,
      summary: "Help " + audience + " solve this problem: " + problem + ".",
      problem_statement: problem,
      target_users: audience,
      goals: ["Reduce time to complete the core task", "Improve successful task completion", "Make the experience understandable without training"],
      non_goals: ["Replacing human judgment", "Building unrelated platform capabilities"],
      user_stories: [
        { story: "As a " + audience + ", I want a clear guided flow so I can complete the task confidently.", priority: "P0", acceptance_criteria: ["The primary action is visible", "Required inputs are validated", "A clear success or error state is shown"] },
        { story: "As a user, I want to review the result before acting on it.", priority: "P1", acceptance_criteria: ["The result is editable", "The user can regenerate or discard it"] }
      ],
      requirements: ["Capture the minimum context required", "Generate a structured result", "Allow user review and correction", "Record outcome events for measurement"],
      risks: ["Ambiguous input may produce irrelevant output", "Users may over-trust generated content"],
      open_questions: ["Which user segment should be prioritised first?", "What is the baseline task-completion time?"]
    },
    evaluation: {
      metrics: [
        { name: "Task completion rate", definition: "Share of sessions completing the primary task", target: "Establish baseline; improve in experiment" },
        { name: "Time to first useful result", definition: "Median time from brief submission to an accepted result", target: "Measure p50 and p90" },
        { name: "Edit / rejection rate", definition: "Share of generated results materially edited or rejected", target: "Segment by use case" }
      ],
      test_cases: [
        { input: "A complete, specific brief", expected: "A coherent PRD with measurable goals and testable acceptance criteria" },
        { input: "A vague one-line brief", expected: "Explicit assumptions and useful open questions; no invented facts" },
        { input: "A brief with conflicting requirements", expected: "Conflict surfaced as a risk or clarification question" }
      ],
      rubric: ["Relevance to stated user problem (1-5)", "Acceptance criteria are testable (1-5)", "No unsupported claims (1-5)", "Risks and edge cases are surfaced (1-5)"]
    }
  };
}
async function generate(input) {
  if (!process.env.OPENAI_API_KEY) return demoOutput(input);
  const prompt = `You are a senior product manager. Convert the supplied feature brief into a rigorous, concise product requirements document and an LLM evaluation plan. Do not invent evidence, baselines, customer quotes, or commitments. Label assumptions and ask open questions. Return ONLY valid JSON with keys prd and evaluation. prd keys: title, summary, problem_statement, target_users, goals (array), non_goals (array), user_stories (array of {story,priority,acceptance_criteria}), requirements (array), risks (array), open_questions (array). evaluation keys: metrics (array of {name,definition,target}), test_cases (array of {input,expected}), rubric (array). Feature brief: ${JSON.stringify(input)}`;
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Authorization": "Bearer " + process.env.OPENAI_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", temperature: 0.2, response_format: { type: "json_object" }, messages: [{ role: "user", content: prompt }] })
  });
  if (!response.ok) throw new Error("AI provider request failed (" + response.status + "). Check API configuration and try again.");
  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error("The AI provider returned an empty response.");
  return { mode: "ai", ...JSON.parse(content) };
}
const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
    return send(res, 200, fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), MIME[".html"]);
  }
  if (req.method === "GET" && req.url === "/styles.css") return send(res, 200, fs.readFileSync(path.join(ROOT, "styles.css"), "utf8"), MIME[".css"]);
  if (req.method === "GET" && req.url === "/app.js") return send(res, 200, fs.readFileSync(path.join(ROOT, "app.js"), "utf8"), MIME[".js"]);
  if (req.method === "POST" && req.url === "/api/generate") {
    let body = "";
    req.on("data", chunk => { body += chunk; if (body.length > 20000) req.destroy(); });
    req.on("end", async () => {
      try {
        const input = JSON.parse(body || "{}");
        if (!input.feature || !input.problem) return send(res, 400, { error: "Feature name and problem are required." });
        const result = await generate(input);
        send(res, 200, result);
      } catch (error) { send(res, 502, { error: error.message || "Unable to generate the product brief." }); }
    });
    return;
  }
  send(res, 404, { error: "Not found" });
});
server.listen(PORT, () => console.log("AI Product Copilot running at http://localhost:" + PORT));
