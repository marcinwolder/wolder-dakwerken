const pl = {
    "landing.guess": "NIECH ZGADNĘ",
    "landing.mustReplace": "MUSISZ WYMIENIĆ ",
    "landing.word1": "OKNA?",
    "landing.word2": "RYNNY?",
    "landing.word3": "DACHÓWKI?",
    "landing.hit": "TRAFIŁEŚ W ",
    "landing.perfect": "IDEALNE",
    "landing.place": "MIEJSCE!",
    "landing.cta": "UMÓW WYCENĘ",
    "landing.seeWork": "ZOBACZ MOJĄ PRACĘ",

    "nav.logoAlt": "Logo",

    "step.contact": "Kontakt",
    "step.repair": "Naprawa",
    "step.details": "Szczegóły",
    "step.summary": "Podsumo­wanie",

    "heading.contact": "Powiedz mi o sobie trochę więcej",
    "heading.repair": "Jaka naprawa cię interesuje",
    "heading.location": "A gdzie znajduje się budynek?",
    "heading.summary": "To podsumujmy",

    "button.next": "Następny krok",
    "button.previous": "Poprzedni krok",
    "button.submit": "Wyślij zgłoszenie!",
    "button.edit": "Edytuj",

    "contact.firstName": "Imię",
    "contact.firstNamePlaceholder": "Jan",
    "contact.lastName": "Nazwisko",
    "contact.lastNamePlaceholder": "Kowalski",
    "contact.phone": "Numer telefonu",
    "contact.email": "Adres email",
    "contact.emailPlaceholder": "kontakt@wolderdakwerken.pl",
    "contact.preferred": "Jakie formy kontaktu preferujesz?",

    "repair.roofRepairAndMaintenance": "Naprawa i konserwacja dachu",
    "repair.gutterInstallation": "Montaż orynnowania",
    "repair.sheetMetalWork": "Obróbki blacharskie",
    "repair.roofWindowsAndHatches": "Montaż okien dachowych i wyłazów",
    "repair.roofInsulation": "Ocieplanie i izolacja dachu",
    "repair.soffitInstallation": "Montaż podbitki dachowej (podsufitki)",
    "repair.additionalLabel": "Inne potrzeby lub dodatkowe informacje",
    "repair.additionalPlaceholder":
        "Opisz problem, np. przeciek w okolicy komina albo inną usługę, której nie ma na liście",

    "location.pickOnMap": "Wybierz adres z mapy",
    "location.street": "Ulica i numer budynku",
    "location.apartment": "Mieszkanie (opc.)",
    "location.apartmentPlaceholder": "np. 12",
    "location.apartmentShort": "m.",
    "location.zip": "Kod pocztowy",
    "location.city": "Miejscowość",
    "location.country": "Kraj",

    "map.loadError":
        "Nie udało się otworzyć mapy. Spróbuj ponownie lub wpisz adres ręcznie.",
    "map.title": "Wskaż budynek na mapie",
    "map.hint": "Kliknij na mapie, aby postawić pineskę.",
    "map.error": "Nie udało się pobrać adresu. Spróbuj wskazać inne miejsce.",
    "map.noAddress": "Nie znaleziono adresu w tym miejscu.",
    "map.locate": "Użyj mojej lokalizacji",
    "map.locateError": "Nie udało się ustalić lokalizacji. Zezwól przeglądarce na dostęp do lokalizacji lub wskaż miejsce na mapie.",
    "map.unsupportedCountry": "Ten kraj nie jest obsługiwany. Wskaż miejsce w Holandii, Niemczech lub Belgii.",
    "map.cancel": "Anuluj",
    "map.use": "Użyj tego adresu",

    "phone.choosePrefix": "Wybierz prefiks kraju",
    "phone.close": "Zamknij",
    "phone.search": "Szukaj kraju lub prefiksu",
    "phone.noResults": "Brak wyników",

    "summary.contact": "Dane kontaktowe",
    "summary.name": "Imię i nazwisko",
    "summary.phone": "Telefon",
    "summary.email": "Email",
    "summary.preferred": "Preferowany kontakt",
    "summary.repair": "Rodzaj naprawy",
    "summary.location": "Lokalizacja budynku",

    "error.required": "Pole jest wymagane",
    "error.phoneInvalid": "Niepoprawny format numeru telefonu",
    "error.emailInvalid": "Niepoprawny format adresu email",
    "error.tooLong": "Maksymalnie {max} znaków",
    "error.contactRequired": "Wybierz przynajmniej jedną formę kontaktu",
    "error.serviceRequired":
        "Wybierz przynajmniej jedną usługę lub opisz swoje potrzeby",
    "error.zipInvalid": "Niepoprawny format kodu pocztowego",

    "landing.backToTop": "Wróć na górę",
    "works.before": "PRZED",
    "works.after": "PO",
    "works.showcaseTitle": "CO ZMIENIAM W TWOIM DOMU",
    "works.showcaseHint": "PRZEWIJAJ, ŻEBY ZOBACZYĆ KOLEJNE PRACE",
    "works.galleryTitle": "MOJE REALIZACJE",
    "works.all": "WSZYSTKIE",
    "works.cat.roof": "DACH",
    "works.cat.gutters": "RYNNY",
    "works.cat.windows": "OKNA DACHOWE",
    "works.cat.chimney": "KOMIN",
    "works.roof1.title": "Wymiana dachówek",
    "works.roof1.description":
        "Stare, popękane dachówki zastąpione nowym pokryciem.",
    "works.roof2.title": "Nowe pokrycie dachu",
    "works.roof2.description":
        "Cały dach wymieniony na nowy, szczelny i trwały.",
    "works.gutters1.title": "Nowe rynny",
    "works.gutters1.description":
        "Zniszczone rynny wymienione na nowe razem z rurami spustowymi.",
    "works.windows1.title": "Wymiana okien dachowych",
    "works.windows1.description":
        "Nowe okna dachowe z obróbką, ciepłe i szczelne.",
    "works.chimney1.title": "Komin i obróbki",
    "works.chimney1.description":
        "Naprawiony komin i nowe obróbki blacharskie wokół niego.",
} as const;

export type TranslationKey = keyof typeof pl;
export type Dictionary = Record<TranslationKey, string>;

export default pl as Dictionary;
