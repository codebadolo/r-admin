# Back-office RohStore — image de production : construction (react-scripts) puis fichiers statiques servis par Nginx.
# Développement local : `npm start` (port 3100), voir README.
FROM node:22-alpine AS construction
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Adresse publique de l'API, intégrée au moment de la construction (ex. https://api.rohstore.bf/api)
ARG REACT_APP_API_URL
RUN test -n "$REACT_APP_API_URL" || (echo "REACT_APP_API_URL est obligatoire pour l'image de production" && exit 1)
ENV REACT_APP_API_URL=$REACT_APP_API_URL GENERATE_SOURCEMAP=false
RUN npm run build

FROM nginx:1.27-alpine
COPY deploiement/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=construction /app/build /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
