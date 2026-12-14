<p align="center">
  <a href="https://game9khub.vercel.app">
    <img src="https://game9khub.vercel.app/icon-512.png" height="96" style="margin-right: 10px;">
    <h1 align="center">Game9K</h1>
    <p align="center">Track, rate, and manage your gaming journey</p>
  </a>
</p>

---
## Table of Contents

- [About](#about)
  - [Features](#features)
- [Running Locally](#running-locally)
  - [Database](#database)
- [Environment Variables](#environment-variables)
- [Contribution](#contribution)
- [API Documentation](#api-documentation)
- [IGDB](#igdb)
- [Two game catalogues](#two-game-catalogues)
- [Inspirations](#inspirations)
- [License](#license)


---
## About

Game9K is a comprehensive game tracking platform designed to help you manage your video game collection, track your progress, and share your gaming experiences. Built with modern web technologies, it offers a seamless experience across all devices.

### Features

- **Multiple Authentication Methods:** Sign in using Google, Discord, or Steam accounts.
- **Complete Game Database:** Access detailed information about games worldwide using the IGDB API.
- **Advanced Search & Filtering:** Find games using advanced filters including Genres, Platforms, and more.
- **Streamlined Backlog System:** Track games with a simplified status system:
  - **Playing**: Currently playing
  - **Played**: Games you've finished
  - **Dropped**: Games you've stopped playing
  - **Plan to Play**: Games you want to play
- **Review System:** Rate games from 1-5 stars and write detailed reviews to share your thoughts.
- **User Profiles:** Customize your public profile with a biography and privacy settings. Choose what information to share with others.
- **Administration Dashboard:** Comprehensive tools for moderators to manage the platform.
- **Modern UI/UX:** Enjoy a clean, responsive design with light and dark mode support.
- **Report System:** Report inappropriate content to help maintain a positive community.
- **Terms of Service & Privacy Policy:** Clear guidelines and policies for all users.

---
## Two game catalogues

Game9K ships two deliberately separate catalogues, and the split is visible in
both the data model and the interface:

| | **IGDB backlog** | **PlayCombo arcade** |
|---|---|---|
| What it is | Games you track | Browser games you play now |
| Data | IGDB API, referenced by ID | `src/data/playcombo-games.json` (static, 444 games) |
| Routes | `/game/[slug]`, `/search` | `/play`, `/play/[id]` |
| Per-user state | Status, rating, review, reports | None - nothing is persisted |
| Component | `GameCard`, `GameSection` | `PlayComboCard`, `PlayComboSourceBadge` |
| Languages | IGDB free text stays as supplied | UI chrome translated, game text English |

The arcade is mirrored from
[khanhlegood2/giochi-playcombo](https://github.com/khanhlegood2/giochi-playcombo)
and grouped into 14 categories (see `src/data/playcombo.ts`). It sits above the
IGDB shelves on the homepage and has its own entry in the navbar, because it is
the only way to play something without an account. Every surface that shows
these games labels the source, so an embedded third-party game is never mistaken
for something in your backlog.

The catalogue file is generated, not hand-edited: `src/data/playcombo-games.ts`
validates it at build time and drops anything that does not match the expected
shape.

---
## Running locally

Clone the project

```bash
  git clone https://github.com/xuankhanh1612/game9khub.git
```

Enter the project directory

```bash
  cd game9khub
```

Install dependencies

```bash
  npm install
```

Start the server

```bash
  npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Database

Enter the database directory

```bash
  cd database
```

Run Docker Compose

```bash
  docker compose up -d
```

Edit the .env file in the root directory

- `DATABASE_URL="postgresql://user:password@localhost:5432/auth_db"`

Run Prisma migrations

```bash
  npx prisma migrate dev
```

Generate Prisma client

```bash
  npx prisma generate
```

Your database is now ready to use.

---
## Environment Variables

Enter the project directory

```bash
  cd game9khub
```

Copy .env.example to .env

```bash
  cp .env.example .env
```

Update the .env file with the necessary configuration values.

---
## Contribution

Contributions are welcome and much appreciated! If you want to help improve Game9K please read `CONTRIBUTING.md`

Please follow the `code of conduct` of this project.

---
## API Documentation

For comprehensive API documentation, please visit our interactive Swagger documentation:

 [View API Documentation](https://game9khub.vercel.app/api-docs.html)

Or run the project locally and visit:
`http://localhost:3000/api-docs.html`

The API documentation includes detailed information about all available endpoints, request/response formats, and authentication requirements.

---
## IGDB
All game data is provided by IGDB
- [IGDB](https://www.igdb.com)
- [Discord](https://discord.com/invite/igdb)
- [X (Old Twitter)](https://x.com/IGDBcom)

---
## Inspirations

- [GameGator](https://gamegator.net)
- [Backloggd](https://backloggd.com)
- [Infinite Backlog](https://infinitebacklog.net)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
