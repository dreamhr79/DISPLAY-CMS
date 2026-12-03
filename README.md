# DISPLAY CMS

Professional Digital Signage System za vlastiti server.

## cPanel instalacija

DISPLAY CMS ima zasebnu ulaznu datoteku za cPanel Application Manager (Passenger). Podržani cPanel paket mora imati Node.js 22.14 ili noviji, WebSocket i trajnu pohranu. Video se može prenijeti i bez FFmpega. Pogledaj [instalaciju na cPanelu](docs/cpanel.md).

## Docker i lokalna instalacija

ScreenTinker 3.2.6 je tehnička osnova. Podmodul `engine` zaključan je na reviziju `64c8a1b14bf74daa7662bcb282d857febfb5a8bc`. Prvi checkout preuzima cijeli izvorni kod servera, administratorskog sučelja i playera, zajedno s izvornim licencama.

```sh
git clone --recurse-submodules https://github.com/dreamhr79/DISPLAY-CMS.git
cd DISPLAY-CMS
docker compose up -d --build --wait
curl -fsS http://localhost:3001/api/status
```

Otvori http://localhost:3001. Prvi registrirani račun postaje administrator. Za VPS najprije napravi početnu registraciju kroz SSH tunel. Za pristup uređaja postavi HTTPS reverse proxy i njegov javni URL u `APP_URL` prije pokretanja Composea. Proxy mora prosljeđivati WebSocket nadogradnje. Servis sluša na lokalnom sučelju hosta, a podaci ostaju u volumenu `display-data`.

Za lokalno pokretanje bez Dockera, uz Node.js 22.14 ili noviji:

```sh
cd engine/server
npm ci --omit=dev
SELF_HOSTED=true DISABLE_HOMEPAGE=true APP_URL=http://localhost:3001 npm start
```

GitHub Actions kompilira razvojni APK i sprema ga kao artefakt **DISPLAY-Android-TV-baseline** nakon uspješnih Kotlin i licencnih provjera. APK u ovoj fazi koristi izvornu aplikaciju i identitet paketa ScreenTinkera.

[Tehnička analiza i status provjera](docs/technical-baseline.md) · [MIT licenca ScreenTinkera](THIRD_PARTY_LICENSES/ScreenTinker.txt)
