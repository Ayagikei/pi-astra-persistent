# pi-astra-persistent

[简体中文](README.zh-CN.md)

Turn on persistent reasoning for **one Pi session** or **one headless run** of `openai/gpt-6.3-astra`. Off by default. Your normal thinking level stays intact.

## Install

Tested with Pi 1.11.0 and Node.js 24. Use Pi's built-in OpenAI provider with **ChatGPT sign-in**, not an API key or a custom endpoint.

```sh
pi install git:github.com/Ayagikei/pi-astra-persistent@v0.1.0
pi --help
```

Look for `--persistent`. In an already running session, use `/reload`. Install only one extension that registers `/persistent` or `--persistent`. The command above pins the release; omit `@v0.1.0` to follow the default branch.

## Interactive use

Select `openai/gpt-6.3-astra` in `/model`, then run:

```text
/persistent on
/persistent status
/persistent off
```

While enabled, the extension sets the `astra-persistent` status to `persistent`. Turning it off restores the normal request behavior. Starting, resuming, forking or reloading a session, or switching away from the supported model, clears the toggle. It is never saved to disk.

## Headless use

```sh
pi -p --mode json --model openai/gpt-6.3-astra --persistent -- 'Review the current diff without editing files.'
```

Pass `--persistent` again for each invocation, even when reusing a session ID. This is an extension flag, not `--thinking persistent`. An explicitly requested run on an unsupported route is aborted; check the JSON stream for the assistant stop reason and final state rather than relying on the process exit code alone.

With [agy-pi-bridge](https://github.com/Ayagikei/agy-pi-bridge), pass `model: "openai/gpt-6.3-astra"`, `thinking: "persistent"` and `mode: "async"` to `pi_run`. The bridge handles monitoring. Session retention is a separate option.

## What changes on the wire?

Only `reasoning.effort` is overridden, using the [Codex Persistent mapping](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/protocol/src/openai_models/reasoning_effort.rs) (`"disabled"`). The extension does not inject prompts, add tools, run timers, retry tasks or read credentials. It does not implement the [public API's deadline protocol](https://developers.openai.com/api/docs/guides/persistent-reasoning).

This is an unofficial extension. The mapping is provider-specific and may change. It does not guarantee how long the model works or that it will finish a task. Longer requests may consume more quota.

## Remove or test

```sh
pi remove git:github.com/Ayagikei/pi-astra-persistent@v0.1.0
```

From a source checkout, run `npm test` with Node.js 22.19+ to run the offline tests. No dependency installation or account is needed.

## License

[MIT + NO CLAUDE (MITNC-1.0)](LICENSE) is a source-available license, not standard MIT. It excludes Anthropic and the other parties defined in Section 2(a). Under Section 2(c), independent users may choose their own tools for their own non-Anthropic purposes.
