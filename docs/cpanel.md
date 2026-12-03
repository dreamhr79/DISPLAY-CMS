# Instalacija na cPanelu

Ovaj način instalacije koristi Node.js aplikaciju kroz cPanelov Application Manager, primjerice na `display.example.com`. Provjeri nudi li hosting Node.js 22.14 ili noviji, Passenger, WSS, trajni zapis na disk i dugotrajne procese. Za početnu instalaciju potreban je pristup Terminalu ili SSH-u za `npm ci`. Koristi odvojenu poddomenu s HTTPS certifikatom.

## Instalacija

U cPanel Terminalu ili preko SSH-a kao korisnik cPanel računa:

```sh
cd ~
git clone --recurse-submodules https://github.com/dreamhr79/DISPLAY-CMS.git display-cms
cd display-cms
node --version
npm ci --omit=dev --prefix engine/server
mkdir -m 700 -p "$HOME/display-cms-data"
```

Ako hosting nudi vlastito Node.js okruženje, pokreni navedene npm naredbe iz njega. U **Application Manageru** registriraj repozitorij `display-cms` na korijenu odabrane poddomene. Ulazna datoteka je `app.js` u korijenu. Postavi varijable:

| Varijabla | Vrijednost |
| --- | --- |
| `APP_URL` | `https://display.example.com` |
| `DATA_DIR` | `/home/korisnik/display-cms-data` |

Izvorni kod i podaci trebaju biti izvan javnog dokumentnog direktorija. TLS konfiguriraj na Apacheu ili proxyju koji poslužuje poddomenu. U direktorij podataka nemoj dodavati Node TLS certifikat i privatni ključ jer bi aplikacija tada otvorila dodatne HTTP slušatelje. Poddomenu drži dostupnom samo instalateru dok se registrira prvi korisnik koji dobiva administratorske ovlasti.

## Što provjeriti na hostingu

1. Provjeri da `/api/status` odgovori statusom `ok` i da se na `/app` otvori administratorsko sučelje.
2. Prijavi se, prenesi probni video i objavi ga u playlisti. Bez FFmpega se sprema izvorna datoteka, a automatska sličica i očitanje trajanja mogu izostati. Za Android TV koristi format koji uređaj može reproducirati, primjerice MP4 s H.264 videom i AAC zvukom.
3. Aktiviraj player preko HTTPS-a, provjeri da ostaje spojen i da web-poslužitelj vraća HTTP 101 za WebSocket nadogradnju na `/socket.io/`.
4. Ostavi ekran spojen kroz razdoblje mirovanja hosting paketa. Provjeri da raspored radi, da uređaj ponovno uspostavlja vezu nakon restarta aplikacije i da SQLite i preneseni video ostaju dostupni.
5. Kod ograničenja hostinga provjeri maksimalno tijelo zahtjeva, trajanje zahtjeva, slobodan prostor i kvotu računa. Jedna aktivna instanca aplikacije zadržava događaje uređaja i rasporede u istom procesu. Ako Passenger može ugasiti proces u mirovanju ili pokretati više instanci, zatraži odgovarajuće postavke od pružatelja prije produkcijske upotrebe.

Za backup treba sačuvati SQLite i prenesene datoteke. Za konzistentnu kopiju cijelog direktorija podataka zaustavi aplikaciju prije kopiranja. Obnavljanje najprije provjeri na probnoj instanci.

## Status provjere

Lokalno je pokrenut isti `app.js` entrypoint s produkcijskim npm ovisnostima i praznom SQLite bazom. Prošli su pristup administratorskom ulazu, WebSocket handshake, registracija i prijenos testnog videa uz nedostupne FFmpeg i ffprobe. Instalacija kroz Passenger na konkretnom cPanel računu, ograničenja hostinga i reprodukcija na TCL-u čekaju provjeru.

- [cPanel Application Manager](https://docs.cpanel.net/cpanel/software/application-manager/)
- [cPanel instalacija Node.js aplikacije](https://docs.cpanel.net/knowledge-base/web-services/how-to-install-a-node.js-application/)
- [Passenger i Node.js listen](https://www.phusionpassenger.com/docs/advanced_guides/in_depth/node/reverse_port_binding.html)
