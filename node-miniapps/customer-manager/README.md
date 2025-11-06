Mini gestione anagrafica clienti
Descrizione:
Creare una semplice applicazione CRUD per la gestione dei clienti di un’azienda.

Funzionalità:
• Login utente (admin)
• Inserimento, modifica, cancellazione e ricerca clienti
• Ogni cliente ha: nome, cognome, email, telefono, partita IVA, data inserimento
• Possibilità di esportare la lista clienti in formato CSV

---

# DB SCHEMA
## Users
- id 
- username
- name
- password
- gender
- location

## Customers
- id 
- nome
- cognome
- email 
- telefono
- partita IVA
- data inserimento

---

# Tree
src
-db
--connector.ejs
-routes
--index.js
--auth.ejs
--customer.ejs
-views
--login.ejs
--register.ejs
--change-password.ejs
--success.ejs
--error.ejs
-index.js