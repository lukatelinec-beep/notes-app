
# Moje bilješke – Notes App

## Opis projekta

Moje bilješke je aplikacija koja korisnicima omogućuje
registraciju, prijavu, pisanje, spremanje, uređivanje
i brisanje osobnih bilješki.

Projekt je izrađen u sklopu školskog predmeta PMU.

## Korištene tehnologije

- React Native
- Expo
- TypeScript
- Supabase
- PostgreSQL
- Git i GitHub

## Funkcionalnosti

- Registracija korisnika
- Potvrda e-mail adrese
- Prijava korisnika
- Pisanje novih bilješki
- Spremanje bilješki u bazu podataka
- Prikaz spremljenih bilješki
- Uređivanje bilješki
- Brisanje bilješki
- Odjava korisnika

## Sigurnost

Korisnik mora biti prijavljen kako bi mogao koristiti
bilješke. Supabase Authentication i Row Level Security
(RLS) omogućuju da svaki korisnik pristupa samo svojim
bilješkama.

## Pokretanje aplikacije

1. Preuzeti projekt s GitHuba.
2. Instalirati Node.js.
3. Otvoriti projekt u Visual Studio Codeu.
4. Instalirati potrebne pakete naredbom:

   npm install

5. Konfigurirati Supabase projekt i tablicu notes
   s odgovarajućim RLS pravilima.
6. Kreirati .env datoteku u glavnoj mapi projekta:

   EXPO_PUBLIC_SUPABASE_URL=URL_PROJEKTA
   EXPO_PUBLIC_SUPABASE_KEY=PUBLISHABLE_KEY

7. Pokrenuti aplikaciju naredbom:

   npx expo start --web

## Autor

Luka Telinec
