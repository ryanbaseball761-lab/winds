FROM node:22-alpine
WORKDIR /app
COPY market.js airports.json aircraft.json ./
ENV PORT=8787 DATA_DIR=/data
VOLUME /data
EXPOSE 8787
CMD ["node", "market.js"]
