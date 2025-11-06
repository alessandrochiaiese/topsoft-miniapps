FROM node:20-slim

WORKDIR /usr/src/app

COPY package*.json ./

RUN apt-get update && apt-get install -y python3 make g++ \
 && npm ci --omit=dev && npm rebuild sqlite3 --build-from-source \
 && apt-get clean && rm -rf /var/lib/apt/lists/*
 
COPY . .

CMD ["node", "src/index.js"]
