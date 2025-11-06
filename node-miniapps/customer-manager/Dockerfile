FROM --platform=linux/amd64 node:20-slim

WORKDIR /customer-manager

COPY package*.json ./

RUN apt-get update && apt-get install -y python3 make g++ \
    && npm ci --omit=dev && npm rebuild sqlite3 --build-from-source \
    && apt-get clean && rm -rf /var/lib/apt/lists/*
COPY . .

ENV PORT=3000
EXPOSE 3000

CMD ["node", "src/index.js"]
