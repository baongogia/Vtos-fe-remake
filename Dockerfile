FROM node:18

 WORKDIR /app
 
 COPY . .
 RUN npm install
#  RUN npm audit fix
 RUN npm run build
 EXPOSE 3000
 ENTRYPOINT ["npm", "start"]





 FROM node:18.17.0

 WORKDIR /app
 
 COPY . .
 
 RUN npm install --save canvas
#  RUN npm audit fix --force

 RUN npm run build

 EXPOSE 3000
 
 ENTRYPOINT ["npm", "start"]