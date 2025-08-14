FROM node:18

WORKDIR /app

COPY package*.json ./

RUN npm ci --prefer-offline --no-audit

COPY . .

ENV NODE_OPTIONS="--max_old_space_size=4096"

RUN npm install

RUN npm run build
 
EXPOSE 3000

CMD ["npm", "start"]
