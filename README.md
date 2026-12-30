# mejenguerOS ⚽

mejenguerOS helps friends organize pickup soccer games. The name combines *mejenga*, a Costa Rican term for a pickup game, with *OS* (operating system).

**New to the project?** The [architecture and development guide](docs/CONTEXTO.md) explains how a game works, where to change each behavior, and how to verify your changes. Contributors, Codex, and Claude share this guide.

## 🚀 Technology stack

- [Next.js](https://nextjs.org/) for the frontend and API routes
- [TypeScript](https://www.typescriptlang.org/)
- [MUI v7](https://mui.com/) for the user interface
- [Node.js](https://nodejs.org/) as the runtime
- MongoDB with Mongoose

## 📦 Setup

Configure your [local environment](docs/CONTEXTO.md#local-environment) first. The repository tracks `pnpm-lock.yaml`.

```bash
# Install dependencies
pnpm install --frozen-lockfile

# Start the development server
pnpm dev

# Build and serve the production app
pnpm build
pnpm start
```
