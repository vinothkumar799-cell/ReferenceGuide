---
number: A
title: Docker CLI Reference
---

## Container Lifecycle

| Command | Description |
|---------|-------------|
| `docker run <image>` | Create and start a container from an image |
| `docker run -d <image>` | Run container in detached mode |
| `docker run --name <name> <image>` | Assign a name to the container |
| `docker run -p <host>:<container> <image>` | Map host port to container port |
| `docker run -v <host>:<container> <image>` | Mount a volume |
| `docker start <container>` | Start a stopped container |
| `docker stop <container>` | Gracefully stop a running container |
| `docker restart <container>` | Restart a container |
| `docker rm <container>` | Remove a stopped container |
| `docker rm -f <container>` | Force remove a running container |

## Image Management

| Command | Description |
|---------|-------------|
| `docker images` | List all images |
| `docker pull <image>` | Download an image from a registry |
| `docker build -t <tag> .` | Build an image from a Dockerfile |
| `docker rmi <image>` | Remove an image |
| `docker tag <src> <target>` | Tag an image with a new name |
| `docker push <image>` | Upload an image to a registry |

## Inspection & Logs

| Command | Description |
|---------|-------------|
| `docker ps` | List running containers |
| `docker ps -a` | List all containers (including stopped) |
| `docker logs <container>` | View container logs |
| `docker logs -f <container>` | Follow log output in real time |
| `docker exec -it <container> sh` | Open an interactive shell inside a container |
| `docker inspect <container>` | View detailed container metadata |
| `docker stats` | Show live resource usage for containers |

## Networks

| Command | Description |
|---------|-------------|
| `docker network ls` | List networks |
| `docker network create <name>` | Create a new network |
| `docker network connect <net> <container>` | Attach container to network |
| `docker network disconnect <net> <container>` | Detach container from network |

## Volumes

| Command | Description |
|---------|-------------|
| `docker volume ls` | List volumes |
| `docker volume create <name>` | Create a new volume |
| `docker volume rm <name>` | Remove a volume |
| `docker volume prune` | Remove all unused volumes |

## Cleanup

| Command | Description |
|---------|-------------|
| `docker container prune` | Remove all stopped containers |
| `docker image prune` | Remove unused images |
| `docker system prune` | Remove all unused containers, networks, images |
| `docker system prune -a` | Remove everything, including unused images |
