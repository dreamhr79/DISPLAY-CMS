# Tehnička analiza početne verzije

Pregledana revizija ScreenTinkera je `64c8a1b14bf74daa7662bcb282d857febfb5a8bc` (3.2.6). Lokalno je preuzet cijeli Git repozitorij. DISPLAY CMS zadržava izvornu reviziju kao podmodul sa svim platformama, alatima, testovima i autorskim obavijestima.

| Sloj | Nalaz u izvornom kodu | Rješenje za DISPLAY CMS |
| --- | --- | --- |
| Server | `server/server.js` veže Express 5, Socket.IO i javne, korisničke i uređajne rute. `server/config/api-surface.js` odvaja rute dostupne API tokenima od ruta za administraciju. | Zadržati API i protokol playera. |
| Podaci | SQLite, migracije pri pokretanju, postojeća organizacijska i workspace hijerarhija. `server/lib/tenancy.js` primjenjuje kontrolu pristupa. | Koristiti model organizacija i uloga te testirati izolaciju kroz stvarne API rute. |
| Administracija | `frontend/js/views/` ima ES module bez obveznog build koraka. Postoje prikazi, uređaji, grupe, sadržaj, playliste, rasporedi i editori. | Ugraditi vlastitu navigaciju i uređivače preko provjerenih funkcija. |
| Sadržaj | `catalog/templates/` ima devet direktorija na pregledanoj reviziji. Predlošci kataloga i osnovni rasporedi nisu ista vrsta sadržaja. | Pripremiti najmanje 30 sadržajno ispunjenih predložaka i provjeriti objavu na player. |
| Android TV | Kotlin, Gradle, SDK 34, minimalni API 23. Manifest uključuje Leanback launcher. `MainActivity.kt`, `ContentCache.kt`, `WebSocketService.kt` i `BootReceiver.kt` pokrivaju reprodukciju, predmemoriju, sinkronizaciju i pokretanje nakon boota. | Zadržati mehanizme i provjeriti aktivaciju, DPAD, 1080p i 4K, gubitak mreže, restart i kiosk na TCL uređaju. |

## Provjere i sigurnost

- Instalacija servera iz lockfilea i lokalno pokretanje s čistim direktorijem podataka prošli su na Node.js 24 uz `ST_SQLITE_DRIVER=node`. Status API vratio je verziju 3.2.6, administratorski ulaz HTTP 200, a zahtjev za uređaje bez prijave HTTP 401.
- Ciljani skup od 32 testa prošao je lokalno. Šira lokalna provjera uključuje neuspjela izvršavanja, među njima lokalni DNS ne razrješava apsolutno ime localhost. Cijeli skup se izvršava zasebno u GitHub Actions.
- Statička provjera upstreama prijavila je nula novih nalaza u odnosu na svoju bazu. npm audit izvještaj prikazao je nula prijavljenih ranjivosti produkcijskih paketa. Ti rezultati obuhvaćaju domet alata i pregledanu reviziju.
- Provjera licenci na 404 produkcijska paketa prošla je bez zabranjenih ili nerazriješenih licenci. Licenca servera je MIT. Android release runtime classpath ima zasebnu provjeru u CI-u.
- Server koristi kontrole autentikacije i izolacije radnih prostora te `server/lib/ssrf-guard.js` za korisnički zadane vanjske izvore. Android manifest dopušta cleartext za LAN scenarije. Za VPS koristi HTTPS, konfiguriraj `APP_URL` i obavi početnu registraciju prije javnog pristupa. Dodatke tretiraj kao pouzdani izvršni kod na serveru.
- Docker gradnja iz izvora i provjere aktivnog servisa prošle su na GitHub Actions. Lokalna Gradle provjera zaustavljena je pri dohvaćanju distribucije. CI za razvojni APK primjenjuje zakrpu koja vraća standardno debug potpisivanje. Produkcijski potpis nije dio repozitorija.

## Status faza

- **Početna osnova** uključuje zaključani izvorni kod, Compose za gradnju iz izvora i CI konfiguraciju za server, Docker i razvojni APK.
- **Profesionalno izdanje** obuhvaća vlastiti izgled i branding, Quick Studio, Professional Design Studio, 30 predložaka, hrvatski i engleski te provjeru funkcionalnosti upravljanja ekranima, sadržajem, rasporedom, obavijestima, ovlastima, statistikama, kopijama i nadogradnjama.
- **DISPLAY Android TV Player** obuhvaća vlastiti identitet aplikacije i testove na TCL-u. Kiosk i pokretanje nakon boota ovise o mogućnostima i konfiguraciji uređaja.
