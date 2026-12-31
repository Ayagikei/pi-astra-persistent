import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const modelId = "gpt-6.3-astra";
const requirement = "Persistent mode requires openai/gpt-6.3-astra with ChatGPT sign-in.";

function supported(ctx: ExtensionContext) {
  const model = ctx.model;
  return model?.provider === "openai" && model.id === modelId &&
    model.api === "openai-responses" && model.baseUrl === "https://api.openai.com/v1" &&
    ctx.modelRegistry.isUsingOAuth(model);
}

export default function astraPersistent(pi: ExtensionAPI) {
  let enabled = false;
  function show(ctx: ExtensionContext) {
    if (ctx.hasUI) ctx.ui.setStatus("astra-persistent", enabled && supported(ctx) ? "persistent" : undefined);
  }

  pi.registerFlag("persistent", {
    type: "boolean", default: false,
    description: "Use Astra persistent effort for this session only (ChatGPT sign-in)",
  });
  pi.on("session_start", (event, ctx) => {
    enabled = event.reason === "startup" && pi.getFlag("persistent") === true;
    show(ctx);
  });
  pi.on("model_select", (_, ctx) => {
    if (!supported(ctx)) enabled = false;
    show(ctx);
  });
  pi.registerCommand("persistent", {
    description: "Astra persistent mode for this session: on, off, status",
    async handler(args, ctx) {
      const action = args.trim() || "status";
      if (action === "on" && !supported(ctx)) {
        enabled = false;
        show(ctx);
        return ctx.ui.notify(requirement, "warning");
      }
      if (action === "on" || action === "off") enabled = action === "on";
      else if (action !== "status") return ctx.ui.notify("/persistent on|off|status", "warning");
      show(ctx);
      ctx.ui.notify(`Persistent: ${enabled && supported(ctx) ? "on" : "off"}`);
    },
  });

  pi.on("before_provider_request", ({ payload }, ctx) => {
    if (!enabled) return;
    // A headless job must not silently run on a different model or API-key route.
    if (!supported(ctx)) {
      if (ctx.hasUI) ctx.ui.notify(requirement, "error");
      else console.error(requirement);
      ctx.abort();
      return;
    }
    const request = payload as { model?: string; reasoning?: Record<string, unknown> };
    if (request.model !== modelId) return;
    // Codex maps Persistent to "disabled". The public API-key protocol is different.
    return { ...request, reasoning: { ...request.reasoning, effort: "disabled" } };
  });
}
