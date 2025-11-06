FROM php:8.2-apache

# Abilita estensioni
RUN docker-php-ext-install mysqli pdo pdo_mysql

# Imposta i permessi per Apache (www-data)
RUN chown -R www-data:www-data /var/www/html \
    && chmod -R 755 /var/www/html

# Abilita moduli utili di Apache
RUN a2enmod rewrite

# Espone la porta 80
EXPOSE 80
