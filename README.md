# Google Image Searcher

API server that opens a browser (Patchright + ghost-cursor), logs into Gmail, and searches Google Images for any keyword — returning a screenshot of the results.

## Stack

- **[Patchright](https://github.com/Kaliiiiiiiiii-Vinyzu/patchright-nodejs)** — undetected Playwright fork
- **[ghost-cursor-patchright-core](https://www.npmjs.com/package/ghost-cursor-patchright-core)** — human-like mouse movements
- **Express** — API server

## Setup

```bash
npm install
npm run install-browser   # installs Chrome for Patchright
```

## Run

```bash
npm start
# Server starts on http://localhost:3000
```

## API Endpoints

### `POST /login`

Login to Gmail. Body (optional — defaults are built-in):

```json
{ "email": "user@example.com", "password": "yourpassword" }
```

### `GET /search?keyword=cats`

Searches Google Images for the given keyword and returns a screenshot path.

**Response:**

```json
{
  "success": true,
  "keyword": "cats",
  "screenshot": "/screenshots/cats_1714830000000.png",
  "message": "Screenshot taken for \"cats\""
}
```

### `POST /close`

Closes the browser session.

## Screenshots

Screenshots are saved in the `screenshots/` directory and served statically at `/screenshots/`.
