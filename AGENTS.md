# Asset di distribuzione

Quando rimuovi o sostituisci un contenuto, elimina dal progetto le risorse che quel contenuto usava in esclusiva, comprese miniature, ritagli responsive, maschere e anteprime. Conserva le varianti ancora richiamate a runtime e le relative licenze. Tieni i master di lavorazione fuori dal pacchetto di distribuzione.

Esegui `npm run build` prima di consegnare. Se aggiungi una vista che costruisce URL a runtime, includi nella verifica di `scripts/check-assets.mjs` i riferimenti prodotti dalla stessa vista.
