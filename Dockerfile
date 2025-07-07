FROM node:18

 WORKDIR /app
 
 COPY . .
 RUN npm install
#  RUN npm audit fix
 RUN NODE_OPTIONS=--max_old_space_size=8192 npm run build
 EXPOSE 3000
 ENTRYPOINT ["npm", "start"]
