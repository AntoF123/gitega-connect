import { supabase } from './supabaseClient.js';
const WHATSAPP_NUMBER = "+25764840033";
const LANGUAGE_STORAGE_KEY = "gitega-connect-language";
const AVAILABILITY_RANGES_TABLE = "listing_availability_ranges";

const translations = {
    fr: {
        pageTitle: "Gitega Connect | Découvrez Gitega",
        metaDescription: "Découvrez les hébergements, biens immobiliers et services locaux à Gitega, au Burundi, avec GITEGA CONNECT.",
        mainNavigation: "Navigation principale",
        brandHome: "Accueil de Gitega Connect",
        languageLabel: "Choisir la langue",
        menu: "Menu",
        navHome: "Accueil",
        navCars: "Voitures",
        navHotels: "Hôtels",
        navHouses: "Maisons",
        navLand: "Terrains",
        navMoto: "Transport moto",
        navDelivery: "Livraison",
        navContact: "Contact",
        heroEyebrow: "VOTRE GUIDE LOCAL À GITEGA, AU BURUNDI",
        heroTitleLead: "Découvrez Gitega.",
        heroTitleAccent: "Connectez-vous aux opportunités.",
        heroDescription: "Trouvez hébergements, biens immobiliers et services du quotidien en un seul endroit. Explorez le cœur du Burundi et contactez directement les prestataires.",
        searchPlaceholder: "Que recherchez-vous ?",
        searchLabel: "Rechercher des annonces par nom, catégorie, lieu ou description",
        exploreListings: "Explorer les annonces",
        chatWhatsApp: "Écrivez-nous sur WhatsApp",
        scrollToExplore: "Défiler pour découvrir",
        welcomeEyebrow: "BIENVENUE CHEZ GITEGA CONNECT",
        welcomeTitleLead: "Les connexions locales.",
        welcomeTitleAccent: "En toute simplicité.",
        welcomeDescription: "D'un hébergement à un trajet en ville, parcourez les services et opportunités à Gitega et contactez directement les prestataires.",
        whyEyebrow: "POURQUOI CHOISIR GITEGA CONNECT ?",
        whyTitle: "Les opportunités locales, en toute simplicité.",
        whyDescription: "Découvrez les biens, moyens de transport et services du quotidien à Gitega, puis échangez directement avec les prestataires locaux.",
        trustDiscoverTitle: "Explorez les options locales",
        trustDiscoverDescription: "Parcourez des annonces de biens, de véhicules et de services en un seul endroit.",
        trustConnectTitle: "Contactez directement",
        trustConnectDescription: "Envoyez une demande de réservation aux prestataires locaux depuis chaque annonce.",
        trustLocalTitle: "Ancré à Gitega",
        trustLocalDescription: "Un guide pratique pour découvrir les offres et services autour de la ville.",
        servicesEyebrow: "EXPLOREZ LA VILLE",
        servicesTitle: "Trouvez ce qu'il vous faut",
        servicesDescription: "Choisissez une catégorie pour parcourir les annonces disponibles.",
        carsKicker: "DÉPLACEZ-VOUS",
        carsName: "Location de voitures",
        carsDescription: "Des voitures pour vos projets en ville et aux alentours.",
        hotelsKicker: "SÉJOURNEZ",
        hotelsName: "Hôtels",
        hotelsDescription: "Découvrez des hébergements à Gitega.",
        housesKicker: "COMME CHEZ VOUS",
        housesName: "Maisons et appartements",
        housesDescription: "Trouvez un logement adapté à vos besoins.",
        landKicker: "DE L'ESPACE POUR VOS PROJETS",
        landName: "Terrains à vendre",
        landDescription: "Découvrez des terrains autour de Gitega.",
        motoKicker: "DÉPLACEZ-VOUS FACILEMENT",
        motoName: "Transport à moto",
        motoDescription: "Déplacez-vous en ville avec des conducteurs locaux.",
        deliveryKicker: "ENVOYEZ VOS COLIS",
        deliveryName: "Services de livraison",
        deliveryDescription: "Trouvez de l'aide locale pour transporter vos biens.",
        listingsEyebrow: "SÉLECTIONNÉ POUR VOUS",
        listingsTitle: "Parcourir les annonces locales",
        listingsDescription: "Recherchez par nom, catégorie, lieu ou description.",
        filterLabel: "Filtrer par catégorie",
        allCategories: "Toutes les catégories",
        emptyResults: "Aucune annonce ne correspond à votre recherche. Essayez un autre terme ou une autre catégorie.",
        listingLoading: "Chargement des annonces…",
        listingEmpty: "Aucune annonce publiée n’est disponible pour le moment. Revenez bientôt.",
        listingLoadError: "Impossible de charger les annonces. Actualisez la page pour réessayer.",
        footerAbout: "Un moyen simple de découvrir les hébergements, biens immobiliers et services locaux à Gitega, au Burundi.",
        footerExplore: "Explorer",
        footerContact: "Nous contacter",
        footerQuestions: "Des questions sur Gitega Connect ?",
        footerLanguageLabel: "Langue",
        messageWhatsApp: "Envoyez-nous un message sur WhatsApp",
        footerTagline: "Mettre les habitants en relation avec les opportunités à Gitega.",
        priceLabel: "Prix :",
        locationLabel: "Lieu :",
        statusLabel: "Statut :",
        requestBooking: "Demander une réservation",
        bookingFormAria: "Demander une réservation pour {title}",
        customerName: "Votre nom",
        customerWhatsApp: "Votre numéro WhatsApp",
        preferredDate: "Date souhaitée (facultatif)",
        bookingStartDate: "Date de début",
        bookingEndDate: "Date de fin / départ",
        availabilityPrompt: "Choisissez les dates de début et de fin pour vérifier la disponibilité.",
        availabilityAvailable: "Ces dates semblent disponibles. Le prestataire doit confirmer.",
        availabilityUnavailable: "Certaines dates de cette période ne sont pas disponibles.",
        availabilityNotSet: "Aucune date disponible n’a été renseignée pour le moment.",
        availabilityLoadFailure: "Impossible de charger le calendrier. Actualisez la page pour réessayer.",
        availabilityRequestHelp: "Cette demande ne réserve pas les dates. Le prestataire doit confirmer.",
        houseRentalDateHelp: "Les dates de location demandées restent à confirmer par le prestataire.",
        availabilityRangesLabel: "Dates disponibles :",
        bookingMessage: "Message (facultatif)",
        bookingSubmit: "Envoyer la demande",
        bookingSubmitting: "Envoi de votre demande…",
        bookingSuccess: "Votre demande a bien été enregistrée. Elle n’est pas encore confirmée ; le prestataire vous contactera.",
        bookingFailure: "La demande n’a pas pu être envoyée. Veuillez réessayer plus tard.",
        bookingClientValidation: "Veuillez remplir les champs obligatoires et corriger les informations indiquées.",
        bookingInvalidDetails: "Vérifiez votre nom et les informations de la demande, puis réessayez.",
        bookingInvalidPhone: "Saisissez un numéro WhatsApp valide (7 à 15 chiffres).",
        bookingInvalidPreferredDate: "La date souhaitée n’est pas valide.",
        bookingPreferredDatePast: "La date souhaitée ne peut pas être passée.",
        bookingBothDates: "Choisissez une date de début et une date de fin.",
        bookingInvalidDateRange: "La période demandée n’est pas valide. Vérifiez les dates de début et de fin.",
        bookingStartDatePast: "La date de début ne peut pas être passée.",
        bookingDateRangeUnsupported: "Les demandes de dates ne sont disponibles que pour les voitures, hôtels et maisons.",
        bookingListingUnavailable: "Cette annonce n’est plus disponible. Actualisez la page et réessayez.",
        bookingRateLimited: "Trop de demandes ont été envoyées. Veuillez patienter avant de réessayer.",
        bookingRequestTooLarge: "Votre demande est trop longue. Réduisez le message et réessayez.",
        bookingServerValidationError: "Le serveur n’a pas accepté ces informations. Vérifiez les champs et les dates.",
        bookingServerFailure: "Le serveur n’a pas pu enregistrer votre demande. Veuillez réessayer plus tard.",
        bookingNetworkFailure: "Impossible de joindre le service de réservation. Le statut de votre demande est incertain ; vérifiez auprès du prestataire avant de réessayer.",
        resultOne: "{count} annonce",
        resultMany: "{count} annonces"
    },
    rn: {
        pageTitle: "Gitega Connect | Menya Gitega",
        metaDescription: "Rondera aho kuba, amatongo n'ibikorwa vyo mu karere ka Gitega mu Burundi, ukoresheje GITEGA CONNECT.",
        mainNavigation: "Ibice nyamukuru vy'urubuga",
        brandHome: "Ahabanza kuri Gitega Connect",
        languageLabel: "Hitamwo ururimi",
        menu: "Ibikubiyemwo",
        navHome: "Ahabanza",
        navCars: "Imodoka",
        navHotels: "Amahoteri",
        navHouses: "Amazu",
        navLand: "Amatongo",
        navMoto: "Ukwiyunguruza kuri moto",
        navDelivery: "Gushikana ibintu",
        navContact: "Twandikire",
        heroEyebrow: "UMUYOBOZI WANYU I GITEGA MU BURUNDI",
        heroTitleLead: "Menya Gitega.",
        heroTitleAccent: "Ihuriro ry'amahirwe.",
        heroDescription: "Rondera aho kuba, amatongo n'ibikorwa vya misi yose ahantu hamwe. Menya umutima w'Uburundi wongere uhamagare ababitanze.",
        searchPlaceholder: "Uriko urondera iki?",
        searchLabel: "Rondera amatangazo ukoresheje izina, ubwoko, ikibanza canke insiguro",
        exploreListings: "Raba amatangazo",
        chatWhatsApp: "Twandikire kuri WhatsApp",
        scrollToExplore: "Manuka kugira urabe",
        welcomeEyebrow: "MURAKAZA KURI GITEGA CONNECT",
        welcomeTitleLead: "Guhuza abantu bo mu karere.",
        welcomeTitleAccent: "Vyorohejwe.",
        welcomeDescription: "Kuva ku kibanza co kurarako gushika ku rugendo mu gisagara, raba ibikorwa n'amahirwe biri i Gitega hanyuma uhamagare ababitanze.",
        whyEyebrow: "KUBERA IKI GITEGA CONNECT?",
        whyTitle: "Rondera amahirwe yo mu karere bitagoranye.",
        whyDescription: "Menya inyubakwa, uburyo bwo kwiyunguruza n'ibikorwa vya misi yose i Gitega, hanyuma uvugane n'ababitanga.",
        trustDiscoverTitle: "Raba ivyo mu karere",
        trustDiscoverDescription: "Raba amatangazo y'amatongo, imodoka n'ibikorwa ahantu hamwe.",
        trustConnectTitle: "Vugana n'ababitanga",
        trustConnectDescription: "Rungikira abatanga ibikorwa umusavye wo kubika ukoresheje itangazo ryose.",
        trustLocalTitle: "Yitaye kuri Gitega",
        trustLocalDescription: "Ubuyobozi bworoshe bwo kumenya amahirwe n'ibikorwa vyo mu gisagara.",
        servicesEyebrow: "MENYA IGISAGARA",
        servicesTitle: "Rondera ico ukeneye",
        servicesDescription: "Hitamwo ubwoko kugira urabe amatangazo ahari.",
        carsKicker: "KWIKORANA",
        carsName: "Gukotesha imodoka",
        carsDescription: "Imodoka zo gukoresha mu gisagara no hafi yaco.",
        hotelsKicker: "RARA I GITEGA",
        hotelsName: "Amahoteri",
        hotelsDescription: "Raba aho kurara i Gitega.",
        housesKicker: "UMEREWE NEZA IWAWE",
        housesName: "Amazu n'amaparutimano",
        housesDescription: "Rondera inzu ijanye n'ivyo ukeneye.",
        landKicker: "AHO KWAGURIRA",
        landName: "Amatongo agurishwa",
        landDescription: "Raba amatongo ari hafi ya Gitega.",
        motoKicker: "GENDERA VYOROSHE",
        motoName: "Ukwiyunguruza kuri moto",
        motoDescription: "Gendagenda mu gisagara ukoresheje abatwara bo ngaha.",
        deliveryKicker: "RUNGIKA IKINTU",
        deliveryName: "Ibikorwa vyo gushikana ibintu",
        deliveryDescription: "Rondera abegereye bagufasha gutwara ibintu vyawe.",
        listingsEyebrow: "TWABITORANIJE KUWAWE",
        listingsTitle: "Raba amatangazo yo mu karere",
        listingsDescription: "Rondera ukoresheje izina, ubwoko, ikibanza canke insiguro.",
        filterLabel: "Tandukanya ukoresheje ubwoko",
        allCategories: "Ubwoko bwose",
        emptyResults: "Nta tangazo rijanye n'ivyo warondeye. Gerageza irindi jambo canke ubundi bwoko.",
        listingLoading: "Turiko turarondera amatangazo…",
        listingEmpty: "Nta tangazo ryashizwe ku rubuga riraboneka ubu. Subira urabe hanyuma.",
        listingLoadError: "Ntitwashoboye kuronka amatangazo. Subiramwo urupapuro wongere ugerageze.",
        footerAbout: "Uburyo bworoshe bwo kumenya aho kuba, amatongo n'ibikorwa vyo mu karere ka Gitega mu Burundi.",
        footerExplore: "Rondera",
        footerContact: "Tuvugishe",
        footerQuestions: "Ufise ibibazo kuri Gitega Connect?",
        footerLanguageLabel: "Ururimi",
        messageWhatsApp: "Turungikire ubutumwa kuri WhatsApp",
        footerTagline: "Guhuza abantu n'amahirwe ari i Gitega.",
        priceLabel: "Igiciro:",
        locationLabel: "Ikibanza:",
        statusLabel: "Uko bihagaze:",
        requestBooking: "Saba kubika",
        bookingFormAria: "Saba kubika {title}",
        customerName: "Izina ryawe",
        customerWhatsApp: "Inomero yawe ya WhatsApp",
        preferredDate: "Itariki wipfuza (si ngombwa)",
        bookingStartDate: "Itariki yo gutangura",
        bookingEndDate: "Itariki yo kurangiza",
        availabilityPrompt: "Hitamwo amatariki yo gutangura no kurangiza kugira umenye ko biboneka.",
        availabilityAvailable: "Ayo matariki asa n'ayaboneka. Uwutanga igikorwa ategerezwa kubyemeza.",
        availabilityUnavailable: "Hari amatariki ataboneka muri ico gihe wahisemwo.",
        availabilityNotSet: "Nta matariki aboneka yashizweho ubu.",
        availabilityLoadFailure: "Ntitwashoboye kuronka ikirangamisi. Subiramwo urupapuro wongere ugerageze.",
        availabilityRequestHelp: "Ubu busabe ntibubika amatariki. Uwutanga igikorwa ategerezwa kubyemeza.",
        houseRentalDateHelp: "Amatariki yo gukotesha asabwe arindiriye kwemezwa n'uwutanga inzu.",
        availabilityRangesLabel: "Amatariki aboneka:",
        bookingMessage: "Ubutumwa (si ngombwa)",
        bookingSubmit: "Rungika ubusabe",
        bookingSubmitting: "Turiko turarungika ubusabe bwawe…",
        bookingSuccess: "Ubusabe bwawe bwakiriwe kandi burabitswe. Ntiburemezwa; uwutanga igikorwa azokwandikira.",
        bookingFailure: "Ubusabe ntibwashoboye kurungikwa. Subira ugerageze hanyuma.",
        bookingClientValidation: "Uzuza ahasabwa kandi ukosore amakuru yerekanywe.",
        bookingInvalidDetails: "Suzuma izina ryawe n’amakuru y’ubusabe, wongere ugerageze.",
        bookingInvalidPhone: "Shiramwo inomero ya WhatsApp yemewe (imibare 7 gushika kuri 15).",
        bookingInvalidPreferredDate: "Itariki wipfuza si yo.",
        bookingPreferredDatePast: "Itariki wipfuza ntishobora kuba yararenganye.",
        bookingBothDates: "Hitamwo itariki yo gutangura n’iyo kurangiza.",
        bookingInvalidDateRange: "Ikiringo wasavye si co. Suzuma amatariki yo gutangura no kurangiza.",
        bookingStartDatePast: "Itariki yo gutangura ntishobora kuba yararenganye.",
        bookingDateRangeUnsupported: "Gusaba ikiringo c’amatariki bishoboka gusa ku modoka, amahoteri n’amazu.",
        bookingListingUnavailable: "Iri tangazo ntirikiboneka. Subiramwo urupapuro wongere ugerageze.",
        bookingRateLimited: "Uburinzi bwakiriye ubusabe bwinshi. Rindira gatoyi wongere ugerageze.",
        bookingRequestTooLarge: "Ubutumwa ni burebure cane. Bugabanye wongere ugerageze.",
        bookingServerValidationError: "Seriveri ntiyemeye ayo makuru. Suzuma ibisabwa n’amatariki.",
        bookingServerFailure: "Seriveri ntiyashoboye kubika ubusabe bwawe. Subira ugerageze hanyuma.",
        bookingNetworkFailure: "Ntitwashoboye gushika kuri serivisi yo gusaba kubika. Ntituzi neza uko ubusabe bwawe bwifashe; banza ubaze uwutanga igikorwa imbere yo gusubira kuburungika.",
        resultOne: "Itangazo {count}",
        resultMany: "Amatangazo {count}"
    },
    sw: {
        pageTitle: "Gitega Connect | Gundua Gitega",
        metaDescription: "Gundua malazi, nyumba na huduma za karibu mjini Gitega, Burundi kupitia GITEGA CONNECT.",
        mainNavigation: "Urambazaji mkuu",
        brandHome: "Mwanzo wa Gitega Connect",
        languageLabel: "Chagua lugha",
        menu: "Menyu",
        navHome: "Mwanzo",
        navCars: "Magari",
        navHotels: "Hoteli",
        navHouses: "Nyumba",
        navLand: "Viwanja",
        navMoto: "Usafiri wa bodaboda",
        navDelivery: "Uwasilishaji",
        navContact: "Wasiliana",
        heroEyebrow: "MWONGOZO WAKO WA GITEGA, BURUNDI",
        heroTitleLead: "Gundua Gitega.",
        heroTitleAccent: "Ungana na Fursa.",
        heroDescription: "Pata malazi, nyumba na huduma za kila siku sehemu moja. Gundua moyo wa Burundi na uwasiliane moja kwa moja.",
        searchPlaceholder: "Unatafuta nini?",
        searchLabel: "Tafuta matangazo kwa jina, aina, eneo au maelezo",
        exploreListings: "Angalia matangazo",
        chatWhatsApp: "Wasiliana nasi kwa WhatsApp",
        scrollToExplore: "Sogeza chini ili kuchunguza",
        welcomeEyebrow: "KARIBU GITEGA CONNECT",
        welcomeTitleLead: "Miunganisho ya karibu.",
        welcomeTitleAccent: "Kwa urahisi.",
        welcomeDescription: "Kuanzia mahali pa kukaa hadi usafiri mjini, angalia huduma na fursa za Gitega na uwasiliane moja kwa moja.",
        whyEyebrow: "KWA NINI GITEGA CONNECT?",
        whyTitle: "Pata fursa za karibu kwa urahisi.",
        whyDescription: "Gundua nyumba, usafiri na huduma za kila siku Gitega, kisha wasiliana moja kwa moja na watoa huduma wa karibu.",
        trustDiscoverTitle: "Gundua chaguo za karibu",
        trustDiscoverDescription: "Angalia matangazo ya nyumba, magari na huduma sehemu moja.",
        trustConnectTitle: "Wasiliana moja kwa moja",
        trustConnectDescription: "Tuma ombi la kuweka nafasi kwa watoa huduma kupitia kila tangazo.",
        trustLocalTitle: "Imejikita Gitega",
        trustLocalDescription: "Mwongozo rahisi wa kugundua fursa na huduma za mjini.",
        servicesEyebrow: "GUNDUA JIJI",
        servicesTitle: "Pata unachohitaji",
        servicesDescription: "Chagua aina ili kuvinjari matangazo yanayopatikana.",
        carsKicker: "SAFIRI",
        carsName: "Ukodishaji wa magari",
        carsDescription: "Magari kwa mipango yako mjini na maeneo ya karibu.",
        hotelsKicker: "KAA KWA MUDA",
        hotelsName: "Hoteli",
        hotelsDescription: "Gundua sehemu za kukaa Gitega.",
        housesKicker: "JISIKIE NYUMBANI",
        housesName: "Nyumba na fleti",
        housesDescription: "Pata makazi yanayokufaa.",
        landKicker: "NAFASI YA KUKUA",
        landName: "Viwanja vya kuuza",
        landDescription: "Angalia viwanja vilivyo karibu na Gitega.",
        motoKicker: "SAFIRI KWA URAHISI",
        motoName: "Usafiri wa bodaboda",
        motoDescription: "Safiri mjini kwa usafiri wa wenyeji.",
        deliveryKicker: "TUMA KIFURUSHI",
        deliveryName: "Huduma za uwasilishaji",
        deliveryDescription: "Pata msaada wa karibu wa kusafirisha bidhaa zako.",
        listingsEyebrow: "TUMECHAGUA KWA AJILI YAKO",
        listingsTitle: "Angalia matangazo ya karibu",
        listingsDescription: "Tafuta kwa jina, aina, eneo au maelezo.",
        filterLabel: "Chuja kwa aina",
        allCategories: "Aina zote",
        emptyResults: "Hakuna tangazo linalolingana na utafutaji wako. Jaribu neno au aina nyingine.",
        listingLoading: "Inapakia matangazo…",
        listingEmpty: "Hakuna matangazo yaliyochapishwa kwa sasa. Tafadhali tembelea tena baadaye.",
        listingLoadError: "Imeshindwa kupakia matangazo. Onyesha upya ukurasa ili ujaribu tena.",
        footerAbout: "Njia rahisi ya kugundua malazi, nyumba na huduma za karibu Gitega, Burundi.",
        footerExplore: "Gundua",
        footerContact: "Wasiliana nasi",
        footerQuestions: "Una maswali kuhusu Gitega Connect?",
        footerLanguageLabel: "Lugha",
        messageWhatsApp: "Tutumie ujumbe kwa WhatsApp",
        footerTagline: "Kuunganisha watu na fursa Gitega.",
        priceLabel: "Bei:",
        locationLabel: "Eneo:",
        statusLabel: "Hali:",
        requestBooking: "Omba nafasi",
        bookingFormAria: "Omba nafasi ya {title}",
        customerName: "Jina lako",
        customerWhatsApp: "Nambari yako ya WhatsApp",
        preferredDate: "Tarehe unayopendelea (si lazima)",
        bookingStartDate: "Tarehe ya kuanza",
        bookingEndDate: "Tarehe ya mwisho",
        availabilityPrompt: "Chagua tarehe za kuanza na kumaliza ili kuangalia upatikanaji.",
        availabilityAvailable: "Tarehe hizi zinaonekana kupatikana. Mtoa huduma lazima athibitishe.",
        availabilityUnavailable: "Baadhi ya tarehe katika kipindi hiki hazipatikani.",
        availabilityNotSet: "Hakuna tarehe za upatikanaji zilizowekwa kwa sasa.",
        availabilityLoadFailure: "Imeshindwa kupakia kalenda. Onyesha upya ukurasa ujaribu tena.",
        availabilityRequestHelp: "Ombi hili halihifadhi tarehe. Mtoa huduma lazima athibitishe.",
        houseRentalDateHelp: "Tarehe za kukodisha zilizoombwa zinasubiri uthibitisho wa mtoa huduma.",
        availabilityRangesLabel: "Tarehe zinazopatikana:",
        bookingMessage: "Ujumbe (si lazima)",
        bookingSubmit: "Tuma ombi",
        bookingSubmitting: "Tunatuma ombi lako…",
        bookingSuccess: "Ombi lako limepokelewa na kuhifadhiwa. Bado halijathibitishwa; mtoa huduma atawasiliana nawe.",
        bookingFailure: "Ombi halikuweza kutumwa. Tafadhali jaribu tena baadaye.",
        bookingClientValidation: "Jaza sehemu zinazohitajika na urekebishe taarifa zilizoangaziwa.",
        bookingInvalidDetails: "Kagua jina lako na maelezo ya ombi, kisha ujaribu tena.",
        bookingInvalidPhone: "Weka nambari halali ya WhatsApp (tarakimu 7 hadi 15).",
        bookingInvalidPreferredDate: "Tarehe uliyochagua si sahihi.",
        bookingPreferredDatePast: "Tarehe unayotaka haiwezi kuwa imepita.",
        bookingBothDates: "Chagua tarehe ya kuanza na tarehe ya mwisho.",
        bookingInvalidDateRange: "Kipindi ulichoomba si sahihi. Kagua tarehe za kuanza na mwisho.",
        bookingStartDatePast: "Tarehe ya kuanza haiwezi kuwa imepita.",
        bookingDateRangeUnsupported: "Maombi ya kipindi cha tarehe yanapatikana kwa magari, hoteli na nyumba pekee.",
        bookingListingUnavailable: "Tangazo hili halipatikani tena. Onyesha upya ukurasa kisha ujaribu tena.",
        bookingRateLimited: "Maombi mengi yametumwa. Tafadhali subiri kabla ya kujaribu tena.",
        bookingRequestTooLarge: "Ombi lako ni refu sana. Fupisha ujumbe kisha ujaribu tena.",
        bookingServerValidationError: "Seva haikukubali taarifa hizi. Kagua sehemu na tarehe.",
        bookingServerFailure: "Seva haikuweza kuhifadhi ombi lako. Tafadhali jaribu tena baadaye.",
        bookingNetworkFailure: "Hatukuweza kufikia huduma ya maombi. Hali ya ombi lako haijulikani; thibitisha na mtoa huduma kabla ya kujaribu tena.",
        resultOne: "Tangazo {count}",
        resultMany: "Matangazo {count}"
    },
    en: {
        pageTitle: "Gitega Connect | Discover Gitega",
        metaDescription: "Discover local stays, property and services in Gitega, Burundi with GITEGA CONNECT.",
        mainNavigation: "Main navigation",
        brandHome: "Gitega Connect home",
        languageLabel: "Select language",
        menu: "Menu",
        navHome: "Home",
        navCars: "Cars",
        navHotels: "Hotels",
        navHouses: "Houses",
        navLand: "Land",
        navMoto: "Motorcycle transport",
        navDelivery: "Delivery",
        navContact: "Contact",
        heroEyebrow: "YOUR LOCAL GUIDE TO GITEGA, BURUNDI",
        heroTitleLead: "Discover Gitega.",
        heroTitleAccent: "Connect with Opportunities.",
        heroDescription: "Find stays, property and everyday services from one simple place. Explore the heart of Burundi and connect directly.",
        searchPlaceholder: "What are you looking for?",
        searchLabel: "Search listings by name, category, location, or description",
        exploreListings: "Explore listings",
        chatWhatsApp: "Chat with us on WhatsApp",
        scrollToExplore: "Scroll to explore",
        welcomeEyebrow: "WELCOME TO GITEGA CONNECT",
        welcomeTitleLead: "Local connections.",
        welcomeTitleAccent: "Made simple.",
        welcomeDescription: "From a place to stay to a ride across town, browse services and opportunities in Gitega and reach out directly.",
        whyEyebrow: "WHY CHOOSE GITEGA CONNECT?",
        whyTitle: "A simpler way to find local opportunities.",
        whyDescription: "Discover places, transport and everyday services around Gitega, then connect directly with local providers.",
        trustDiscoverTitle: "Explore local options",
        trustDiscoverDescription: "Browse property, vehicles and services in one convenient place.",
        trustConnectTitle: "Connect directly",
        trustConnectDescription: "Send local providers a booking request from any listing.",
        trustLocalTitle: "Focused on Gitega",
        trustLocalDescription: "A simple local guide to opportunities and services around the city.",
        servicesEyebrow: "EXPLORE THE CITY",
        servicesTitle: "Find what you need",
        servicesDescription: "Choose a category to browse available listings.",
        carsKicker: "GET AROUND",
        carsName: "Car rentals",
        carsDescription: "Cars for your plans in and around town.",
        hotelsKicker: "STAY AWHILE",
        hotelsName: "Hotels",
        hotelsDescription: "Explore places to stay in Gitega.",
        housesKicker: "MAKE YOURSELF AT HOME",
        housesName: "Houses & apartments",
        housesDescription: "Find a home base that fits your needs.",
        landKicker: "ROOM TO GROW",
        landName: "Land for sale",
        landDescription: "Explore land listings around Gitega.",
        motoKicker: "MOVE WITH EASE",
        motoName: "Motorcycle transport",
        motoDescription: "Get around town with local rides.",
        deliveryKicker: "SEND SOMETHING",
        deliveryName: "Delivery services",
        deliveryDescription: "Find local help moving your goods.",
        listingsEyebrow: "HANDPICKED FOR YOU",
        listingsTitle: "Browse local listings",
        listingsDescription: "Search by name, category, location, or description.",
        filterLabel: "Filter by category",
        allCategories: "All categories",
        emptyResults: "No listings match your search. Try another term or category.",
        listingLoading: "Loading listings…",
        listingEmpty: "No listings have been published yet. Please check back soon.",
        listingLoadError: "We couldn't load listings. Refresh the page to try again.",
        footerAbout: "A simple way to discover local stays, property and services in Gitega, Burundi.",
        footerExplore: "Explore",
        footerContact: "Get in touch",
        footerQuestions: "Questions about Gitega Connect?",
        footerLanguageLabel: "Language",
        messageWhatsApp: "Message us on WhatsApp",
        footerTagline: "Connecting people with opportunities in Gitega.",
        priceLabel: "Price:",
        locationLabel: "Location:",
        statusLabel: "Status:",
        requestBooking: "Request a Booking",
        bookingFormAria: "Request a booking for {title}",
        customerName: "Your name",
        customerWhatsApp: "Your WhatsApp number",
        preferredDate: "Preferred date (optional)",
        bookingStartDate: "Start date",
        bookingEndDate: "End date / checkout",
        availabilityPrompt: "Choose start and end dates to check availability.",
        availabilityAvailable: "These dates appear available. The provider must confirm.",
        availabilityUnavailable: "Some dates in this range are unavailable.",
        availabilityNotSet: "No available dates have been added yet.",
        availabilityLoadFailure: "We couldn't load the calendar. Refresh the page to try again.",
        availabilityRequestHelp: "This request does not reserve the dates. The provider must confirm.",
        houseRentalDateHelp: "Requested rental dates are pending provider confirmation.",
        availabilityRangesLabel: "Available dates:",
        bookingMessage: "Message (optional)",
        bookingSubmit: "Send request",
        bookingSubmitting: "Sending your request…",
        bookingSuccess: "Your request was received and saved. It is not confirmed yet; the provider will contact you.",
        bookingFailure: "We could not send your request. Please try again later.",
        bookingClientValidation: "Complete the required fields and correct any highlighted information.",
        bookingInvalidDetails: "Check your name and request details, then try again.",
        bookingInvalidPhone: "Enter a valid WhatsApp number (7 to 15 digits).",
        bookingInvalidPreferredDate: "The requested date is invalid.",
        bookingPreferredDatePast: "The requested date cannot be in the past.",
        bookingBothDates: "Choose both a start date and an end date.",
        bookingInvalidDateRange: "The requested date range is invalid. Check the start and end dates.",
        bookingStartDatePast: "The start date cannot be in the past.",
        bookingDateRangeUnsupported: "Date ranges are only supported for car, hotel, and house listings.",
        bookingListingUnavailable: "This listing is no longer available. Refresh the page and try again.",
        bookingRateLimited: "Too many requests have been sent. Please wait before trying again.",
        bookingRequestTooLarge: "Your request is too long. Shorten the message and try again.",
        bookingServerValidationError: "The server did not accept these details. Check the fields and dates.",
        bookingServerFailure: "The server could not save your request. Please try again later.",
        bookingNetworkFailure: "We could not reach the booking service. Your request's status is uncertain; check with the provider before retrying.",
        resultOne: "{count} listing",
        resultMany: "{count} listings"
    }
};

const categoryTranslationKeys = {
    cars: "carsName",
    hotels: "hotelsName",
    houses: "housesName",
    land: "landName",
    moto: "motoName",
    delivery: "deliveryName"
};

// Keep English category terms searchable regardless of the selected interface language.
const englishCategoryNames = {
    cars: "car rentals",
    hotels: "hotels",
    houses: "houses and apartments houses for rent",
    land: "land for sale",
    moto: "motorcycle transport moto transport",
    delivery: "delivery services"
};

const bookingErrorTranslationKeys = Object.freeze({
    "Invalid JSON": "bookingInvalidDetails",
    "Request rejected": "bookingInvalidDetails",
    "Invalid booking details": "bookingInvalidDetails",
    "Invalid WhatsApp number": "bookingInvalidPhone",
    "Invalid preferred date": "bookingInvalidPreferredDate",
    "Preferred date must not be in the past": "bookingPreferredDatePast",
    "Choose both start and end dates": "bookingBothDates",
    "Choose a start and end date": "bookingBothDates",
    "Invalid date range": "bookingInvalidDateRange",
    "Start date must not be in the past": "bookingStartDatePast",
    "Date ranges are only supported for car, hotel, and house listings": "bookingDateRangeUnsupported",
    "Too many booking requests. Try again later.": "bookingRateLimited",
    "Too many booking requests for this listing. Try again later.": "bookingRateLimited",
    "Listing not available": "bookingListingUnavailable",
    "Selected dates are not available": "availabilityUnavailable",
    "Request too large": "bookingRequestTooLarge",
    "Method not allowed": "bookingServerFailure",
    "Origin not allowed": "bookingServerFailure",
    "Booking service unavailable": "bookingServerFailure",
    "Availability service unavailable": "bookingServerFailure",
    "Could not save booking request": "bookingServerFailure"
});

let listings = [];

const listingGrid = document.querySelector("#listing-grid");
const searchInput = document.querySelector("#listing-search");
const categoryFilter = document.querySelector("#category-filter");
const listingsSection = document.querySelector("#listings");
const resultsCount = document.querySelector("#results-count");
const emptyResults = document.querySelector("#empty-results");
const listingStatus = document.querySelector("#listing-status");
const languageSelects = document.querySelectorAll(".language-select");
let currentLanguage = "fr";
let listingStatusKey = "listingLoading";

function translate(key, values = {}) {
    const template = translations[currentLanguage][key] || translations.fr[key] || key;
    return template.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

function categoryName(category) {
    const translationKey = categoryTranslationKeys[category];
    return translationKey ? translate(translationKey) : String(category || "");
}

function normalizeCategory(category) {
    const normalized = String(category || "").trim().toLowerCase().replace(/[_-]+/g, " ");
    const aliases = {
        "car rental": "cars",
        "car rentals": "cars",
        hotel: "hotels",
        "houses for rent": "houses",
        "houses and apartments": "houses",
        "houses & apartments": "houses",
        "land for sale": "land",
        "moto transport": "moto",
        "motorcycle transport": "moto",
        "delivery services": "delivery"
    };

    return aliases[normalized] || normalized;
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    })[character]);
}

function getSafeImageUrl(value) {
    if (typeof value !== "string" || !value.trim()) {
        return "";
    }

    try {
        const url = new URL(value, document.baseURI);
        return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch (error) {
        console.error("Invalid listing image URL received from Supabase.", error);
        return "";
    }
}

function mapSupabaseListing(row) {
    return {
        id: String(row.id),
        title: String(row.title ?? ""),
        category: normalizeCategory(row.category),
        description: String(row.description ?? ""),
        price: row.price == null ? "" : String(row.price),
        currency: String(row.currency ?? "").trim().toUpperCase(),
        location: String(row.location ?? ""),
        image: String(row.image_url ?? ""),
        imageAlt: String(row.title ?? ""),
        availabilityRanges: [],
        availabilityLoadError: false
    };
}

function formatListingPrice(listing) {
    const priceText = String(listing.price ?? "").trim();
    if (!priceText) {
        return "";
    }

    const numericPrice = Number(priceText);
    const locale = currentLanguage === "fr" ? "fr-BI" : currentLanguage === "sw" ? "sw-BI" : "en-US";
    const displayedPrice = Number.isFinite(numericPrice)
        ? numericPrice.toLocaleString(locale, { maximumFractionDigits: 2 })
        : priceText;
    const currency = String(listing.currency ?? "").trim().toUpperCase();
    return [displayedPrice, currency].filter(Boolean).join(" ");
}

function applyTranslations(language) {
    currentLanguage = language;
    document.documentElement.lang = language === "rn" ? "rn" : language;
    languageSelects.forEach((languageSelect) => {
        languageSelect.value = language;
    });

    document.querySelectorAll("[data-i18n]").forEach((element) => {
        element.textContent = translate(element.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
        element.setAttribute("placeholder", translate(element.dataset.i18nPlaceholder));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
        element.setAttribute("aria-label", translate(element.dataset.i18nAria));
    });
    document.querySelectorAll("[data-i18n-content]").forEach((element) => {
        element.setAttribute("content", translate(element.dataset.i18nContent));
    });
    listingStatus.textContent = translate(listingStatusKey);
    document.title = translate("pageTitle");
    renderListings();
}

function setListingStatus(key, hidden = false) {
    listingStatusKey = key;
    listingStatus.textContent = translate(key);
    listingStatus.hidden = hidden;
}

function addUtcDays(value, days) {
    const date = new Date(`${value}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}

function formatAvailabilityDate(value) {
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(date.valueOf())) {
        return value;
    }

    const locale = currentLanguage === "fr" ? "fr-BI"
        : currentLanguage === "rn" ? "rn-BI"
        : currentLanguage === "sw" ? "sw-BI"
        : "en-US";
    return new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeZone: "UTC"
    }).format(date);
}

function formatAvailabilityRanges(ranges) {
    return ranges.map((range) =>
        `${formatAvailabilityDate(range.start_date)} – ${formatAvailabilityDate(addUtcDays(range.end_date, -1))}`
    ).join(", ");
}

function isDateRangeAvailable(listing, startDate, endDate) {
    if (!startDate || !endDate || endDate <= startDate || listing.availabilityLoadError) {
        return false;
    }

    let coveredUntil = startDate;
    const ranges = [...listing.availabilityRanges].sort((first, second) =>
        first.start_date.localeCompare(second.start_date)
    );

    for (const range of ranges) {
        if (range.end_date <= coveredUntil) {
            continue;
        }
        if (range.start_date > coveredUntil) {
            return false;
        }
        coveredUntil = range.end_date;
        if (coveredUntil >= endDate) {
            return true;
        }
    }
    return false;
}

function updateAvailabilityMessage(form) {
    const listing = listings.find((item) => String(item.id) === form.dataset.listingId);
    const message = form.querySelector("[data-availability-message]");
    if (!listing || listing.availabilityLoadError) {
        message.textContent = translate("availabilityLoadFailure");
        message.className = "booking-message is-error";
        return false;
    }

    const startDate = form.elements.start_date.value;
    const endDate = form.elements.end_date.value;
    if (!startDate || !endDate) {
        message.textContent = translate("availabilityPrompt");
        message.className = "booking-message";
        return false;
    }
    if (listing.availabilityRanges.length === 0) {
        message.textContent = translate("availabilityNotSet");
        message.className = "booking-message is-error";
        return false;
    }

    const available = isDateRangeAvailable(listing, startDate, endDate);
    message.textContent = translate(available ? "availabilityAvailable" : "availabilityUnavailable");
    message.className = `booking-message ${available ? "is-success" : "is-error"}`;
    return available;
}

function createListingCard(listing) {
    const translatedCategory = categoryName(listing.category);
    const imageUrl = getSafeImageUrl(listing.image);
    const image = imageUrl
        ? `<img class="listing-image" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(listing.imageAlt || listing.title)}" loading="lazy">`
        : `<div class="listing-image listing-image-placeholder" role="img" aria-label="${escapeHtml(listing.title)}"></div>`;
    const formattedPrice = formatListingPrice(listing);
    const price = formattedPrice
        ? `<p class="listing-price"><span class="listing-price-label">${translate("priceLabel")}</span><strong>${escapeHtml(formattedPrice)}</strong></p>`
        : "";
    const availability = listing.availability
        ? `<p class="listing-availability"><strong>${translate("statusLabel")}</strong> ${escapeHtml(listing.availability)}</p>`
        : "";
    const listingContentClass = listing.availability
        ? "listing-content"
        : "listing-content listing-content-no-availability";
    const requiresAvailability = ["cars", "hotels"].includes(listing.category);
    const isHouseRental = listing.category === "houses";
    const requiresDateRange = requiresAvailability || isHouseRental;
    const availableDates = requiresAvailability && listing.availabilityRanges.length
        ? `<p class="listing-availability-dates"><strong>${translate("availabilityRangesLabel")}</strong> ${escapeHtml(formatAvailabilityRanges(listing.availabilityRanges))}</p>`
        : "";
    const bookingDates = requiresAvailability
        ? `<label>${translate("bookingStartDate")}<input name="start_date" type="date" min="${new Date().toISOString().slice(0, 10)}" required></label>
                <label>${translate("bookingEndDate")}<input name="end_date" type="date" min="${new Date().toISOString().slice(0, 10)}" required></label>
                <p class="booking-message availability-message" data-availability-message role="status" aria-live="polite">${translate(listing.availabilityLoadError ? "availabilityLoadFailure" : listing.availabilityRanges.length ? "availabilityPrompt" : "availabilityNotSet")}</p>
                <p class="availability-request-help">${translate("availabilityRequestHelp")}</p>`
        : isHouseRental
            ? `<label>${translate("bookingStartDate")}<input name="start_date" type="date" min="${new Date().toISOString().slice(0, 10)}" required></label>
                <label>${translate("bookingEndDate")}<input name="end_date" type="date" min="${new Date().toISOString().slice(0, 10)}" required></label>
                <p class="availability-request-help">${translate("houseRentalDateHelp")}</p>`
            : `<label>${translate("preferredDate")}<input name="preferred_date" type="date"></label>`;
    const bookingForm = `<form class="booking-form" aria-label="${escapeHtml(translate("bookingFormAria", { title: listing.title }))}" data-listing-id="${escapeHtml(listing.id)}" data-requires-availability="${requiresAvailability}" data-has-date-range="${requiresDateRange}" novalidate>
                <h4>${translate("requestBooking")}</h4>
                <label>${translate("customerName")}<input name="customer_name" type="text" maxlength="120" autocomplete="name" required></label>
                <label>${translate("customerWhatsApp")}<input name="customer_whatsapp" type="tel" maxlength="24" autocomplete="tel" inputmode="tel" required></label>
                ${bookingDates}
                <label>${translate("bookingMessage")}<textarea name="message" rows="3" maxlength="2000"></textarea></label>
                <label class="booking-honeypot" aria-hidden="true">Website<input name="website" type="text" tabindex="-1" autocomplete="off"></label>
                <p class="booking-message" data-booking-message role="status" aria-live="polite" aria-atomic="true" hidden></p>
                <button class="inquiry-btn" type="submit">${translate("bookingSubmit")}</button>
            </form>`;

    return `
        <article class="listing-card">
            <div class="listing-media">${image}</div>
            <div class="${listingContentClass}">
                <div class="listing-heading">
                    <p class="listing-category">${escapeHtml(translatedCategory)}</p>
                    <h3>${escapeHtml(listing.title)}</h3>
                </div>
                <p class="listing-description">${escapeHtml(listing.description)}</p>
                <div class="listing-details">
                    <p class="listing-location"><strong>${translate("locationLabel")}</strong> ${escapeHtml(listing.location)}</p>
                    ${availability}
                    ${price}
                </div>
                ${availableDates}
                ${bookingForm}
            </div>
        </article>`;
}

function setBookingFeedback(statusMessage, translationKey, state) {
    statusMessage.textContent = translate(translationKey);
    statusMessage.className = `booking-message is-${state}`;
    statusMessage.hidden = false;
}

async function getBookingErrorTranslationKey(error) {
    const response = error?.context;
    const status = Number(response?.status);

    if (response && typeof response.clone === "function") {
        let payload;
        try {
            payload = await response.clone().json();
        } catch (parseError) {
            console.warn("Could not parse the booking service error response.", parseError);
        }

        if (typeof payload?.error === "string" &&
            Object.prototype.hasOwnProperty.call(bookingErrorTranslationKeys, payload.error)) {
            return bookingErrorTranslationKeys[payload.error];
        }
    }

    if (status === 404) {
        return "bookingListingUnavailable";
    }
    if (status === 409) {
        return "availabilityUnavailable";
    }
    if (status === 413) {
        return "bookingRequestTooLarge";
    }
    if (status === 429) {
        return "bookingRateLimited";
    }
    if (status === 400 || status === 422) {
        return "bookingServerValidationError";
    }
    if (status >= 400) {
        return "bookingServerFailure";
    }

    const errorName = String(error?.name || "");
    const errorMessage = String(error?.message || "").toLowerCase();
    if (errorName === "FunctionsFetchError" ||
        (errorName === "TypeError" && /(fetch|network|load)/.test(errorMessage))) {
        return "bookingNetworkFailure";
    }

    return "bookingServerFailure";
}

async function submitBooking(event) {
    const form = event.target.closest(".booking-form");
    if (!form) {
        return;
    }

    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    const statusMessage = form.querySelector("[data-booking-message]");
    if (form.dataset.submitting === "true") {
        return;
    }

    if (!form.reportValidity()) {
        setBookingFeedback(statusMessage, "bookingClientValidation", "error");
        return;
    }

    if (form.dataset.requiresAvailability === "true" && !updateAvailabilityMessage(form)) {
        form.elements.start_date.focus();
        return;
    }

    const formData = new FormData(form);
    if (formData.get("website")) {
        return;
    }

    form.dataset.submitting = "true";
    submitButton.disabled = true;
    submitButton.textContent = translate("bookingSubmitting");
    setBookingFeedback(statusMessage, "bookingSubmitting", "pending");

    try {
        const { data, error } = await supabase.functions.invoke("submit-booking", {
            body: {
                listing_id: form.dataset.listingId,
                customer_name: String(formData.get("customer_name") || "").trim(),
                customer_whatsapp: String(formData.get("customer_whatsapp") || "").trim(),
                preferred_date: String(formData.get("preferred_date") || "") || null,
                start_date: String(formData.get("start_date") || "") || null,
                end_date: String(formData.get("end_date") || "") || null,
                message: String(formData.get("message") || "").trim()
            }
        });
        if (error) {
            throw error;
        }
        if (data?.ok !== true || typeof data.id !== "string" || !data.id) {
            throw new Error("Booking service returned an unexpected response.");
        }

        form.reset();
        if (form.dataset.requiresAvailability === "true") {
            updateAvailabilityMessage(form);
        }
        setBookingFeedback(statusMessage, "bookingSuccess", "success");
    } catch (error) {
        console.error("Could not submit booking request.", error);
        const translationKey = await getBookingErrorTranslationKey(error);
        setBookingFeedback(statusMessage, translationKey, "error");
    } finally {
        delete form.dataset.submitting;
        submitButton.disabled = false;
        submitButton.textContent = translate("bookingSubmit");
    }
}

function renderListings() {
    if (listings.length === 0) {
        listingGrid.innerHTML = "";
        resultsCount.textContent = "";
        emptyResults.hidden = true;
        return;
    }

    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;

    const matchingListings = listings.filter((listing) => {
        const searchableText = [
            listing.title,
            categoryName(listing.category),
            englishCategoryNames[listing.category],
            listing.location,
            listing.description
        ].join(" ").toLowerCase();
        const matchesSearch = searchableText.includes(searchTerm);
        const matchesCategory = selectedCategory === "all" || listing.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    listingGrid.innerHTML = matchingListings.map(createListingCard).join("");
    resultsCount.textContent = translate(matchingListings.length === 1 ? "resultOne" : "resultMany", {
        count: matchingListings.length
    });
    emptyResults.hidden = matchingListings.length !== 0;
}

async function loadPublishedListings() {
    try {
        const { data, error } = await supabase
            .from("listings")
            .select("id, title, category, description, price, currency, location, image_url, status")
            .eq("status", "published");

        if (error) {
            console.error("Could not load published listings from Supabase.", error);
            setListingStatus("listingLoadError");
            return;
        }

        const publishedListings = (data || [])
            .filter((listing) => listing && listing.status === "published")
            .map(mapSupabaseListing);

        const calendarListings = publishedListings.filter((listing) =>
            ["cars", "hotels"].includes(listing.category)
        );
        if (calendarListings.length > 0) {
            const availabilityResult = await supabase
                .from(AVAILABILITY_RANGES_TABLE)
                .select("listing_id,start_date,end_date")
                .in("listing_id", calendarListings.map((listing) => listing.id))
                .order("start_date", { ascending: true });

            if (availabilityResult.error) {
                console.error("Could not load listing availability ranges.", availabilityResult.error);
                listings = publishedListings.map((listing) => ({
                    ...listing,
                    availabilityLoadError: ["cars", "hotels"].includes(listing.category)
                }));
            } else {
                const rangesByListing = new Map();
                for (const range of availabilityResult.data || []) {
                    const ranges = rangesByListing.get(range.listing_id) || [];
                    ranges.push(range);
                    rangesByListing.set(range.listing_id, ranges);
                }
                listings = publishedListings.map((listing) => ({
                    ...listing,
                    availabilityRanges: rangesByListing.get(listing.id) || []
                }));
            }
        } else {
            listings = publishedListings;
        }

        setListingStatus(listings.length === 0 ? "listingEmpty" : "listingLoading", listings.length !== 0);
        renderListings();
    } catch (error) {
        console.error("Could not load published listings from Supabase.", error);
        setListingStatus("listingLoadError");
    }
}

searchInput.addEventListener("input", renderListings);
listingGrid.addEventListener("change", (event) => {
    const form = event.target.closest(".booking-form");
    if (!form || form.dataset.hasDateRange !== "true") {
        return;
    }

    if (event.target.name === "start_date") {
        form.elements.end_date.min = event.target.value
            ? addUtcDays(event.target.value, 1)
            : new Date().toISOString().slice(0, 10);
    }
    if (form.dataset.requiresAvailability === "true") {
        updateAvailabilityMessage(form);
    }
});
listingGrid.addEventListener("submit", submitBooking);
searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        listingsSection.scrollIntoView({ block: "start" });
    }
});
categoryFilter.addEventListener("change", renderListings);

document.querySelectorAll(".category-link").forEach((link) => {
    link.addEventListener("click", () => {
        categoryFilter.value = link.dataset.category;
        renderListings();
    });
});

const menuToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");
const heroImage = document.querySelector(".hero-image");

menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    primaryNavigation.classList.toggle("is-open", !isExpanded);
});

primaryNavigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
        menuToggle.setAttribute("aria-expanded", "false");
        primaryNavigation.classList.remove("is-open");
    }
});

languageSelects.forEach((languageSelect) => {
    languageSelect.addEventListener("change", () => {
        const selectedLanguage = languageSelect.value;
        if (!Object.prototype.hasOwnProperty.call(translations, selectedLanguage)) {
            return;
        }

        localStorage.setItem(LANGUAGE_STORAGE_KEY, selectedLanguage);
        applyTranslations(selectedLanguage);
        menuToggle.setAttribute("aria-expanded", "false");
        primaryNavigation.classList.remove("is-open");
    });
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && primaryNavigation.classList.contains("is-open")) {
        menuToggle.setAttribute("aria-expanded", "false");
        primaryNavigation.classList.remove("is-open");
        menuToggle.focus();
    }
});

heroImage.addEventListener("error", () => {
    heroImage.hidden = true;
});

const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
applyTranslations(Object.prototype.hasOwnProperty.call(translations, savedLanguage) ? savedLanguage : "fr");
loadPublishedListings();
