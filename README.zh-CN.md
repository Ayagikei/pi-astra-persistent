# pi-astra-persistent

[English](README.md)

为 Pi 的 `openai/gpt-6.3-astra` 提供持续模式。默认关闭，只对当前会话或单次无头调用生效，不修改原有思考档位。

## 安装

已在 Pi 1.11.0 和 Node.js 24 上验证。请通过 Pi 内置的 OpenAI 提供商使用 **ChatGPT 登录**。不支持 API Key 或自定义端点。

```sh
pi install git:github.com/Ayagikei/pi-astra-persistent@v0.1.0
pi --help
```

确认帮助里有 `--persistent`。已打开的 Pi 会话执行 `/reload`。不要重复安装注册同名命令或参数的扩展。以上命令锁定版本，去掉 `@v0.1.0` 则跟随默认分支。

## 当前会话

在 `/model` 选择 `openai/gpt-6.3-astra` 后使用：

| 命令 | 效果 |
| --- | --- |
| `/persistent on` | 开启，状态栏显示 `persistent` |
| `/persistent status` | 查询当前状态 |
| `/persistent off` | 关闭，继续使用原思考档位 |

开关不写入磁盘。新建、恢复、派生或重载会话，以及离开支持的模型时，开关都会清除。客户端可通过 `astra-persistent` 状态项判断是否开启。

## 无头调用

```sh
pi -p --mode json --model openai/gpt-6.3-astra --persistent -- '只读审查当前改动，列出可复现的问题。'
```

即使复用相同的会话 ID，也要为每次调用单独传 `--persistent`。不要传 `--thinking persistent`。显式开启但模型或登录方式不兼容时，请求会中止。自动化程序应检查 JSON 流中的停止原因和最终状态，不要只看进程退出码。

使用 [agy-pi-bridge](https://github.com/Ayagikei/agy-pi-bridge) 时，可以说「用持续模式让 Pi 审查当前改动，跟到结束」。`pi_run` 单次指定 `model: "openai/gpt-6.3-astra"`、`thinking: "persistent"`、`mode: "async"`。监听由 Bridge 负责，与保留会话上下文的 `sessionMode` 无关。

## 原理与限制

扩展只按 [Codex 的 Persistent 映射](https://github.com/openai/codex/blob/rust-v0.180.0/codex-rs/protocol/src/openai_models/reasoning_effort.rs) 将请求的 `reasoning.effort` 覆盖为 `"disabled"`。不添加提示词、工具、定时器或自动续跑逻辑，不读取登录凭据。它没有实现[公开 API 的 deadline 协议](https://developers.openai.com/api/docs/guides/persistent-reasoning)。

这是非官方扩展，参数映射可能随服务端变化。开启后不保证运行时长或任务完成，长请求可能增加用量。

## 卸载与测试

```sh
pi remove git:github.com/Ayagikei/pi-astra-persistent@v0.1.0
```

在源码目录使用 Node.js 22.19+ 执行 `npm test`，无需安装依赖或登录，测试不联网。

## 许可证

[MIT + NO CLAUDE（MITNC-1.0）](LICENSE) 是源码可见许可，不是标准 MIT。它排除 Anthropic 及第 2(a) 条定义的相关方。根据第 2(c) 条，独立用户为自身而非 Anthropic 的目的使用本项目时，可以自行选择工具。
