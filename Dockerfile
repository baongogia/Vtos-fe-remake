FROM node:18

 WORKDIR /app
 
 COPY . .
 RUN npm install
#  RUN npm audit fix
 RUN npm run build
 EXPOSE 3000
 ENTRYPOINT ["npm", "start"]