FROM node:20-alpine

WORKDIR /server

COPY package.json yarn.lock .yarnrc.yml ./

RUN yarn install

COPY . .

EXPOSE 9001

CMD ["./start.sh"]
