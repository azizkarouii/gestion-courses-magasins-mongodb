# Docker setup

This project runs the complete architecture with Docker:

- Angular frontend on `http://localhost:4200`
- Node.js backend API on `http://localhost:3000`
- MongoDB on `mongodb://localhost:27017`

## Start all services

```bash
docker compose up -d --build
```

## Check containers

```bash
docker compose ps
```

## Follow logs

```bash
docker compose logs -f
```

## Stop all services

```bash
docker compose down
```

## Reset database volume

```bash
docker compose down -v
```

MongoDB data is seeded on first startup from `mongodb_script.js`.
