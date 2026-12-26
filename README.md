<div align="center">
  <img src="app/icon.svg" alt="" width="72" height="72" />
  <h1>Lucid</h1>
  <p><strong>See through your code.</strong></p>
  <p>Paste any code and get a clear, structured AI explanation, written for your level.</p>
  <p><a href="https://lucid-khaki-three.vercel.app"><strong>Try the demo</strong></a> (sample answers for the built-in examples: the live AI runs on your own computer)</p>
</div>

![Lucid's landing page](docs/landing.jpg)

![The Lucid app, with the code editor on the left and the explanation panel on the right](docs/app.jpg)

## Features

- **Five modes:** explain line by line, analyze complexity, find bugs, optimize, or convert to another language.
- **Three levels:** the same code explained for a beginner, an intermediate or an expert.
- **Live answers:** text appears as the AI writes it, and you can stop it at any time.
- **A real code editor:** Monaco, the editor inside VS Code, with syntax highlighting and language detection for 14 languages.
- **History:** your last 20 explanations, saved only in your browser.
- **Free and private by default:** the AI runs on your own computer through Ollama. You can switch to Claude with one setting.
- **Copy or download** any explanation as Markdown.
- **Made for everyone:** dark and light themes, phone to desktop layouts, full keyboard support and reduced motion.

## Tech stack

| Part      | Choice                                                       |
| --------- | ------------------------------------------------------------ |
| Framework | Next.js 16 (App Router), React 19, TypeScript in strict mode |
| Styling   | Tailwind CSS 4, shadcn/ui, Framer Motion                     |
| Editor    | Monaco                                                       |
| AI        | Ollama (free, on your computer) or the Claude API            |
| Rendering | react-markdown, with Shiki for code blocks                   |
| Hosting   | Runs locally, or on Vercel                                   |

## How it works

```mermaid
flowchart TB
  subgraph browser["Browser"]
    editor["Code editor"]
    hook["useExplain hook"]
    results["Results panel"]
    history[("History in localStorage")]
  end

  subgraph server["Next.js server"]
    route["POST /api/explain"]
    checks["Validation and rate limit"]
    prompts["Prompt builder"]
    choice{"LUCID_PROVIDER"}
  end

  ollama["Ollama on this computer"]
  claude["Claude API"]

  editor -->|"code, mode, level"| hook
  hook -->|"JSON request"| route
  route --> checks
  checks --> prompts
  prompts --> choice
  choice -->|"ollama (default)"| ollama
  choice -->|"claude"| claude
  ollama -->|"streamed text"| route
  claude -->|"streamed text"| route
  route -->|"one JSON event per line"| hook
  hook --> results
  hook -->|"finished answers"| history
```

1. The browser sends the code and settings to `/api/explain`. It never talks to the AI directly, so any API key stays on the server.
2. The route checks the request, applies the rate limit, builds the prompt and opens a stream to the chosen AI.
3. Each piece of text goes back as one line of JSON: `text`, `done` or `error`. Ending with an explicit `done` lets the app tell a finished answer from a dropped connection.
4. Pressing Stop cancels the request all the way through to the AI, so it doesn't keep working on an answer nobody will read.

### Project structure

```text
app/                  Pages, the API route, and SEO files (sitemap, robots, preview image)
components/landing/   Landing page sections
components/workspace/ The editor, controls, results and history
components/ui/        shadcn/ui building blocks
hooks/                useExplain (one request's state) and useHistory
lib/                  Code shared by the browser and the server
lib/server/           Server-only code: Ollama, Claude, demo answers, prompts, rate limit
types/                Shared TypeScript types
```

## Run it locally

You need Node.js 22.13 or newer in the 22 series, or 24 and up.

1. Install [Ollama](https://ollama.com/download), a free app that runs AI models on your computer, and open it.
2. Download the model. It's about 7.6 GB on a Mac, and works best with at least 16 GB of memory:

   ```bash
   ollama pull qwen3.5:9b
   ```

3. Download and start Lucid, then open <http://localhost:3000>:

   ```bash
   git clone https://github.com/gshreeharshith-hue/lucid.git
   cd lucid
   npm install
   npm run dev
   ```

The first explanation takes longer, because the model has to load. On a smaller computer, use `qwen3.5:4b` (about 4 GB) and set `OLLAMA_MODEL` to match.

### Use Claude instead

Claude gives better answers and works on a public site, but it's a paid service. Run `cp .env.example .env.local`, set `LUCID_PROVIDER=claude`, and add a [Claude API key](https://platform.claude.com/keys/api-keys) as `ANTHROPIC_API_KEY`.

### Environment variables

All of these are optional. Set them in `.env.local`.

| Variable               | What it does                                                                              |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| `LUCID_PROVIDER`       | `ollama` (the default) or `claude`.                                                       |
| `OLLAMA_MODEL`         | The Ollama model to use. Defaults to `qwen3.5:9b`.                                        |
| `OLLAMA_URL`           | Where Ollama is running. Defaults to `http://127.0.0.1:11434`.                            |
| `ANTHROPIC_API_KEY`    | Needed for `claude`. Server only: never add a `NEXT_PUBLIC_` prefix, and never commit it. |
| `CLAUDE_MODEL`         | The Claude model to use. Defaults to `claude-opus-5-6`.                                   |
| `NEXT_PUBLIC_SITE_URL` | The site's full public address. Vercel sets one for you automatically.                    |

### Scripts

| Command                           | What it does                         |
| --------------------------------- | ------------------------------------ |
| `npm run dev`                     | Start the development server         |
| `npm run build`, then `npm start` | Build and run the production version |
| `npm run lint`                    | Check the code with ESLint           |
| `npm run typecheck`               | Check the types                      |
| `npm run format`                  | Format every file with Prettier      |

## Deploy to Vercel

1. Push the project to a GitHub repository.
2. In Vercel, choose [**Add New Project**](https://vercel.com/new) and import the repository. The default build settings are right.
3. Deploy.

**Live explanations need Claude.** Vercel's servers can't reach the Ollama on your computer. Without a Claude key, the public site answers only the built-in examples, using answers saved earlier from Ollama and labelled as samples. They're in `lib/server/samples.json`. A small model makes mistakes, so these were picked from several attempts, some with the model's slower thinking mode on. Everyday answers can be less accurate.

To turn them on:

1. **Set a spend limit first**, under [Spend limits](https://platform.claude.com/spending/spend-limits) in the Claude Console. Anyone who finds the site can use your credit through it.
2. In Vercel, add `LUCID_PROVIDER=claude` and your `ANTHROPIC_API_KEY`, marked as a secret.
3. Redeploy. Running deployments keep the old settings.

**About the rate limit.** Each visitor gets 20 explanations every 10 minutes. The count is kept in memory, and Vercel can run several copies of the server, so it slows down casual abuse but isn't exact. For a firmer limit, add a rate limiting rule for `/api/explain` in Vercel's Firewall, or move the count to a shared store such as Redis.

## Privacy

With Ollama, your code never leaves your computer. With Claude, it goes to the Lucid server and on to the Claude API. Lucid has no database and doesn't save it. History stays in your browser until you clear it.

## What I learned

- **Streaming needs its own error channel.** Once the first text is sent, the HTTP status is already 200. Sending small JSON events, with a clear `done` at the end, is how the app can still report a failure halfway through.
- **Secrets need a hard boundary.** Importing `server-only` makes the build fail if browser code ever reaches the file that uses the API key. That's safer than remembering to be careful.
- **Depend on a shape, not a service.** Both AI services sit behind one small function type, so the API route and the whole interface work the same with either.
- **Model state as one value.** `useExplain` is always in exactly one state: idle, loading, streaming, done or failed. Impossible mixes, like "loading and failed", can't happen.
- **Never trust stored data.** Saved history can be damaged or out of date, so it goes through the same validator as API requests.
- **Accessibility is mostly small details.** Keeping keyboard focus when a button disappears, announcing when an answer is ready, and leaving Undo on screen long enough to reach all needed deliberate work.
- **Check the built page, not just the code.** Setting link preview tags on one page silently removed the shared preview image. Only reading the final HTML showed it.
