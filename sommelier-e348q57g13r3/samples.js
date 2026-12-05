/* Three sample wine lists for the prototype (invented restaurants, real wines, indicative prices). */
window.MS_SAMPLES = [
  {
    id: 'bistro', cur: '€',
    name: { en: 'Le Bistrot du Marché · Lyon', fr: 'Le Bistrot du Marché · Lyon' },
    text: `CHAMPAGNES & BULLES
Crémant de Bourgogne Brut, Domaine Parigot ........ 9 / 42
Champagne Brut Réserve, Pol Roger NV ........ 98
Ruinart Blanc de Blancs NV ........ 145
VINS BLANCS
Muscadet Sèvre et Maine sur lie, Domaine de la Pépière 2023 ...... 7 / 32
Mâcon-Villages, Domaine Talmard 2023 ...... 8 / 38
Sancerre « Les Romains », Gitton 2022 ...... 62
Chablis 1er Cru Montmains, Brocard 2021 ...... 69
Alsace Gewurztraminer, Trimbach 2020 ...... 54
Vouvray demi-sec, Domaine Huet 2019 ...... 58
Pouilly-Fuissé, Château Fuissé 2021 ...... 75
Meursault, Domaine Roulot 2020 ...... 180
ROSÉS
Côtes de Provence, Château Minuty 2023 ...... 8 / 39
Tavel, Domaine de la Mordorée 2022 ...... 45
VINS ROUGES
Beaujolais-Villages, Domaine Dupeuble 2023 ...... 7 / 30
Morgon Côte du Py, Jean Foillard 2021 ...... 59
Chinon, Bernard Baudry 2020 ...... 44
Côtes du Rhône, E. Guigal 2020 ...... 8 / 36
Bordeaux Supérieur, Château Penin 2019 ...... 38
Bourgogne Pinot Noir, Domaine Lafarge 2021 ...... 48
Cahors, Château du Cèdre 2018 ...... 49
Crozes-Hermitage, Alain Graillot 2020 ...... 58
Saint-Émilion Grand Cru, Château Fombrauge 2016 ...... 85
Châteauneuf-du-Pape, Vieux Télégraphe 2018 ...... 110
Gevrey-Chambertin, Rossignol-Trapet 2019 ...... 120
Château Lynch-Bages 2014 ...... 240
VINS DOUX
Muscat de Beaumes-de-Venise, Domaine de Durban, le verre ...... 9
Sauternes, Château Suduiraut 2015 (37,5 cl) ...... 65`,
  },
  {
    id: 'trattoria', cur: '€',
    name: { en: 'Trattoria da Lucia · Milan', fr: 'Trattoria da Lucia · Milan' },
    text: `SPUMANTI
Prosecco Superiore Valdobbiadene Brut, Bisol ...... 8 / 38
Lambrusco di Sorbara, Paltrinieri ...... 32
Franciacorta Brut, Ca' del Bosco ...... 72
VINI BIANCHI
Pinot Grigio delle Venezie, Santa Margherita 2023 ...... 9 / 40
Soave Classico, Pieropan 2022 ...... 42
Verdicchio dei Castelli di Jesi, Bucci 2021 ...... 48
Gavi di Gavi, La Scolca 2022 ...... 52
Etna Bianco, Benanti 2022 ...... 55
VINI ROSSI
Montepulciano d'Abruzzo, Masciarelli 2021 ...... 8 / 34
Nero d'Avola, Planeta 2021 ...... 36
Primitivo di Manduria, Feudi di San Marzano 2021 ...... 39
Valpolicella Ripasso, Zenato 2020 ...... 52
Chianti Classico, Fèlsina 2020 ...... 58
Barbera d'Asti "Bricco dell'Uccellone", Braida 2019 ...... 85
Barbaresco, Produttori del Barbaresco 2019 ...... 88
Barolo "Albe", G.D. Vajra 2019 ...... 95
Amarone della Valpolicella, Allegrini 2017 ...... 120
Brunello di Montalcino, Casanova di Neri 2017 ...... 135
Tignanello, Antinori 2019 ...... 190
VINI DOLCI
Moscato d'Asti, Saracco ...... 8 / 35
Vin Santo del Chianti Classico, Isole e Olena (375 ml) ...... 70`,
  },
  {
    id: 'steakhouse', cur: '$',
    name: { en: 'The Brass Rail Steakhouse · New York', fr: 'The Brass Rail Steakhouse · New York' },
    text: `SPARKLING
Moët & Chandon Impérial Brut NV ...... 24 / 120
Schramsberg Blanc de Blancs, North Coast 2020 ...... 85
WHITES
Cloudy Bay Sauvignon Blanc, Marlborough 2023 ...... 16 / 68
Martín Códax Albariño, Rías Baixas 2022 ...... 48
Dr. Loosen Riesling Kabinett, Mosel 2022 ...... 52
Sonoma-Cutrer Chardonnay, Russian River Ranches 2022 ...... 64
Trimbach Riesling, Alsace 2020 ...... 70
Domaine Laroche Chablis Saint Martin 2022 ...... 78
Rombauer Chardonnay, Carneros 2022 ...... 18 / 89
ROSÉ
Whispering Angel, Côtes de Provence 2023 ...... 15 / 62
REDS
Meiomi Pinot Noir, California 2022 ...... 14 / 58
Catena Malbec, Mendoza 2021 ...... 15 / 60
Montes Alpha Carmenere, Colchagua 2021 ...... 55
Muga Reserva, Rioja 2019 ...... 72
Two Hands "Gnarly Dudes" Shiraz, Barossa Valley 2021 ...... 78
Ridge "Lytton Springs" Zinfandel, Dry Creek Valley 2020 ...... 95
Felton Road Pinot Noir, Central Otago 2021 ...... 110
Penfolds Bin 389 Cabernet Shiraz, South Australia 2019 ...... 125
Jordan Cabernet Sauvignon, Alexander Valley 2019 ...... 135
Domaine Serene Evenstad Reserve Pinot Noir, Willamette Valley 2019 ...... 140
Caymus Cabernet Sauvignon, Napa Valley 2021 ...... 210
Almaviva, Puente Alto 2019 ...... 260
Tenuta San Guido Sassicaia 2019 ...... 650
DESSERT & PORT
Taylor Fladgate 20 Year Tawny Port ...... 22
Royal Tokaji 5 Puttonyos 2017 (500 ml) ...... 120`,
  },
];

/* Sample bottle labels for the wine-shop mode: the text as it appears on the front and back labels. */
window.MS_LABELS = [
  { id: 'l1', text: `CHÂTEAU LYNCH-BAGES\nGrand Cru Classé en 1855\nPAUILLAC\nAppellation Pauillac Contrôlée\n2018\nGrand Vin de Bordeaux\nMis en bouteille au château` },
  { id: 'l2', text: `Domaine Vacheron\nSANCERRE\nAppellation Sancerre Contrôlée\nVin blanc sec\n2022\nMis en bouteille au domaine, Sancerre, France` },
  { id: 'l3', text: `BOURGOGNE\nPinot Noir\nAppellation Bourgogne Contrôlée\n2021\nMis en bouteille par Maison Exemple, négociant à Nuits-Saint-Georges, Côte-d'Or` },
  { id: 'l4', text: `E. GUIGAL\nCÔTES DU RHÔNE\nRouge\nAppellation Côtes du Rhône Contrôlée\n2020\nAmpuis, France` },
  { id: 'l5', text: `CLOUDY BAY\nSauvignon Blanc\nMarlborough\n2023\nProduct of New Zealand` },
  { id: 'l6', text: `Marqués de Riscal\nRIOJA\nReserva\nDenominación de Origen Calificada\n2019\nEmbotellado por Herederos del Marqués de Riscal, Elciego` },
];

/* Sample EU e-label pages (the text a QR code on the bottle opens): invented producers, realistic layout. */
window.MS_ELABELS = [
  { id: 'e1', name: 'Vouvray demi-sec', text: `Domaine Exemple\nVouvray\nAppellation Vouvray Contrôlée\nVin blanc 2022\n12,5 % vol\nDéclaration nutritionnelle pour 100 ml\nÉnergie 335 kJ / 80 kcal\nGlucides 2,4 g dont sucres 2,2 g\nIngrédients : raisins, conservateur : sulfites\nMis en bouteille au domaine` },
  { id: 'e2', name: 'Champagne Brut Nature', text: `Champagne Exemple Brut Nature\nAppellation Champagne Contrôlée\n12 % vol\nNutrition declaration per 100 ml\nEnergy 280 kJ / 67 kcal\nCarbohydrate 0.1 g of which sugars 0.1 g\nIngredients: grapes, tirage liqueur, preservative: sulphites` },
  { id: 'e3', name: 'Châteauneuf-du-Pape 15%', text: `Château Exemple\nChâteauneuf-du-Pape\nAppellation Châteauneuf-du-Pape Contrôlée\nRouge 2020\n15 % vol\nPour 100 ml : énergie 375 kJ / 90 kcal · glucides 0,3 g dont sucres 0,1 g\nIngrédients : raisins, conservateur : sulfites` },
];

/* Sample barcodes (02… = in-store codes, so they can never clash with a real product). 3760000000017 stays unknown, to show how the app learns. */
window.MS_BARCODES = [
  { code: '0200000000011', name: 'Sancerre', text: window.MS_LABELS[1].text },
  { code: '0200000000028', name: 'Vouvray (e-label)', text: window.MS_ELABELS[0].text, source: 'elabel' },
  { code: '3760000000017', name: '?' },
];
