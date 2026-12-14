FROM node:24-bookworm-slim AS ui
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

FROM gradle:8.14.3-jdk21 AS server
WORKDIR /home/gradle/project
COPY build.gradle settings.gradle ./
COPY src ./src
COPY --from=ui /app/out ./frontend/out
RUN gradle --no-daemon bootJar

FROM eclipse-temurin:21-jre
COPY --from=server /home/gradle/project/build/libs/game.jar /game.jar
USER 10001
EXPOSE 8080
ENTRYPOINT ["java","-XX:MaxRAMPercentage=55","-jar","/game.jar"]