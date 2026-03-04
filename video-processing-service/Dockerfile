#Use node
From node:18

#Set the working directory
WORKDIR /app

#Copy our package.json and package-lock.json over to the container
COPY package*.json ./

#Install ffmpeg in the container
RUN apt-get update && apt-get install -y ffmpeg

#Install our dependencies
RUN npm install

#Copy the rest of our code
COPY . .

#Make port 3000 available
EXPOSE 3000

#Run npm start
CMD ["npm", "start"]
