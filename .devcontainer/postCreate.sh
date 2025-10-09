#!/usr/bin/env bash
set -euo pipefail

npx -y @angular/cli@latest config --global cli.completion.prompted true

# Ensure tools we need are present (devcontainers usually have sudo)
if ! command -v curl >/dev/null || ! command -v unzip >/dev/null; then
  sudo apt-get update
  sudo apt-get install -y curl unzip
fi

########################################
# Angular app (./frontend)
########################################
if [ ! -f "frontend/angular.json" ]; then
  if [ -d "frontend" ] && [ ! -z "$(ls -A frontend 2>/dev/null || true)" ]; then
    echo "⚠️  ./frontend exists but is not an Angular project (no angular.json). Skipping."
  else
    echo "🧱 Creating Angular app in ./frontend ..."
    npx -y @angular/cli@latest new frontend --routing --style=scss --skip-git
  fi
else
  echo "✔ Angular project detected."
fi

# Install frontend deps if present
if [ -f "frontend/package.json" ]; then
  (cd frontend && (npm ci || npm install))
fi

########################################
# Spring Boot app (./backend)
########################################
if [ ! -f "backend/pom.xml" ]; then
  if [ -d "backend" ] && [ ! -z "$(ls -A backend 2>/dev/null || true)" ]; then
    echo "⚠️  ./backend exists but has no pom.xml. Skipping."
  else
    echo "☕ Creating Spring Boot app in ./backend ..."
    mkdir -p backend
    cd backend
    curl -s https://start.spring.io/starter.zip \
      -d type=maven-project \
      -d language=java \
      -d javaVersion=21 \
      -d packaging=jar \
      -d name=backend \
      -d groupId=com.example \
      -d artifactId=backend \
      -d dependencies=web,actuator,devtools \
      -o init.zip
    unzip -q init.zip && rm init.zip
    chmod +x mvnw || true
    cd ..
  fi
else
  echo "✔ Spring Boot project detected."
fi

echo -e "\n✅ postCreate done.
Next steps:
 - Angular:  cd frontend && npx ng serve --proxy-config src/proxy.conf.json --host 0.0.0.0 --port 4200 --no-interactive
 - Spring:   cd backend  && ./mvnw clean spring-boot:run
"