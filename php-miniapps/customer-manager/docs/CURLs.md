# CURLs

1. Leggere tutti i record
```bash
curl -X GET http://localhost:3000/customers
```
2. Leggere un record per id
```bash
curl -X GET http://localhost:3000/customer/1
```
3. Creare un nuovo record
```bash
curl -X POST http://localhost:3000/customer \
  -H "Content-Type: application/json" \
  -d '{"first_name": "mario", "last_name": "rossi", "email": "mario.rossi@libero.it", "phone": "3219876543", "vat_number": "12345678901", "created_at": 1761932708604}'
```
4. Aggiornare un record esistente per id
```bash
curl -X PUT http://localhost:3000/customer/1 \
  -H "Content-Type: application/json" \
  -d '{"phone": "3219876543"}'
```
5. Eliminare un record per id
```bash
curl -X DELETE http://localhost:3000/customer/1
```
6. Endpoint di test base
```bash
curl -X GET http://localhost:3000/
```