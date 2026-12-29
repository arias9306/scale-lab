# scale-lab

What happens when an AI agent has to work with 1,000 internal operations?

This lab, built with [Mastra](https://mastra.ai), starts with one agent that gets every operation as a tool, then moves to a small main agent that delegates to specialists. A script measures how much text each design sends to the model.

The setting is the back office of an online shop. All data and services are fake and live in memory.

## Results

Output of `pnpm measure`, for the first model call of the request "Refund order A-1001":

| Design | Tools sent | Tokens of tools |
| --- | ---: | ---: |
| One big agent | 1,000 | ~216,000 |
| Main agent | 4 | ~1,540 |

With the main agent, the whole refund takes four model calls (two by the main agent, two by billing) and about 4,200 tokens in total, messages included.

Token counts are estimates, at about four characters per token.

## How it works

```mermaid
flowchart LR
    staff([Staff request]) --> operations[operations<br/>main agent]
    operations --> billing[billing<br/>2 tools]
    operations --> orders[orders<br/>2 tools]
    operations --> backOffice[backOffice<br/>searches 400 read-only tools]
    operations --> damagedParcel[[damagedParcel<br/>workflow]]
```

| Idea | Where |
| --- | --- |
| **Delegate.** The main agent does no work itself. It picks a specialist or a workflow. | [`agents/operations.ts`](src/mastra/agents/operations.ts) |
| **Build tools around tasks.** One `refundOrder` tool replaces a chain of service calls. | [`tools/billing.ts`](src/mastra/tools/billing.ts), [`tools/orders.ts`](src/mastra/tools/orders.ts) |
| **Load rare tools on demand.** The back office agent searches for a tool and loads the best three matches. | [`agents/back-office.ts`](src/mastra/agents/back-office.ts) |
| **Use a workflow for a fixed process.** Code, not the model, decides the order of the steps for a damaged parcel. | [`workflows/damaged-parcel.ts`](src/mastra/workflows/damaged-parcel.ts) |
| **Pass on less context.** Specialists get only the last four chat messages, and the model sees a short version of long API answers. | [`agents/operations.ts`](src/mastra/agents/operations.ts), [`tools/raw.ts`](src/mastra/tools/raw.ts) |
| **Check permissions in code.** The rules live in the service layer, so a prompt cannot get around them. | [`services/shop.ts`](src/mastra/services/shop.ts) |

## Getting started

You need Node.js 22.13 or later and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm measure
```

`pnpm measure` needs no API key: a scripted fake model stands in for OpenAI, while the agents, tools and workflow run for real.

The other commands call OpenAI, so put a key in a `.env` file first:

```sh
OPENAI_API_KEY=your-key
```

| Command | What it does | Needs a key |
| --- | --- | :---: |
| `pnpm measure` | Runs four scenarios and prints the tools and tokens sent in each model call | No |
| `pnpm routing` | Sends eight requests to the real model and checks that each goes to the right place. No tool is run. | Yes |
| `pnpm dev` | Starts the Mastra dev server and Studio, to chat with the agents | Yes |
| `pnpm build` | Builds the server for production | No |
| `pnpm start` | Starts the built server | Yes |

The model is set in [`src/mastra/model.ts`](src/mastra/model.ts).

## Roles

The role comes from `role` in the request context. Without one, the user is a `viewer`, so refunds in Studio are refused until you set it.

| Role | Look things up | Change an address | Refund or replace |
| --- | :---: | :---: | --- |
| `viewer` | Yes | No | No |
| `support` | Yes | Yes | Up to €100 |
| `manager` | Yes | Yes | Any amount |

The lab has no login. In a real app, the server must set the role after login and never accept it from the client.

## Sample orders

| Order | Customer | Item | Total | Status |
| --- | --- | --- | ---: | --- |
| `A-1001` | mia@example.com | Desk lamp | €49.00 | Delivered |
| `A-1002` | mia@example.com | Office chair | €249.00 | Delivered |
| `A-1003` | noah@example.com | Notebook set | €18.00 | Packing |

Some requests to try:

- "What did mia@example.com order?"
- "Send A-1003 to 5 Sample Street, Bremen instead."
- "The chair in A-1002 arrived broken, they want a refund."
- "Which supplier contracts have expired?"

Restarting the server resets the data.

## Project structure

```
src/
├── lab/            Measurement and routing scripts, and the fake model
└── mastra/
    ├── agents/     Main agent, specialists, and the big agent for comparison
    ├── services/   Fake shop, and the 1,000 generated operations
    ├── tools/      Task tools, and one raw tool per operation
    ├── workflows/  Damaged parcel process
    ├── index.ts    Registers the agents and the workflow
    ├── model.ts    The model, with a meter that logs what it is sent
    └── role.ts     Reads the role from the request context
```
