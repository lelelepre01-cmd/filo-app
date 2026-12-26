# Filo sul telefono

Una piccola pagina per aggiungere Filo alla schermata Home con la propria icona, più una seconda icona per la nuova spesa.

Chi ha già collegato Filo può toccare **Copia il link da mandare**: chi lo riceve non deve incollare nulla. L’indirizzo di Filo viaggia dopo `#` e non arriva al sito. Con più account Google, Filo si apre con quello che il browser usa per primo: se non è quello giusto, serve un browser con un solo account.

La pagina non contiene dati né l'indirizzo di alcun archivio: il link si incolla sul telefono e resta lì.

`icons.cjs` contiene disegni e colori; `node build.cjs` rigenera pagine e icone (serve Playwright e `CHROMIUM_PATH`).
