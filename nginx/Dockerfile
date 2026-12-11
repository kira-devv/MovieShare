FROM nginx:alpine

RUN apk add --no-cache nodejs npm openssl

WORKDIR /app
COPY frontend/ .
RUN npm install
RUN npm run build \
 && mkdir -p /var/www/html \
 && cp -r dist/. /var/www/html/

RUN mkdir -p /etc/nginx/ssl \
 && openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
      -keyout /etc/nginx/ssl/key.pem -out /etc/nginx/ssl/cert.pem \
      -subj "/CN=localhost" \
      -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

COPY nginx/nginx.conf /etc/nginx/nginx.conf

EXPOSE 443
CMD ["nginx", "-g", "daemon off;"]