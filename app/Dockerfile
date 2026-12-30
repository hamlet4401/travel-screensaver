FROM node:26-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:26-alpine
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/build build

# Over IPv4 and IPv6, which puts ::ffff: in front of the IPv4 addresses.
ENV HOST=::
ENV PORT=8099
ENV DATA_FOLDER=/data
ENV BODY_SIZE_LIMIT=16M
# Home Assistant asks for the pages to manage from this address, and says how you opened them.
ENV MANAGED_FROM=::ffff:172.30.32.2
ENV PROTOCOL_HEADER=x-forwarded-proto

HEALTHCHECK --start-period=1m --start-interval=1s CMD wget -q --spider http://127.0.0.1:$PORT/robots.txt
CMD ["node", "build"]
