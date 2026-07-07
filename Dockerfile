FROM oven/bun:1 as base
WORKDIR /app

# Install dependencies
COPY package.json bun.lockb ./
RUN bun install

# Copy source code
COPY . .

# Build the project (dist output)
RUN bun run build

# Expose dev port just in case (though we deploy the static files)
EXPOSE 1200

CMD ["bun", "run", "dev"]
