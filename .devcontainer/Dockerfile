# Start from an updated Node image (current LTS/Current) and add Java & Maven
FROM node:current-bookworm

# Install Java 21 (Temurin) + Maven
RUN apt-get update && apt-get install -y curl gnupg apt-transport-https ca-certificates \
 && mkdir -p /etc/apt/keyrings \
 && curl -fsSL https://packages.adoptium.net/artifactory/api/gpg/key/public | gpg --dearmor -o /etc/apt/keyrings/adoptium.gpg \
 && echo "deb [signed-by=/etc/apt/keyrings/adoptium.gpg] https://packages.adoptium.net/artifactory/deb bookworm main" > /etc/apt/sources.list.d/adoptium.list \
 && apt-get update && apt-get install -y temurin-21-jdk maven git \
 && npm i -g @angular/cli@latest \
 && useradd -m -s /bin/bash vscode \
 && mkdir -p /workspaces/app \
 && chown -R vscode:vscode /workspaces

USER vscode
WORKDIR /workspaces/app

# Helpful envs
ENV JAVA_HOME=/usr/lib/jvm/temurin-21-jdk
ENV PATH=$PATH:/usr/lib/jvm/temurin-21-jdk/bin
