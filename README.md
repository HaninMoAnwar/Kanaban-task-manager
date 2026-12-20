# Kanban Task Manager

A Kanban board for organizing tasks across three stages, built with TypeScript and Tailwind CSS.

[**Live Demo**](https://haninmoanwar.github.io/Kanaban-task-manager/)

## Features

- Three columns: **To Do**, **In Progress**, and **Completed**, each with a task counter.
- **Create New Task** form (opened with the "+" button) with:
  - Title (required)
  - Priority: Low, Medium (default), or High
  - Due date
  - Description (up to 500 characters, with a live character counter)
- Task creation can be cancelled without saving.

## Built With

- TypeScript
- Tailwind CSS
- HTML5
- Font Awesome for icons

## Project Structure

```
Kanaban-task-manager/
├── index.html
├── src/            # TypeScript source and Tailwind input
├── dist/           # Compiled output
├── package.json
└── tsconfig.json
```

## Run Locally

```bash
npm install
```

Then build the project using the scripts defined in `package.json` and open `index.html`.
