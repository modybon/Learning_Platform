# Engineering lab

An interactive website that teaches system design and software engineering. You learn by doing: every lesson has a live simulation to experiment with, a short article, and a quiz.

- **System design:** 25 lessons, such as load balancing, caching, sharding and the CAP theorem, with eight case studies
- **Software engineering:** 17 lessons, such as clean code, unit tests, version control and technical debt
- **In every lesson:** a 2D or 3D lab with four missions, and a quiz with eight questions on its own page
- **In every module:** a longer test on how its topics connect and differ
- **Interview practice:** eight mock interviews of about 35 minutes. In system design, you draw a system that is tested with load. In software engineering, you write code that hidden tests check.

**Use it online:** <https://modybon.github.io/Learning_Platform/>

There is no account and no database. Your progress is saved in your own browser.

## Setup

You need [Git](https://git-scm.com/downloads) and [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine with Compose). Node.js runs inside the container, so you do not have to install it.

1. Open Docker Desktop and wait until it is running.
2. Download the project:

   ```sh
   git clone https://github.com/modybon/Learning_Platform.git
   cd Learning_Platform
   ```

3. Start it:

   ```sh
   docker compose up -d
   ```

4. Open <http://localhost:5173>.

The first start downloads Node.js and the packages, so it can take a few minutes. If the page does not open yet, follow the progress with `docker compose logs -f web` and wait for the line that shows the address. Press Ctrl+C to leave the log. The site keeps running.

## Everyday commands

Run these in the project folder.

| Command | What it does |
|---|---|
| `docker compose up -d` | Start the site |
| `docker compose stop` | Stop the site |
| `docker compose logs -f web` | Show the server log |
| `docker compose restart` | Restart, and install new packages after a change to `package.json` |
| `docker compose exec web npm test` | Run the automated tests |
| `docker compose exec web npm run typecheck` | Check the types |
| `docker compose exec web npm run build` | Build the site for production into `dist` |
| `docker compose down -v` | Remove the container and its installed packages |

The page updates by itself when you save a file in `src`.

## Publishing

Every push to `main` runs the type check, the tests and the build on GitHub, and then publishes the site with GitHub Pages. If a check fails, the old version stays online. The steps are in `.github/workflows/deploy.yml`.

In a fork, first open **Settings > Pages** and choose **GitHub Actions** as the source.

## Run it without Docker

Use Node.js 24, the version in the container:

```sh
npm install
npx vite
```

Then open <http://localhost:5173>.

## Problems

- **"Cannot connect to the Docker daemon", or an error about a Docker pipe:** Docker Desktop is not running. Open it and try again.
- **"Port is already allocated":** another program uses port 5173. In `compose.yaml`, change `127.0.0.1:5173:5173` to `127.0.0.1:8080:5173`, start again and open <http://localhost:8080>.
- **Styles are missing after you pull many new files:** run `docker compose restart`.

## Project structure

| Folder | Contents |
|---|---|
| `src/sim` | Simulation logic and missions, with their tests |
| `src/labs` | The interactive part of each lesson |
| `src/lessons` | The written part of each lesson |
| `src/content` | Course outline, quiz questions and module tests |
| `src/interview` | The mock interviews and the code runner |
| `src/components`, `src/pages` | The interface |

Built with React, TypeScript, Vite, Tailwind CSS, React Flow, Three.js and Vitest.
