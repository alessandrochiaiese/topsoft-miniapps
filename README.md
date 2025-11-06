

Aggiungi nel file hosts:

127.0.0.1 php.localhost
127.0.0.1 node.localhost


Avvia:

docker-compose up -d --build

Apri nel browser:

http://php.localhost

http://node.localhost

Dashboard Traefik (facoltativa):
http://localhost:8080



mkdir letsencrypt
touch letsencrypt/acme.json
chmod 600 letsencrypt/acme.json
