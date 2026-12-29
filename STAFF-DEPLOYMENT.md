# Secret Party — upravljanje konobarima

## Pristup

Administratorski meni vodi na **Konobari** (`/admin/staff`). Konobar se nakon prijave preusmerava na `/service`. Dodela se čuva u `tables/{broj}.assignedToUid` i vezana je za Firebase UID. Promena raspodele odmah menja pristup. Uloge i dozvole čuvaju se u `users/{uid}`. Podrazumevane dozvole konobara su stolovi, porudžbine i pozivi. Dodatne dozvole otvaraju odgovarajuće preglede u konobarskom panelu. Administratorske stranice ostaju rezervisane za administratore.

Firebase Admin SDK radi isključivo na serveru. API proverava Firebase ID token, aktivnost i ulogu. Firestore pravila proveravaju ulogu i aktuelnu dodelu. Javne QR porudžbine prolaze kroz server koji čita cenu iz menija. Lozinke se ne čuvaju u Firestore-u. Reset lozinke šalje Firebase email.

## Lokalna provera

Potrebni su Node 24 i Java 25 za verziju Firebase CLI iz ovog projekta.

~~~sh
npm ci
npm run lint
npx next build --webpack
npm run test:rules
npm run test:api
~~~

API test koristi izgrađenu aplikaciju i Auth/Firestore emulatore sa demo projektom. Testovi kreiraju isključivo lokalne naloge i podatke. Pokrenite build pre API testa.

## Priprema okruženja

U Vercel server environment podesite:

- `FIREBASE_PROJECT_ID` za ciljni projekat.
- `FIREBASE_SERVICE_ACCOUNT_JSON` kao zaštićenu serversku promenljivu sa JSON servisnog naloga. Koristite nalog sa potrebnim Firebase Auth i Firestore pravima. Ključ nikada ne stavljajte u Git, javne promenljive ili poruke.
- Za Preview koristite zaseban Firebase projekat. Podesite `NEXT_PUBLIC_FIREBASE_CONFIG` na JSON javne web konfiguracije tog projekta i serverske promenljive na isti projekat. Preview bez zasebnog projekta namerno ne koristi produkcijsku bazu. Firebase Auth mora imati Preview domen među ovlašćenim domenima. Staging zahteva svoje naloge, podatke i pravila.

Produkcijski web config postojećeg projekta ostaje podrazumevan. Serverski ključ nije deo repozitorijuma. Ne objavljujte produkciju dok pristupni profili i pravila nisu provereni.

## Pre objavljivanja

1. Sačuvajte postojeći Git commit. Uz ovlašćene Firebase kredencijale pokrenite `node scripts/firebase-preflight.mjs`. Skripta proverava četiri postojeća konobara i čuva aktivna Firestore pravila u lokalni `.firebase-backups/` folder. Opcionalno postavite `ADMIN_EMAIL` radi provere postojeće administratorske uloge. Skripta ništa ne menja na Firebase-u. Za Rules API potrebna su odgovarajuća Google Cloud prava.
2. Proverite da postojeći admin ima `users/{uid}.role = admin` i da četiri konobara imaju `role = waiter`. Postojeći admin se ne menja. Ako konobari imaju postojeće profile bez uloge, pokrenite prvo `node scripts/firebase-waiter-migration.mjs` za pregled. Tek nakon pregleda koristite `--apply --confirm-project=PROJECT_ID` sa stvarnim ID-jem i odgovarajućim kredencijalima. Migracija preskače postojeće uloge i ne menja Auth naloge ili lozinke.
3. Na izolovanom Firebase projektu primenite pravila i proverite Preview sa test nalozima. Pokrenite oba seta testova i ručno proverite admin panel, javni meni, rezervacije, Party Wall i QR.
4. Pre produkcije sačuvajte pravila i proverite uloge. Prvo pripremite profile i serverske promenljive. U dogovorenom terminu objavite aplikaciju i pravila zajedno. Pravila mogu blokirati staru verziju dok se nova ne objavi. Ne koristite otvorena pravila kao privremeno rešenje.
5. Pravila se objavljuju komandom `firebase deploy --only firestore:rules --project secret-party-d63ef` tek uz odobrenje za produkciju. Za vraćanje vratite prethodni Git deployment i prethodno sačuvana pravila iz Rules API verzije. Ne brišite kolekcije. Proverite prijavu i javne tokove posle svake promene.

## Napomene

Pravila su u `firestore.rules`. Admin SDK zaobilazi pravila, pa svaki zaštićeni API proverava identitet i dozvolu. Javna QR ruta je dostupna po broju stola, kao i postojeći QR kodovi. Za zaštitu javnih ruta od automatizovane zloupotrebe preporučuje se dodatno ograničavanje zahteva na hosting sloju.
