/* My Sommelier: wine style knowledge base (prototype v0.1, 2026-11-27; scores reviewed 2026-12-04)
 *
 * Every wine is described on the same six axes, scored 1 to 5:
 *   b = body (light .. full)            s = sweetness (bone dry .. sweet)
 *   a = acidity (soft .. crisp)         t = tannin (smooth .. grippy; whites = 1)
 *   o = oak (unoaked .. toasty / buttery; for sparkling = brioche / toast)
 *   f = fruit (citrus, green, mineral .. ripe, tropical, jammy)
 * Types: W white, R red, P rosé, S sparkling, D sweet / dessert.
 *
 * Appellations with `region:true` are New World or grape-labelled regions: the
 * wine's profile is the grape named on the list (or the region's default grape)
 * plus the region's `mod` (warmer region = fuller, riper, softer).
 * `alt` holds the other colours an appellation makes (Sancerre rouge, Rioja blanco…).
 */
window.MS_DATA = (function () {
  const GRAPES = [
    // ---- 10 white
    { id: 'chardonnay', n: 'Chardonnay', ty: 'W', p: { b: 3.5, s: 1, a: 3, t: 1, o: 3, f: 3 }, alias: ['chardonnay'], say: 'shar-doh-NAY', lang: 'fr-FR', fav: 1 },
    { id: 'sauvignon', n: 'Sauvignon Blanc', ty: 'W', p: { b: 2, s: 1, a: 4.5, t: 1, o: 1, f: 2.5 }, alias: ['sauvignon blanc', 'sauvignon', 'fume blanc'], say: 'SO-vin-yon BLAHNK', lang: 'fr-FR', fav: 1 },
    { id: 'riesling', n: 'Riesling', ty: 'W', p: { b: 2, s: 2, a: 5, t: 1, o: 1, f: 3 }, alias: ['riesling'], say: 'REEZ-ling', lang: 'de-DE', fav: 1 },
    { id: 'pinotgrigio', n: 'Pinot Grigio / Gris', ty: 'W', p: { b: 2, s: 1, a: 3, t: 1, o: 1, f: 2 }, alias: ['pinot grigio', 'pinot gris', 'grauburgunder', 'ruländer'], say: 'PEE-no GREE-jo', lang: 'it-IT', fav: 1 },
    { id: 'chenin', n: 'Chenin Blanc', ty: 'W', p: { b: 2.5, s: 2, a: 4.5, t: 1, o: 1.5, f: 3 }, alias: ['chenin blanc', 'chenin', 'steen'], say: 'SHEN-in BLAHNK', lang: 'fr-FR', fav: 1 },
    { id: 'gewurz', n: 'Gewurztraminer', ty: 'W', p: { b: 4, s: 2.5, a: 2, t: 1, o: 1, f: 5 }, alias: ['gewurztraminer', 'gewürztraminer', 'traminer'], say: 'geh-VURTS-tra-mee-ner', lang: 'de-DE', fav: 1 },
    { id: 'viognier', n: 'Viognier', ty: 'W', p: { b: 4, s: 1, a: 2, t: 1, o: 2, f: 4.5 }, alias: ['viognier'], say: 'vee-oh-NYAY', lang: 'fr-FR', fav: 1 },
    { id: 'albarino', n: 'Albariño', ty: 'W', p: { b: 2, s: 1, a: 4.5, t: 1, o: 1, f: 2.5 }, alias: ['albarino', 'albariño', 'alvarinho'], say: 'al-ba-REEN-yo', lang: 'es-ES', fav: 1 },
    { id: 'gruner', n: 'Grüner Veltliner', ty: 'W', p: { b: 2.5, s: 1, a: 4, t: 1, o: 1, f: 2 }, alias: ['gruner veltliner', 'grüner veltliner', 'gruner', 'grüner', 'veltliner'], say: 'GROO-ner FELT-lee-ner', lang: 'de-AT', fav: 1 },
    { id: 'semillon', n: 'Sémillon', ty: 'W', p: { b: 3, s: 1, a: 3, t: 1, o: 2, f: 3 }, alias: ['semillon', 'sémillon'], say: 'SEM-ee-yon', lang: 'fr-FR', fav: 1 },
    // ---- 10 red
    { id: 'cabernet', n: 'Cabernet Sauvignon', ty: 'R', p: { b: 4.5, s: 1, a: 3, t: 4.5, o: 4, f: 3.5 }, alias: ['cabernet sauvignon', 'cabernet', 'cab sauv'], say: 'KAB-er-nay SO-vin-yon', lang: 'fr-FR', fav: 1 },
    { id: 'merlot', n: 'Merlot', ty: 'R', p: { b: 3.5, s: 1, a: 3, t: 3, o: 3, f: 4 }, alias: ['merlot'], say: 'mer-LOH', lang: 'fr-FR', fav: 1 },
    { id: 'pinotnoir', n: 'Pinot Noir', ty: 'R', p: { b: 2, s: 1, a: 4, t: 2, o: 2, f: 3 }, alias: ['pinot noir', 'spatburgunder', 'spätburgunder', 'blauburgunder', 'pinot nero'], say: 'PEE-no NWAHR', lang: 'fr-FR', fav: 1 },
    { id: 'syrah', n: 'Syrah / Shiraz', ty: 'R', p: { b: 4, s: 1, a: 3, t: 3.5, o: 3, f: 4 }, alias: ['syrah', 'shiraz'], say: 'see-RAH / shi-RAZ', lang: 'fr-FR', fav: 1 },
    { id: 'grenache', n: 'Grenache / Garnacha', ty: 'R', p: { b: 3.5, s: 1, a: 2.5, t: 2.5, o: 1.5, f: 4.5 }, alias: ['grenache', 'garnacha', 'cannonau'], say: 'gruh-NASH', lang: 'fr-FR', fav: 1 },
    { id: 'tempranillo', n: 'Tempranillo', ty: 'R', p: { b: 3.5, s: 1, a: 3, t: 3.5, o: 3.5, f: 3 }, alias: ['tempranillo', 'tinto fino', 'tinta roriz', 'tinta de toro'], say: 'tem-pra-NEE-yo', lang: 'es-ES', fav: 1 },
    { id: 'sangiovese', n: 'Sangiovese', ty: 'R', p: { b: 3, s: 1, a: 4.5, t: 3.5, o: 2, f: 2.5 }, alias: ['sangiovese'], say: 'san-jo-VAY-zay', lang: 'it-IT', fav: 1 },
    { id: 'nebbiolo', n: 'Nebbiolo', ty: 'R', p: { b: 3.5, s: 1, a: 4.5, t: 5, o: 2.5, f: 2.5 }, alias: ['nebbiolo'], say: 'neb-YO-lo', lang: 'it-IT', fav: 1 },
    { id: 'malbec', n: 'Malbec', ty: 'R', p: { b: 4, s: 1, a: 3, t: 3.5, o: 3, f: 4.5 }, alias: ['malbec'], say: 'MAL-bek', lang: 'es-AR', fav: 1 },
    { id: 'zinfandel', n: 'Zinfandel / Primitivo', ty: 'R', p: { b: 4.5, s: 1.5, a: 2.5, t: 3, o: 3, f: 5 }, alias: ['zinfandel', 'primitivo', 'zin'], say: 'ZIN-fan-del', lang: 'en-US', fav: 1 },
    // ---- recognised on lists, not offered as favourites
    { id: 'gamay', n: 'Gamay', ty: 'R', p: { b: 2, s: 1, a: 4, t: 1.5, o: 1, f: 4 }, alias: ['gamay'], say: 'ga-MAY', lang: 'fr-FR' },
    { id: 'cabfranc', n: 'Cabernet Franc', ty: 'R', p: { b: 2.5, s: 1, a: 4, t: 3, o: 1.5, f: 2.5 }, alias: ['cabernet franc'], say: 'KAB-er-nay FRAHN', lang: 'fr-FR' },
    { id: 'carmenere', n: 'Carménère', ty: 'R', p: { b: 3.5, s: 1, a: 3, t: 3, o: 2.5, f: 3.5 }, alias: ['carmenere', 'carménère'], say: 'kar-men-AIR', lang: 'es-CL' },
    { id: 'pinotage', n: 'Pinotage', ty: 'R', p: { b: 4, s: 1, a: 3, t: 3.5, o: 3, f: 4 }, alias: ['pinotage'], say: 'PEE-no-tahj', lang: 'en-ZA' },
    { id: 'barbera', n: 'Barbera', ty: 'R', p: { b: 3, s: 1, a: 5, t: 2, o: 2, f: 4 }, alias: ['barbera'], say: 'bar-BAIR-a', lang: 'it-IT' },
    { id: 'mourvedre', n: 'Mourvèdre / Monastrell', ty: 'R', p: { b: 4, s: 1, a: 3, t: 4, o: 2.5, f: 3 }, alias: ['mourvedre', 'mourvèdre', 'monastrell', 'mataro'], say: 'moor-VED-ruh', lang: 'fr-FR' },
    { id: 'touriga', n: 'Touriga Nacional', ty: 'R', p: { b: 4, s: 1, a: 3, t: 4, o: 3, f: 4 }, alias: ['touriga nacional', 'touriga'], say: 'too-REE-ga na-syo-NAHL', lang: 'pt-PT' },
    { id: 'mencia', n: 'Mencía', ty: 'R', p: { b: 2.5, s: 1, a: 4, t: 2.5, o: 1.5, f: 3 }, alias: ['mencia', 'mencía'], say: 'men-THEE-a', lang: 'es-ES' },
    { id: 'blaufrankisch', n: 'Blaufränkisch', ty: 'R', p: { b: 3, s: 1, a: 4, t: 3, o: 2, f: 3 }, alias: ['blaufrankisch', 'blaufränkisch', 'lemberger'], say: 'blow-FRENK-ish', lang: 'de-AT' },
    { id: 'zweigelt', n: 'Zweigelt', ty: 'R', p: { b: 2.5, s: 1, a: 3.5, t: 2, o: 1.5, f: 4 }, alias: ['zweigelt'], say: 'TSVY-gelt', lang: 'de-AT' },
    { id: 'neroavola', n: "Nero d'Avola", ty: 'R', p: { b: 4, s: 1, a: 3, t: 3, o: 2, f: 4.5 }, alias: ['nero d avola', 'nero davola'], say: 'NAY-ro DAH-vo-la', lang: 'it-IT' },
    { id: 'torrontes', n: 'Torrontés', ty: 'W', p: { b: 2.5, s: 1.5, a: 3, t: 1, o: 1, f: 4.5 }, alias: ['torrontes', 'torrontés'], say: 'tor-ron-TES', lang: 'es-AR' },
    { id: 'verdejo', n: 'Verdejo', ty: 'W', p: { b: 2, s: 1, a: 4, t: 1, o: 1, f: 2.5 }, alias: ['verdejo'], say: 'vair-DAY-ho', lang: 'es-ES' },
    { id: 'vermentino', n: 'Vermentino', ty: 'W', p: { b: 2, s: 1, a: 3.5, t: 1, o: 1, f: 2.5 }, alias: ['vermentino', 'rolle'], say: 'vair-men-TEE-no', lang: 'it-IT' },
    { id: 'muscat', n: 'Muscat / Moscato', ty: 'W', p: { b: 2, s: 3, a: 3, t: 1, o: 1, f: 5 }, alias: ['muscat', 'moscato', 'moscatel'], say: 'MUSS-kat', lang: 'fr-FR' },
    { id: 'melon', n: 'Melon de Bourgogne', ty: 'W', p: { b: 1.5, s: 1, a: 5, t: 1, o: 1, f: 1.5 }, alias: ['melon de bourgogne'], say: 'muh-LON', lang: 'fr-FR' },
    { id: 'pinotblanc', n: 'Pinot Blanc', ty: 'W', p: { b: 2.5, s: 1, a: 3, t: 1, o: 1, f: 2.5 }, alias: ['pinot blanc', 'pinot bianco', 'weissburgunder', 'klevner'], say: 'PEE-no BLAHNK', lang: 'fr-FR' },
  ];

  // shorthand: P(b,s,a,t,o,f)
  const P = (b, s, a, t, o, f) => ({ b, s, a, t, o, f });

  const APPS = [
    // ================= FRANCE
    { id: 'champagne', n: 'Champagne', c: 'FR', ty: 'S', g: ['chardonnay', 'pinotnoir'], p: P(3, 1.5, 5, 1, 3, 2), alias: ['champagne', 'moet', 'moet chandon', 'veuve clicquot', 'ruinart', 'krug', 'dom perignon', 'bollinger', 'taittinger', 'laurent perrier', 'pol roger', 'louis roederer', 'roederer', 'billecart salmon', 'deutz', 'perrier jouet', 'henriot', 'gosset', 'drappier', 'jacquesson', 'cristal', 'piper heidsieck', 'charles heidsieck', 'mumm', 'nicolas feuillatte', 'lanson', 'pommery'], say: 'sham-PAIN', lang: 'fr-FR' },
    { id: 'cremant', n: 'Crémant', c: 'FR', ty: 'S', g: ['chardonnay'], p: P(2.5, 1.5, 4.5, 1, 2, 2.5), alias: ['cremant', 'cremant de bourgogne', 'cremant d alsace', 'cremant de loire', 'cremant du jura', 'cremant de limoux'], say: 'kray-MAHN', lang: 'fr-FR' },
    { id: 'chablis', n: 'Chablis', c: 'FR', ty: 'W', g: ['chardonnay'], p: P(2, 1, 5, 1, 1, 1.5), alias: ['chablis', 'petit chablis', 'chablis premier cru', 'chablis grand cru'], say: 'sha-BLEE', lang: 'fr-FR' },
    { id: 'meursault', n: 'Meursault', c: 'FR', ty: 'W', g: ['chardonnay'], p: P(4, 1, 3, 1, 4, 3.5), alias: ['meursault'], say: 'mur-SO', lang: 'fr-FR' },
    { id: 'puligny', n: 'Puligny-Montrachet', c: 'FR', ty: 'W', g: ['chardonnay'], p: P(3.5, 1, 4, 1, 3, 3), alias: ['puligny montrachet', 'chassagne montrachet', 'saint aubin', 'montrachet', 'batard montrachet', 'chevalier montrachet', 'corton charlemagne', 'charlemagne'], say: 'poo-lee-NYEE mon-ra-SHAY', lang: 'fr-FR',
      alt: { R: { g: ['pinotnoir'], p: P(3, 1, 4, 3, 2, 3) } } },
    { id: 'pouillyfuisse', n: 'Pouilly-Fuissé', c: 'FR', ty: 'W', g: ['chardonnay'], p: P(3.5, 1, 3, 1, 3, 3.5), alias: ['pouilly fuisse', 'saint veran'], say: 'poo-yee fwee-SAY', lang: 'fr-FR' },
    { id: 'macon', n: 'Mâcon-Villages', c: 'FR', ty: 'W', g: ['chardonnay'], p: P(2.5, 1, 3.5, 1, 1, 3), alias: ['macon', 'macon villages', 'vire clesse', 'montagny', 'pouilly loche', 'pouilly vinzelles'], say: 'mah-KON vee-LAHJ', lang: 'fr-FR' },
    { id: 'bourgogne', n: 'Bourgogne', c: 'FR', ty: 'R', g: ['pinotnoir'], p: P(2, 1, 4, 2, 1.5, 3), alias: ['bourgogne', 'burgundy', 'bourgogne cote d or', 'hautes cotes de beaune', 'hautes cotes de nuits', 'marsannay', 'passetoutgrains'], say: 'boor-GON-yuh', lang: 'fr-FR',
      alt: { W: { g: ['chardonnay'], p: P(2.5, 1, 3.5, 1, 1.5, 2.5) } } },
    { id: 'aligote', n: 'Bourgogne Aligoté', c: 'FR', ty: 'W', g: [], p: P(2, 1, 4.5, 1, 1, 2), alias: ['aligote', 'bourgogne aligote', 'bouzeron'], say: 'a-lee-go-TAY', lang: 'fr-FR' },
    { id: 'gevrey', n: 'Gevrey-Chambertin', c: 'FR', ty: 'R', g: ['pinotnoir'], p: P(3, 1, 4, 3, 3, 3), alias: ['gevrey chambertin', 'chambertin', 'morey saint denis', 'clos de la roche', 'clos saint denis', 'fixin'], say: 'zhev-RAY shahm-bair-TAN', lang: 'fr-FR' },
    { id: 'chambolle', n: 'Chambolle-Musigny', c: 'FR', ty: 'R', g: ['pinotnoir'], p: P(2.5, 1, 4, 2, 2.5, 3), alias: ['chambolle musigny', 'musigny', 'bonnes mares'], say: 'shahm-BOL moo-zee-NYEE', lang: 'fr-FR' },
    { id: 'vosne', n: 'Vosne-Romanée', c: 'FR', ty: 'R', g: ['pinotnoir'], p: P(3, 1, 4, 3, 3, 3.5), alias: ['vosne romanee', 'clos de vougeot', 'clos vougeot', 'vougeot', 'echezeaux', 'grands echezeaux', 'richebourg', 'la tache', 'romanee conti', 'romanee saint vivant'], say: 'vohn ro-ma-NAY', lang: 'fr-FR' },
    { id: 'nuits', n: 'Nuits-Saint-Georges', c: 'FR', ty: 'R', g: ['pinotnoir'], p: P(3, 1, 4, 3.5, 3, 3), alias: ['nuits saint georges', 'cote de nuits villages'], say: 'nwee san JORJ', lang: 'fr-FR' },
    { id: 'volnay', n: 'Volnay', c: 'FR', ty: 'R', g: ['pinotnoir'], p: P(2.5, 1, 4, 2.5, 2, 3), alias: ['volnay', 'beaune', 'savigny les beaune', 'cote de beaune', 'santenay', 'monthelie', 'auxey duresses', 'chorey les beaune', 'pernand vergelesses', 'ladoix', 'maranges'], say: 'vol-NAY', lang: 'fr-FR',
      alt: { W: { g: ['chardonnay'], p: P(3, 1, 3.5, 1, 2.5, 3) } } },
    { id: 'pommard', n: 'Pommard', c: 'FR', ty: 'R', g: ['pinotnoir'], p: P(3.5, 1, 4, 3.5, 2.5, 3), alias: ['pommard', 'corton', 'aloxe corton'], say: 'po-MAR', lang: 'fr-FR' },
    { id: 'mercurey', n: 'Mercurey', c: 'FR', ty: 'R', g: ['pinotnoir'], p: P(2.5, 1, 4, 2.5, 2, 3), alias: ['mercurey', 'givry', 'rully'], say: 'mair-kew-RAY', lang: 'fr-FR',
      alt: { W: { g: ['chardonnay'], p: P(2.5, 1, 3.5, 1, 2, 3) } } },
    { id: 'beaujolais', n: 'Beaujolais', c: 'FR', ty: 'R', g: ['gamay'], p: P(2, 1, 4, 1.5, 1, 4), alias: ['beaujolais', 'beaujolais villages', 'beaujolais nouveau', 'chiroubles', 'saint amour', 'julienas', 'regnie'], say: 'bo-zho-LAY', lang: 'fr-FR' },
    { id: 'fleurie', n: 'Fleurie', c: 'FR', ty: 'R', g: ['gamay'], p: P(2, 1, 4, 1.5, 1, 4), alias: ['fleurie', 'brouilly', 'cote de brouilly'], say: 'flur-EE', lang: 'fr-FR' },
    { id: 'morgon', n: 'Morgon', c: 'FR', ty: 'R', g: ['gamay'], p: P(3, 1, 4, 2.5, 1, 3.5), alias: ['morgon', 'moulin a vent', 'chenas'], say: 'mor-GON', lang: 'fr-FR' },
    { id: 'sancerre', n: 'Sancerre', c: 'FR', ty: 'W', g: ['sauvignon'], p: P(2, 1, 5, 1, 1, 2), alias: ['sancerre', 'menetou salon', 'quincy', 'reuilly'], say: 'sahn-SAIR', lang: 'fr-FR',
      alt: { R: { g: ['pinotnoir'], p: P(2, 1, 4, 2, 1, 2.5) }, P: { g: ['pinotnoir'], p: P(1.5, 1, 4, 1, 1, 2.5) } } },
    { id: 'pouillyfume', n: 'Pouilly-Fumé', c: 'FR', ty: 'W', g: ['sauvignon'], p: P(2, 1, 4.5, 1, 1, 2), alias: ['pouilly fume', 'blanc fume de pouilly'], say: 'poo-yee foo-MAY', lang: 'fr-FR' },
    { id: 'touraine', n: 'Touraine Sauvignon', c: 'FR', ty: 'W', g: ['sauvignon'], p: P(2, 1, 4.5, 1, 1, 2.5), alias: ['touraine', 'cheverny'], say: 'too-REN', lang: 'fr-FR' },
    { id: 'vouvray', n: 'Vouvray', c: 'FR', ty: 'W', g: ['chenin'], p: P(2.5, 2, 4.5, 1, 1, 3), alias: ['vouvray', 'montlouis', 'montlouis sur loire'], say: 'voo-VRAY', lang: 'fr-FR' },
    { id: 'savennieres', n: 'Savennières', c: 'FR', ty: 'W', g: ['chenin'], p: P(3, 1, 5, 1, 1.5, 2.5), alias: ['savennieres'], say: 'sa-ven-YAIR', lang: 'fr-FR' },
    { id: 'anjou', n: 'Anjou / Saumur', c: 'FR', ty: 'R', g: ['cabfranc'], p: P(2.5, 1, 4, 2.5, 1.5, 3), alias: ['anjou', 'anjou villages', 'saumur'], say: 'ahn-ZHOO', lang: 'fr-FR',
      alt: { W: { g: ['chenin'], p: P(2.5, 1, 4.5, 1, 1.5, 3) } } },
    { id: 'anjourose', n: 'Rosé d’Anjou', c: 'FR', ty: 'P', g: [], p: P(2, 2.5, 3.5, 1, 1, 3.5), alias: ['rose d anjou', 'cabernet d anjou'], say: 'ro-ZAY dahn-ZHOO', lang: 'fr-FR' },
    { id: 'muscadet', n: 'Muscadet', c: 'FR', ty: 'W', g: ['melon'], p: P(1.5, 1, 5, 1, 1, 1.5), alias: ['muscadet', 'muscadet sevre et maine'], say: 'moos-ka-DAY', lang: 'fr-FR' },
    { id: 'chinon', n: 'Chinon', c: 'FR', ty: 'R', g: ['cabfranc'], p: P(2.5, 1, 4, 3, 1.5, 2.5), alias: ['chinon', 'bourgueil', 'saint nicolas de bourgueil', 'saumur champigny'], say: 'shee-NON', lang: 'fr-FR' },
    { id: 'alsace', n: 'Alsace', c: 'FR', ty: 'W', g: ['riesling'], region: true, mod: { b: 0.5, s: -0.5 }, p: P(2.5, 1.5, 4.5, 1, 1, 3), alias: ['alsace', 'vin d alsace', 'alsace grand cru'], say: 'al-ZASS', lang: 'fr-FR' },
    { id: 'bordeaux', n: 'Bordeaux', c: 'FR', ty: 'R', g: ['merlot', 'cabernet'], p: P(3, 1, 3, 3, 2, 3), alias: ['bordeaux', 'cotes de bordeaux', 'blaye', 'cotes de bourg', 'castillon'], say: 'bor-DOH', lang: 'fr-FR',
      alt: { W: { g: ['sauvignon', 'semillon'], p: P(2, 1, 4, 1, 1, 3) }, P: { g: ['merlot'], p: P(2, 1, 3.5, 1, 1, 3.5) } } },
    { id: 'bordeauxsup', n: 'Bordeaux Supérieur', c: 'FR', ty: 'R', g: ['merlot', 'cabernet'], p: P(3.5, 1, 3, 3, 2.5, 3.5), alias: ['bordeaux superieur'], say: 'bor-DOH soo-pay-RYUR', lang: 'fr-FR' },
    { id: 'entredeuxmers', n: 'Entre-Deux-Mers', c: 'FR', ty: 'W', g: ['sauvignon', 'semillon'], p: P(2, 1, 4, 1, 1, 3), alias: ['entre deux mers'], say: 'ahn-truh duh MAIR', lang: 'fr-FR' },
    { id: 'graves', n: 'Graves', c: 'FR', ty: 'R', g: ['cabernet', 'merlot'], p: P(3.5, 1, 3.5, 3.5, 3, 3), alias: ['graves'], say: 'GRAHV', lang: 'fr-FR',
      alt: { W: { g: ['semillon', 'sauvignon'], p: P(3, 1, 3.5, 1, 2.5, 3) } } },
    { id: 'pessac', n: 'Pessac-Léognan', c: 'FR', ty: 'R', g: ['cabernet', 'merlot'], p: P(4, 1, 3.5, 4, 4, 3), alias: ['pessac leognan', 'pessac', 'haut brion', 'smith haut lafitte', 'pape clement', 'domaine de chevalier', 'haut bailly'], say: 'peh-SAK lay-o-NYAHN', lang: 'fr-FR',
      alt: { W: { g: ['sauvignon', 'semillon'], p: P(3.5, 1, 3.5, 1, 3.5, 3) } } },
    { id: 'medoc', n: 'Haut-Médoc', c: 'FR', ty: 'R', g: ['cabernet', 'merlot'], p: P(3.5, 1, 3.5, 4, 3, 3), alias: ['haut medoc', 'medoc', 'listrac', 'moulis', 'cru bourgeois'], say: 'oh may-DOK', lang: 'fr-FR' },
    { id: 'pauillac', n: 'Pauillac', c: 'FR', ty: 'R', g: ['cabernet'], p: P(5, 1, 3.5, 5, 4, 3), alias: ['pauillac', 'lafite', 'lafite rothschild', 'chateau latour', 'mouton rothschild', 'lynch bages', 'pichon', 'pichon baron', 'pichon longueville', 'pontet canet', 'grand puy lacoste', 'duhart milon'], say: 'po-ee-YAK', lang: 'fr-FR' },
    { id: 'margaux', n: 'Margaux', c: 'FR', ty: 'R', g: ['cabernet', 'merlot'], p: P(3.5, 1, 3.5, 3.5, 4, 3.5), alias: ['margaux', 'palmer', 'rauzan segla', 'brane cantenac', 'giscours', 'chateau du tertre'], say: 'mar-GO', lang: 'fr-FR' },
    { id: 'stjulien', n: 'Saint-Julien', c: 'FR', ty: 'R', g: ['cabernet'], p: P(4.5, 1, 3.5, 4.5, 4, 3), alias: ['saint julien', 'leoville', 'leoville las cases', 'leoville barton', 'leoville poyferre', 'ducru beaucaillou', 'gruaud larose', 'talbot', 'beychevelle', 'langoa barton', 'lagrange'], say: 'san zhoo-LYAN', lang: 'fr-FR' },
    { id: 'stestephe', n: 'Saint-Estèphe', c: 'FR', ty: 'R', g: ['cabernet', 'merlot'], p: P(4.5, 1, 3.5, 5, 3.5, 2.5), alias: ['saint estephe', 'cos d estournel', 'montrose', 'calon segur', 'phelan segur'], say: 'sant es-TEF', lang: 'fr-FR' },
    { id: 'stemilion', n: 'Saint-Émilion', c: 'FR', ty: 'R', g: ['merlot', 'cabfranc'], p: P(4, 1, 3, 3.5, 3.5, 4), alias: ['saint emilion', 'saint emilion grand cru', 'cheval blanc', 'ausone', 'figeac', 'angelus', 'pavie', 'montagne saint emilion', 'lussac saint emilion'], say: 'sant ay-mee-LYON', lang: 'fr-FR' },
    { id: 'pomerol', n: 'Pomerol', c: 'FR', ty: 'R', g: ['merlot'], p: P(4, 1, 3, 3, 4, 4.5), alias: ['pomerol', 'petrus', 'le pin', 'vieux chateau certan', 'lafleur', 'l evangile', 'lalande de pomerol'], say: 'pom-uh-ROL', lang: 'fr-FR' },
    { id: 'sauternes', n: 'Sauternes', c: 'FR', ty: 'D', g: ['semillon', 'sauvignon'], p: P(5, 5, 3.5, 1, 3, 5), alias: ['sauternes', 'barsac', 'yquem', 'd yquem', 'loupiac', 'cadillac'], say: 'so-TAIRN', lang: 'fr-FR' },
    { id: 'monbazillac', n: 'Monbazillac', c: 'FR', ty: 'D', g: ['semillon'], p: P(4, 4.5, 3, 1, 2, 4.5), alias: ['monbazillac', 'saussignac'], say: 'mon-ba-zee-YAK', lang: 'fr-FR' },
    { id: 'jurancon', n: 'Jurançon', c: 'FR', ty: 'D', g: [], p: P(3.5, 4, 4.5, 1, 1.5, 4.5), alias: ['jurancon', 'pacherenc du vic bilh'], say: 'zhoo-rahn-SON', lang: 'fr-FR' },
    { id: 'juranconsec', n: 'Jurançon sec', c: 'FR', ty: 'W', g: [], p: P(3, 1, 4.5, 1, 1.5, 3.5), alias: ['jurancon sec'], say: 'zhoo-rahn-SON SEK', lang: 'fr-FR' },
    { id: 'layon', n: 'Coteaux du Layon', c: 'FR', ty: 'D', g: ['chenin'], p: P(3.5, 4, 4.5, 1, 1, 4.5), alias: ['coteaux du layon', 'bonnezeaux', 'quarts de chaume'], say: 'ko-TOH doo lay-ON', lang: 'fr-FR' },
    { id: 'bdv', n: 'Muscat de Beaumes-de-Venise', c: 'FR', ty: 'D', g: ['muscat'], p: P(3.5, 4.5, 2.5, 1, 1, 5), alias: ['muscat de beaumes de venise', 'beaumes de venise', 'muscat de rivesaltes', 'muscat de frontignan'], say: 'moos-KA duh bohm duh vuh-NEEZ', lang: 'fr-FR' },
    { id: 'banyuls', n: 'Banyuls / Maury', c: 'FR', ty: 'D', g: ['grenache'], p: P(4.5, 4.5, 3, 3, 2, 5), alias: ['banyuls', 'banyuls grand cru', 'maury', 'rivesaltes'], say: 'ba-NYOOLS', lang: 'fr-FR' },
    { id: 'cdr', n: 'Côtes du Rhône', c: 'FR', ty: 'R', g: ['grenache', 'syrah'], p: P(3, 1, 3, 2.5, 1, 4), alias: ['cotes du rhone', 'cotes du rhone villages', 'rasteau', 'cairanne', 'ventoux', 'luberon'], say: 'koht doo ROHN', lang: 'fr-FR',
      alt: { W: { g: [], p: P(3, 1, 3, 1, 1, 3.5) }, P: { g: ['grenache'], p: P(2, 1, 3.5, 1, 1, 3.5) } } },
    { id: 'cdp', n: 'Châteauneuf-du-Pape', c: 'FR', ty: 'R', g: ['grenache'], p: P(5, 1, 2.5, 3.5, 2, 5), alias: ['chateauneuf du pape', 'chateauneuf'], say: 'sha-toh-NUF doo PAP', lang: 'fr-FR',
      alt: { W: { g: [], p: P(4, 1, 2.5, 1, 2, 3.5) } } },
    { id: 'gigondas', n: 'Gigondas', c: 'FR', ty: 'R', g: ['grenache'], p: P(4.5, 1, 3, 4, 2, 4.5), alias: ['gigondas', 'vacqueyras', 'lirac'], say: 'zhee-gon-DAHS', lang: 'fr-FR' },
    { id: 'crozes', n: 'Crozes-Hermitage', c: 'FR', ty: 'R', g: ['syrah'], p: P(3, 1, 4, 3, 2, 3.5), alias: ['crozes hermitage', 'saint joseph'], say: 'krohz air-mee-TAHJ', lang: 'fr-FR',
      alt: { W: { g: [], p: P(3.5, 1, 3, 1, 1.5, 3) } } },
    { id: 'hermitage', n: 'Hermitage', c: 'FR', ty: 'R', g: ['syrah'], p: P(5, 1, 3.5, 5, 3, 3.5), alias: ['hermitage', 'cornas'], say: 'air-mee-TAHJ', lang: 'fr-FR',
      alt: { W: { g: [], p: P(4.5, 1, 2.5, 1, 2.5, 3.5) } } },
    { id: 'cterotie', n: 'Côte-Rôtie', c: 'FR', ty: 'R', g: ['syrah'], p: P(3.5, 1, 3.5, 3.5, 3, 3.5), alias: ['cote rotie'], say: 'koht roh-TEE', lang: 'fr-FR' },
    { id: 'condrieu', n: 'Condrieu', c: 'FR', ty: 'W', g: ['viognier'], p: P(4, 1, 2.5, 1, 2, 5), alias: ['condrieu'], say: 'kon-dree-UH', lang: 'fr-FR' },
    { id: 'provence', n: 'Côtes de Provence', c: 'FR', ty: 'P', g: ['grenache'], p: P(1.5, 1, 4, 1, 1, 2.5), alias: ['cotes de provence', 'provence', 'whispering angel', 'minuty', 'miraval'], say: 'koht duh pro-VAHNSS', lang: 'fr-FR',
      alt: { R: { g: ['grenache', 'syrah'], p: P(3.5, 1, 3, 3, 2, 3.5) }, W: { g: ['vermentino'], p: P(2.5, 1, 3, 1, 1, 3) } } },
    { id: 'coteauxaix', n: 'Coteaux d’Aix-en-Provence', c: 'FR', ty: 'P', g: ['grenache'], p: P(1.5, 1, 3.5, 1, 1, 2.5), alias: ['coteaux d aix', 'coteaux d aix en provence', 'aix en provence'], say: 'koh-TOH dex ahn pro-VAHNSS', lang: 'fr-FR',
      alt: { R: { g: ['grenache', 'syrah', 'cabernet'], p: P(3.5, 1, 3, 3.5, 2.5, 3.5) } } },
    { id: 'baux', n: 'Les Baux-de-Provence', c: 'FR', ty: 'R', g: ['grenache', 'syrah', 'cabernet'], p: P(3.5, 1, 3, 3.5, 2.5, 3.5), alias: ['baux de provence', 'les baux de provence', 'les baux', 'domaine de trevallon', 'trevallon'], say: 'lay BOH duh pro-VAHNSS', lang: 'fr-FR',
      alt: { P: { g: ['grenache'], p: P(2, 1, 3.5, 1, 1, 3) } } },
    { id: 'tavel', n: 'Tavel', c: 'FR', ty: 'P', g: ['grenache'], p: P(3, 1, 3, 1.5, 1, 4), alias: ['tavel'], say: 'ta-VEL', lang: 'fr-FR' },
    { id: 'bandol', n: 'Bandol', c: 'FR', ty: 'R', g: ['mourvedre'], p: P(4.5, 1, 3.5, 4.5, 3, 3), alias: ['bandol'], say: 'bahn-DOL', lang: 'fr-FR',
      alt: { P: { g: ['mourvedre'], p: P(2.5, 1, 3.5, 1, 1, 3) } } },
    { id: 'cahors', n: 'Cahors', c: 'FR', ty: 'R', g: ['malbec'], p: P(4, 1, 3.5, 4.5, 3, 3.5), alias: ['cahors'], say: 'ka-OR', lang: 'fr-FR' },
    { id: 'madiran', n: 'Madiran', c: 'FR', ty: 'R', g: [], p: P(4.5, 1, 3.5, 5, 3, 3), alias: ['madiran', 'irouleguy', 'saint mont'], say: 'ma-dee-RAHN', lang: 'fr-FR' },
    { id: 'languedoc', n: 'Languedoc', c: 'FR', ty: 'R', g: ['grenache', 'syrah'], p: P(3.5, 1, 3, 3, 2, 4), alias: ['languedoc', 'pic saint loup', 'minervois', 'corbieres', 'saint chinian', 'faugeres', 'terrasses du larzac', 'cotes du roussillon'], say: 'lahng-DOK', lang: 'fr-FR',
      alt: { W: { g: ['vermentino'], p: P(2.5, 1, 3.5, 1, 1, 3) }, P: { g: ['grenache'], p: P(2, 1, 3.5, 1, 1, 3.5) } } },

    // ================= ITALY
    { id: 'prosecco', n: 'Prosecco', c: 'IT', ty: 'S', g: [], p: P(1.5, 2, 3.5, 1, 1, 3.5), alias: ['prosecco', 'prosecco superiore', 'valdobbiadene', 'conegliano'], say: 'pro-SEK-ko', lang: 'it-IT' },
    { id: 'franciacorta', n: 'Franciacorta', c: 'IT', ty: 'S', g: ['chardonnay'], p: P(3, 1.5, 4.5, 1, 3, 2.5), alias: ['franciacorta', 'trento doc', 'trentodoc'], say: 'fran-cha-KOR-ta', lang: 'it-IT' },
    { id: 'lambrusco', n: 'Lambrusco', c: 'IT', ty: 'S', g: [], p: P(2, 2, 4, 2, 1, 4), alias: ['lambrusco'], say: 'lam-BROOS-ko', lang: 'it-IT' },
    { id: 'moscatodasti', n: "Moscato d'Asti", c: 'IT', ty: 'D', g: ['muscat'], p: P(1, 4, 3.5, 1, 1, 5), alias: ['moscato d asti', 'asti', 'asti spumante'], say: 'mos-KAH-to DAHS-tee', lang: 'it-IT' },
    { id: 'barolo', n: 'Barolo', c: 'IT', ty: 'R', g: ['nebbiolo'], p: P(4, 1, 4.5, 5, 3, 2.5), alias: ['barolo'], say: 'ba-RO-lo', lang: 'it-IT' },
    { id: 'barbaresco', n: 'Barbaresco', c: 'IT', ty: 'R', g: ['nebbiolo'], p: P(3.5, 1, 4.5, 4.5, 2.5, 3), alias: ['barbaresco', 'gaja'], say: 'bar-ba-RES-ko', lang: 'it-IT' },
    { id: 'langhe', n: 'Langhe Nebbiolo', c: 'IT', ty: 'R', g: ['nebbiolo'], p: P(3, 1, 4.5, 3.5, 2, 3), alias: ['langhe', 'langhe nebbiolo', 'roero', 'gattinara'], say: 'LAHN-gay', lang: 'it-IT' },
    { id: 'arneis', n: 'Roero Arneis', c: 'IT', ty: 'W', g: [], p: P(2.5, 1, 3, 1, 1, 3), alias: ['arneis', 'roero arneis'], say: 'ar-NAYZ', lang: 'it-IT' },
    { id: 'barberadasti', n: "Barbera d'Asti", c: 'IT', ty: 'R', g: ['barbera'], p: P(3, 1, 5, 2, 2, 4), alias: ['barbera d asti', 'barbera d alba'], say: 'bar-BAIR-a DAHS-tee', lang: 'it-IT' },
    { id: 'chianti', n: 'Chianti', c: 'IT', ty: 'R', g: ['sangiovese'], p: P(3, 1, 4.5, 3, 2, 2.5), alias: ['chianti', 'chianti rufina', 'rosso di montalcino', 'morellino di scansano'], say: 'kee-AHN-tee', lang: 'it-IT' },
    { id: 'chianticl', n: 'Chianti Classico', c: 'IT', ty: 'R', g: ['sangiovese'], p: P(3.5, 1, 4.5, 3.5, 2.5, 2.5), alias: ['chianti classico', 'chianti classico riserva', 'gran selezione'], say: 'kee-AHN-tee KLAS-see-ko', lang: 'it-IT' },
    { id: 'brunello', n: 'Brunello di Montalcino', c: 'IT', ty: 'R', g: ['sangiovese'], p: P(4, 1, 4, 4.5, 3.5, 3), alias: ['brunello', 'brunello di montalcino'], say: 'broo-NEL-lo dee mon-tal-CHEE-no', lang: 'it-IT' },
    { id: 'nobile', n: 'Vino Nobile di Montepulciano', c: 'IT', ty: 'R', g: ['sangiovese'], p: P(3.5, 1, 4, 3.5, 3, 3), alias: ['vino nobile di montepulciano', 'vino nobile', 'nobile di montepulciano'], say: 'VEE-no NO-bee-lay', lang: 'it-IT' },
    { id: 'bolgheri', n: 'Bolgheri / Super Tuscan', c: 'IT', ty: 'R', g: ['cabernet', 'merlot'], p: P(4.5, 1, 3, 4, 4, 4), alias: ['bolgheri', 'bolgheri superiore', 'toscana', 'toscana igt', 'super tuscan', 'sassicaia', 'ornellaia', 'tignanello', 'guado al tasso'], say: 'BOL-geh-ree', lang: 'it-IT' },
    { id: 'amarone', n: 'Amarone della Valpolicella', c: 'IT', ty: 'R', g: [], p: P(5, 2, 3, 3.5, 3, 5), alias: ['amarone', 'amarone della valpolicella'], say: 'a-ma-RO-nay', lang: 'it-IT' },
    { id: 'ripasso', n: 'Valpolicella Ripasso', c: 'IT', ty: 'R', g: [], p: P(3.5, 1.5, 3.5, 3, 2, 4), alias: ['ripasso', 'valpolicella ripasso'], say: 'ree-PAHS-so', lang: 'it-IT' },
    { id: 'valpolicella', n: 'Valpolicella', c: 'IT', ty: 'R', g: [], p: P(2, 1, 4, 2, 1, 3), alias: ['valpolicella', 'bardolino'], say: 'val-po-lee-CHEL-la', lang: 'it-IT' },
    { id: 'montepulciano', n: "Montepulciano d'Abruzzo", c: 'IT', ty: 'R', g: [], p: P(3.5, 1, 3, 3, 1.5, 4), alias: ['montepulciano d abruzzo'], say: 'mon-tay-pool-CHAH-no da-BROOT-so', lang: 'it-IT' },
    { id: 'primitivo', n: 'Primitivo di Manduria', c: 'IT', ty: 'R', g: ['zinfandel'], p: P(5, 1.5, 2.5, 3, 2.5, 5), alias: ['primitivo di manduria', 'salice salentino', 'puglia'], say: 'pree-mee-TEE-vo', lang: 'it-IT' },
    { id: 'sicilia', n: 'Sicilia', c: 'IT', ty: 'R', g: ['neroavola'], region: true, mod: {}, p: P(4, 1, 3, 3, 2, 4.5), alias: ['sicilia', 'sicily'], say: 'see-CHEE-lya', lang: 'it-IT' },
    { id: 'etna', n: 'Etna', c: 'IT', ty: 'R', g: [], p: P(2.5, 1, 4.5, 3, 1.5, 2.5), alias: ['etna', 'etna rosso'], say: 'ET-na', lang: 'it-IT',
      alt: { W: { g: [], p: P(2, 1, 4.5, 1, 1, 2) } } },
    { id: 'soave', n: 'Soave', c: 'IT', ty: 'W', g: [], p: P(2, 1, 4, 1, 1, 2.5), alias: ['soave', 'soave classico'], say: 'so-AH-vay', lang: 'it-IT' },
    { id: 'gavi', n: 'Gavi', c: 'IT', ty: 'W', g: [], p: P(2, 1, 4.5, 1, 1, 2), alias: ['gavi', 'gavi di gavi', 'cortese di gavi'], say: 'GAH-vee', lang: 'it-IT' },
    { id: 'verdicchio', n: 'Verdicchio', c: 'IT', ty: 'W', g: [], p: P(2.5, 1, 4.5, 1, 1, 2.5), alias: ['verdicchio', 'verdicchio dei castelli di jesi'], say: 'vair-DEEK-yo', lang: 'it-IT' },
    { id: 'altoadige', n: 'Alto Adige / Friuli', c: 'IT', ty: 'W', g: ['pinotgrigio'], region: true, mod: { a: 0.5 }, p: P(2, 1, 3.5, 1, 1, 2), alias: ['alto adige', 'sudtirol', 'friuli', 'collio', 'delle venezie', 'trentino'], say: 'AL-to AH-dee-jay', lang: 'it-IT' },

    // ================= SPAIN
    { id: 'cava', n: 'Cava', c: 'ES', ty: 'S', g: [], p: P(2, 1.5, 4, 1, 2, 2), alias: ['cava', 'corpinnat'], say: 'KAH-va', lang: 'es-ES' },
    { id: 'rioja', n: 'Rioja', c: 'ES', ty: 'R', g: ['tempranillo'], p: P(3.5, 1, 3.5, 3, 3.5, 3), alias: ['rioja', 'rioja crianza', 'rioja reserva', 'rioja gran reserva', 'rioja alta', 'rioja alavesa'], say: 'ree-OH-ha', lang: 'es-ES',
      alt: { W: { g: [], p: P(3, 1, 3.5, 1, 3, 3) }, P: { g: ['grenache'], p: P(2, 1, 3.5, 1, 1, 3.5) } } },
    { id: 'ribera', n: 'Ribera del Duero', c: 'ES', ty: 'R', g: ['tempranillo'], p: P(4.5, 1, 3, 4, 4, 4), alias: ['ribera del duero', 'ribera', 'vega sicilia', 'pesquera'], say: 'ree-BAIR-a del DWAIR-o', lang: 'es-ES' },
    { id: 'priorat', n: 'Priorat', c: 'ES', ty: 'R', g: ['grenache'], p: P(5, 1, 3, 4, 3.5, 4.5), alias: ['priorat', 'priorato', 'montsant'], say: 'pree-o-RAHT', lang: 'es-ES' },
    { id: 'toro', n: 'Toro', c: 'ES', ty: 'R', g: ['tempranillo'], p: P(5, 1, 2.5, 5, 3.5, 4.5), alias: ['toro'], say: 'TOR-o', lang: 'es-ES' },
    { id: 'bierzo', n: 'Bierzo', c: 'ES', ty: 'R', g: ['mencia'], p: P(2.5, 1, 4, 2.5, 1.5, 3), alias: ['bierzo', 'ribeira sacra'], say: 'BYAIR-tho', lang: 'es-ES' },
    { id: 'navarra', n: 'Navarra', c: 'ES', ty: 'R', g: ['grenache', 'tempranillo'], p: P(3.5, 1, 3, 3, 2.5, 4), alias: ['navarra'], say: 'na-VAR-ra', lang: 'es-ES',
      alt: { P: { g: ['grenache'], p: P(2.5, 1, 3.5, 1, 1, 4) } } },
    { id: 'riasbaixas', n: 'Rías Baixas', c: 'ES', ty: 'W', g: ['albarino'], p: P(2, 1, 5, 1, 1, 2.5), alias: ['rias baixas'], say: 'REE-as BY-shas', lang: 'es-ES' },
    { id: 'rueda', n: 'Rueda', c: 'ES', ty: 'W', g: ['verdejo'], p: P(2, 1, 4, 1, 1, 2.5), alias: ['rueda'], say: 'RWAY-da', lang: 'es-ES' },
    { id: 'txakoli', n: 'Txakoli', c: 'ES', ty: 'W', g: [], p: P(1, 1, 5, 1, 1, 2), alias: ['txakoli', 'txakolina', 'getariako txakolina'], say: 'cha-ko-LEE', lang: 'es-ES' },
    { id: 'px', n: 'Pedro Ximénez (sherry)', c: 'ES', ty: 'D', g: [], p: P(5, 5, 2, 1, 2, 5), alias: ['pedro ximenez', 'px', 'cream sherry'], say: 'PAY-dro hee-MAY-neth', lang: 'es-ES' },

    // ================= PORTUGAL
    { id: 'vinhoverde', n: 'Vinho Verde', c: 'PT', ty: 'W', g: ['albarino'], p: P(1, 2, 5, 1, 1, 2.5), alias: ['vinho verde'], say: 'VEEN-yo VAIR-day', lang: 'pt-PT' },
    { id: 'douro', n: 'Douro', c: 'PT', ty: 'R', g: ['touriga'], p: P(4, 1, 3, 4, 3, 4), alias: ['douro'], say: 'DOH-roo', lang: 'pt-PT',
      alt: { W: { g: [], p: P(2.5, 1, 3.5, 1, 1.5, 3) } } },
    { id: 'dao', n: 'Dão', c: 'PT', ty: 'R', g: ['touriga'], p: P(3, 1, 4, 3, 2, 3), alias: ['dao', 'bairrada'], say: 'DOWN (nasal)', lang: 'pt-PT' },
    { id: 'alentejo', n: 'Alentejo', c: 'PT', ty: 'R', g: [], p: P(4, 1, 2.5, 3, 2.5, 4.5), alias: ['alentejo', 'alentejano'], say: 'a-len-TAY-zho', lang: 'pt-PT' },
    { id: 'port', n: 'Port', c: 'PT', ty: 'D', g: ['touriga'], p: P(5, 5, 3, 4, 2, 5), alias: ['port', 'porto', 'ruby port', 'lbv', 'late bottled vintage', 'vintage port'], say: 'PORT', lang: 'pt-PT' },
    { id: 'tawny', n: 'Tawny Port', c: 'PT', ty: 'D', g: ['touriga'], p: P(4, 4.5, 3, 1.5, 3.5, 3.5), alias: ['tawny', 'tawny port', 'colheita'], say: 'TAW-nee', lang: 'pt-PT' },
    { id: 'madeira', n: 'Madeira', c: 'PT', ty: 'D', g: [], p: P(4, 4, 5, 1, 2, 4), alias: ['madeira', 'malmsey', 'bual', 'boal'], say: 'ma-DEER-a', lang: 'pt-PT' },

    // ================= GERMANY
    { id: 'mosel', n: 'Mosel', c: 'DE', ty: 'W', g: ['riesling'], region: true, mod: { b: -0.5, s: 1, a: 0.5 }, p: P(1.5, 3, 5, 1, 1, 3), alias: ['mosel', 'mosel saar ruwer', 'saar', 'ruwer'], say: 'MO-zel', lang: 'de-DE' },
    { id: 'rheingau', n: 'Rheingau', c: 'DE', ty: 'W', g: ['riesling'], region: true, mod: {}, p: P(2, 2, 5, 1, 1, 3), alias: ['rheingau', 'nahe', 'rheinhessen'], say: 'RINE-gow', lang: 'de-DE' },
    { id: 'pfalz', n: 'Pfalz', c: 'DE', ty: 'W', g: ['riesling'], region: true, mod: { b: 0.5, s: -0.5 }, p: P(2.5, 1.5, 4.5, 1, 1, 3), alias: ['pfalz', 'baden', 'franken'], say: 'FALTS', lang: 'de-DE' },
    { id: 'sekt', n: 'Sekt', c: 'DE', ty: 'S', g: ['riesling'], p: P(2, 2, 4, 1, 1.5, 3), alias: ['sekt', 'winzersekt'], say: 'ZEKT', lang: 'de-DE' },

    // ================= AUSTRIA
    { id: 'wachau', n: 'Wachau', c: 'AT', ty: 'W', g: ['gruner'], region: true, mod: { b: 0.5 }, p: P(3, 1, 4, 1, 1, 2.5), alias: ['wachau', 'smaragd', 'federspiel'], say: 'VA-kow', lang: 'de-AT' },
    { id: 'kamptal', n: 'Kamptal / Kremstal', c: 'AT', ty: 'W', g: ['gruner'], region: true, mod: {}, p: P(2.5, 1, 4, 1, 1, 2), alias: ['kamptal', 'kremstal', 'wagram', 'weinviertel', 'niederosterreich'], say: 'KAMP-tahl', lang: 'de-AT' },
    { id: 'steiermark', n: 'Steiermark', c: 'AT', ty: 'W', g: ['sauvignon'], region: true, mod: { a: 0.3 }, p: P(2.5, 1, 4.5, 1, 1, 2.5), alias: ['steiermark', 'sudsteiermark', 'styria'], say: 'SHTY-er-mark', lang: 'de-AT' },
    { id: 'burgenland', n: 'Burgenland', c: 'AT', ty: 'R', g: ['blaufrankisch'], region: true, mod: {}, p: P(3, 1, 4, 3, 2, 3), alias: ['burgenland', 'mittelburgenland', 'carnuntum', 'leithaberg'], say: 'BOOR-gen-lahnt', lang: 'de-AT' },

    // ================= USA
    { id: 'napa', n: 'Napa Valley', c: 'US', ty: 'R', g: ['cabernet'], region: true, mod: { b: 0.8, f: 1, o: 0.8, a: -0.7 }, p: P(5, 1, 2.5, 4.5, 4.5, 4.5), alias: ['napa', 'napa valley', 'oakville', 'rutherford', 'stags leap', 'howell mountain', 'st helena', 'opus one', 'caymus', 'silver oak'], say: 'NAP-a', lang: 'en-US' },
    { id: 'sonoma', n: 'Sonoma', c: 'US', ty: 'R', g: ['pinotnoir'], region: true, mod: { b: 0.5, f: 0.8, o: 0.5, a: -0.3 }, p: P(2.5, 1, 3.5, 2, 2.5, 4), alias: ['sonoma', 'sonoma coast', 'sonoma county', 'russian river', 'russian river valley', 'alexander valley', 'dry creek valley', 'carneros'], say: 'so-NO-ma', lang: 'en-US' },
    { id: 'paso', n: 'Paso Robles', c: 'US', ty: 'R', g: ['cabernet'], region: true, mod: { b: 1, f: 1, a: -0.8, o: 0.5 }, p: P(5, 1, 2.5, 4, 4, 4.5), alias: ['paso robles'], say: 'PA-so RO-bulls', lang: 'en-US' },
    { id: 'centralcoast', n: 'Santa Barbara', c: 'US', ty: 'R', g: ['pinotnoir'], region: true, mod: { f: 0.5 }, p: P(2.5, 1, 4, 2, 2, 3.5), alias: ['santa barbara', 'santa rita hills', 'sta rita hills', 'santa maria valley', 'santa ynez', 'santa lucia highlands', 'central coast', 'monterey'], say: 'SAN-ta BAR-ba-ra', lang: 'en-US' },
    { id: 'lodi', n: 'Lodi', c: 'US', ty: 'R', g: ['zinfandel'], region: true, mod: { b: 0.3, f: 0.3, s: 0.5 }, p: P(4.5, 2, 2.5, 3, 3, 5), alias: ['lodi'], say: 'LO-dye', lang: 'en-US' },
    { id: 'california', n: 'California', c: 'US', ty: 'R', g: ['cabernet'], region: true, mod: { b: 0.8, f: 1, o: 0.8, a: -0.5 }, p: P(4.5, 1, 2.5, 4, 4, 4.5), alias: ['california', 'calif', 'mendocino'], say: 'ka-lee-FOR-nya', lang: 'en-US' },
    { id: 'willamette', n: 'Willamette Valley', c: 'US', ty: 'R', g: ['pinotnoir'], region: true, mod: {}, p: P(2, 1, 4, 2, 2, 3), alias: ['willamette', 'willamette valley', 'oregon', 'dundee hills', 'eola amity hills'], say: 'wil-AM-it', lang: 'en-US' },
    { id: 'washington', n: 'Washington State', c: 'US', ty: 'R', g: ['cabernet', 'merlot'], region: true, mod: { b: 0.3, f: 0.5 }, p: P(4.5, 1, 3, 4.5, 4, 4), alias: ['washington', 'washington state', 'columbia valley', 'walla walla', 'red mountain'], say: 'WASH-ing-ton', lang: 'en-US' },
    { id: 'fingerlakes', n: 'Finger Lakes', c: 'US', ty: 'W', g: ['riesling'], region: true, mod: { a: 0.3, s: 0.3 }, p: P(2, 2.5, 5, 1, 1, 3), alias: ['finger lakes'], say: 'FING-ger lakes', lang: 'en-US' },

    // ================= ARGENTINA
    { id: 'mendoza', n: 'Mendoza', c: 'AR', ty: 'R', g: ['malbec'], region: true, mod: { b: 0.5, f: 0.5, a: -0.3 }, p: P(4.5, 1, 2.5, 3.5, 3, 5), alias: ['mendoza', 'lujan de cuyo', 'maipu', 'catena', 'achaval ferrer'], say: 'men-DO-sa', lang: 'es-AR' },
    { id: 'uco', n: 'Uco Valley', c: 'AR', ty: 'R', g: ['malbec'], region: true, mod: { a: 0.5, b: 0.2 }, p: P(4, 1, 3.5, 3.5, 3, 4.5), alias: ['uco', 'uco valley', 'valle de uco', 'tupungato', 'gualtallary', 'altamira'], say: 'OO-ko', lang: 'es-AR' },
    { id: 'salta', n: 'Salta / Cafayate', c: 'AR', ty: 'W', g: ['torrontes'], region: true, mod: {}, p: P(2.5, 1.5, 3, 1, 1, 4.5), alias: ['salta', 'cafayate', 'calchaqui'], say: 'SAL-ta', lang: 'es-AR' },
    { id: 'patagonia', n: 'Patagonia', c: 'AR', ty: 'R', g: ['pinotnoir'], region: true, mod: { a: 0.3 }, p: P(2, 1, 4, 2, 2, 3), alias: ['patagonia', 'rio negro', 'neuquen'], say: 'pa-ta-GO-nya', lang: 'es-AR' },

    // ================= CHILE
    { id: 'maipo', n: 'Maipo Valley', c: 'CL', ty: 'R', g: ['cabernet'], region: true, mod: { b: 0.3, f: 0.5 }, p: P(4.5, 1, 3, 4.5, 4, 4), alias: ['maipo', 'maipo valley', 'valle del maipo', 'alto maipo', 'puente alto', 'almaviva', 'don melchor'], say: 'MY-po', lang: 'es-CL' },
    { id: 'colchagua', n: 'Colchagua Valley', c: 'CL', ty: 'R', g: ['carmenere'], region: true, mod: { b: 0.5, f: 0.5 }, p: P(4, 1, 3, 3, 3, 4), alias: ['colchagua', 'apalta', 'rapel', 'cachapoal', 'central valley', 'valle central'], say: 'kol-CHA-gwa', lang: 'es-CL' },
    { id: 'casablanca', n: 'Casablanca Valley', c: 'CL', ty: 'W', g: ['sauvignon'], region: true, mod: { a: 0.3, f: 0.5 }, p: P(2, 1, 4.5, 1, 1, 3), alias: ['casablanca', 'casablanca valley', 'leyda', 'san antonio', 'limari'], say: 'ka-sa-BLAN-ka', lang: 'es-CL' },
    { id: 'aconcagua', n: 'Aconcagua', c: 'CL', ty: 'R', g: ['syrah'], region: true, mod: { b: 0.5 }, p: P(4.5, 1, 3, 3.5, 3, 4), alias: ['aconcagua'], say: 'a-kon-KA-gwa', lang: 'es-CL' },

    // ================= AUSTRALIA
    { id: 'barossa', n: 'Barossa Valley', c: 'AU', ty: 'R', g: ['syrah'], region: true, mod: { b: 1, f: 1, o: 0.7, a: -0.8, s: 0.3 }, p: P(5, 1.5, 2.5, 4, 4, 5), alias: ['barossa', 'barossa valley', 'penfolds', 'south australia'], say: 'ba-ROSS-a', lang: 'en-AU' },
    { id: 'mclaren', n: 'McLaren Vale', c: 'AU', ty: 'R', g: ['syrah'], region: true, mod: { b: 0.8, f: 1, a: -0.5 }, p: P(4.5, 1, 2.5, 3.5, 3, 5), alias: ['mclaren vale', 'mc laren vale'], say: 'mak-LAR-en VALE', lang: 'en-AU' },
    { id: 'coonawarra', n: 'Coonawarra', c: 'AU', ty: 'R', g: ['cabernet'], region: true, mod: { a: 0.3 }, p: P(4, 1, 3.5, 4.5, 3.5, 3.5), alias: ['coonawarra'], say: 'koo-na-WOR-a', lang: 'en-AU' },
    { id: 'margaretriver', n: 'Margaret River', c: 'AU', ty: 'R', g: ['cabernet'], region: true, mod: { b: 0.3, f: 0.3 }, p: P(4.5, 1, 3, 4.5, 4, 4), alias: ['margaret river'], say: 'MAR-gret RIV-er', lang: 'en-AU' },
    { id: 'clare', n: 'Clare & Eden Valley', c: 'AU', ty: 'W', g: ['riesling'], region: true, mod: { s: -1, a: 0.3 }, p: P(2, 1, 5, 1, 1, 2.5), alias: ['clare valley', 'eden valley'], say: 'CLAIR', lang: 'en-AU' },
    { id: 'hunter', n: 'Hunter Valley', c: 'AU', ty: 'W', g: ['semillon'], region: true, mod: { b: -1, a: 1.5, o: -1, f: -1 }, p: P(2, 1, 4.5, 1, 1, 2), alias: ['hunter valley'], say: 'HUN-ter', lang: 'en-AU' },
    { id: 'yarra', n: 'Yarra Valley', c: 'AU', ty: 'R', g: ['pinotnoir'], region: true, mod: { a: 0.3, f: 0.3 }, p: P(2, 1, 4, 2, 2, 3.5), alias: ['yarra valley', 'yarra', 'mornington peninsula', 'mornington', 'adelaide hills', 'tasmania'], say: 'YAR-a', lang: 'en-AU' },

    // ================= NEW ZEALAND
    { id: 'marlborough', n: 'Marlborough', c: 'NZ', ty: 'W', g: ['sauvignon'], region: true, mod: { f: 1.2, a: 0.3 }, p: P(2, 1, 5, 1, 1, 4), alias: ['marlborough', 'cloudy bay', 'awatere'], say: 'MARL-bruh', lang: 'en-NZ' },
    { id: 'otago', n: 'Central Otago', c: 'NZ', ty: 'R', g: ['pinotnoir'], region: true, mod: { f: 0.8, b: 0.5 }, p: P(2.5, 1, 4, 2, 2, 4), alias: ['central otago', 'otago'], say: 'o-TAH-go', lang: 'en-NZ' },
    { id: 'hawkesbay', n: "Hawke's Bay", c: 'NZ', ty: 'R', g: ['syrah'], region: true, mod: { a: 0.3 }, p: P(3.5, 1, 3.5, 3, 2.5, 3.5), alias: ['hawkes bay', 'hawke s bay', 'gimblett gravels'], say: 'HAWKS BAY', lang: 'en-NZ' },
    { id: 'martinborough', n: 'Martinborough', c: 'NZ', ty: 'R', g: ['pinotnoir'], region: true, mod: { f: 0.3 }, p: P(2.5, 1, 4, 2.5, 2, 3.5), alias: ['martinborough', 'wairarapa', 'north canterbury', 'waipara'], say: 'MAR-tin-bruh', lang: 'en-NZ' },
  ];

  // Usual shop price of a bottle, in euros [from, to] (French retail, everyday to good producers; 2026 estimates).
  // Used by the wine-shop mode to keep suggestions inside the person's budget.
  const SHOP_PRICE = {
    champagne: [25, 60], cremant: [9, 18], chablis: [14, 35], meursault: [45, 120], puligny: [45, 120], pouillyfuisse: [20, 40], macon: [9, 18], bourgogne: [12, 25],
    aligote: [9, 16], gevrey: [40, 90], chambolle: [50, 110], vosne: [60, 150], nuits: [40, 80], volnay: [35, 70], pommard: [35, 75], mercurey: [18, 32],
    beaujolais: [7, 14], fleurie: [12, 22], morgon: [12, 25], sancerre: [16, 30], pouillyfume: [16, 30], touraine: [7, 13], vouvray: [12, 25], savennieres: [18, 40],
    anjou: [9, 18], anjourose: [6, 10], muscadet: [7, 14], chinon: [10, 22], alsace: [9, 25], bordeaux: [6, 12], bordeauxsup: [8, 16], entredeuxmers: [7, 12],
    graves: [12, 25], pessac: [30, 90], medoc: [12, 30], pauillac: [45, 150], margaux: [35, 120], stjulien: [40, 120], stestephe: [30, 90], stemilion: [18, 60],
    pomerol: [45, 150], sauternes: [20, 60], monbazillac: [10, 20], jurancon: [14, 30], juranconsec: [12, 22], layon: [12, 30], bdv: [12, 22], banyuls: [14, 30],
    cdr: [7, 14], cdp: [30, 70], gigondas: [18, 35], crozes: [14, 28], hermitage: [50, 150], cterotie: [45, 100], condrieu: [40, 70], provence: [10, 22],
    coteauxaix: [9, 18], baux: [15, 35], tavel: [12, 22], bandol: [20, 40], cahors: [9, 25], madiran: [10, 25], languedoc: [8, 20], prosecco: [8, 15],
    franciacorta: [20, 40], lambrusco: [7, 13], moscatodasti: [10, 18], barolo: [35, 90], barbaresco: [35, 80], langhe: [15, 30], arneis: [12, 20], barberadasti: [10, 22],
    chianti: [8, 15], chianticl: [14, 30], brunello: [40, 90], nobile: [18, 35], bolgheri: [25, 80], amarone: [35, 70], ripasso: [15, 25], valpolicella: [9, 15],
    montepulciano: [6, 12], primitivo: [10, 22], sicilia: [8, 15], etna: [18, 35], soave: [8, 16], gavi: [12, 22], verdicchio: [9, 16], altoadige: [12, 22],
    cava: [7, 15], rioja: [9, 30], ribera: [15, 40], priorat: [25, 60], toro: [12, 30], bierzo: [12, 25], navarra: [7, 14], riasbaixas: [12, 22],
    rueda: [7, 13], txakoli: [12, 20], px: [12, 25], vinhoverde: [6, 11], douro: [10, 25], dao: [9, 18], alentejo: [7, 15], port: [15, 40],
    tawny: [20, 45], madeira: [18, 40], mosel: [12, 30], rheingau: [12, 30], pfalz: [10, 25], sekt: [10, 20], wachau: [15, 35], kamptal: [12, 25],
    steiermark: [15, 30], burgenland: [12, 25], napa: [40, 120], sonoma: [25, 50], paso: [20, 40], centralcoast: [20, 45], lodi: [12, 22], california: [10, 25],
    willamette: [25, 50], washington: [15, 35], fingerlakes: [15, 25], mendoza: [9, 20], uco: [15, 35], salta: [9, 16], patagonia: [12, 25], maipo: [9, 25],
    colchagua: [8, 18], casablanca: [8, 15], aconcagua: [12, 25], barossa: [15, 40], mclaren: [12, 25], coonawarra: [15, 30], margaretriver: [18, 40], clare: [14, 25],
    hunter: [15, 28], yarra: [20, 40], marlborough: [12, 22], otago: [25, 45], hawkesbay: [15, 30], martinborough: [25, 45],
  };
  APPS.forEach(a => { a.pr = SHOP_PRICE[a.id] || null; });

  const COUNTRIES = {
    FR: { en: 'France', fr: 'France', es: 'Francia', flag: '🇫🇷' }, IT: { en: 'Italy', fr: 'Italie', es: 'Italia', flag: '🇮🇹' },
    ES: { en: 'Spain', fr: 'Espagne', es: 'España', flag: '🇪🇸' }, PT: { en: 'Portugal', fr: 'Portugal', es: 'Portugal', flag: '🇵🇹' },
    DE: { en: 'Germany', fr: 'Allemagne', es: 'Alemania', flag: '🇩🇪' }, AT: { en: 'Austria', fr: 'Autriche', es: 'Austria', flag: '🇦🇹' },
    US: { en: 'USA', fr: 'États-Unis', es: 'Estados Unidos', flag: '🇺🇸' }, AR: { en: 'Argentina', fr: 'Argentine', es: 'Argentina', flag: '🇦🇷' },
    CL: { en: 'Chile', fr: 'Chili', es: 'Chile', flag: '🇨🇱' }, AU: { en: 'Australia', fr: 'Australie', es: 'Australia', flag: '🇦🇺' },
    NZ: { en: 'New Zealand', fr: 'Nouvelle-Zélande', es: 'Nueva Zelanda', flag: '🇳🇿' },
  };

  // Words on a list line that tell the colour / style.
  const KEYWORDS = {
    W: ['blanc', 'blanco', 'bianco', 'branco', 'white', 'weiss', 'weisswein'],
    R: ['rouge', 'rosso', 'tinto', 'red', 'rot', 'rotwein'],
    P: ['rose', 'rosé', 'rosado', 'rosato', 'blush'],
    S: ['brut', 'extra brut', 'brut nature', 'extra dry', 'mousseux', 'petillant', 'spumante', 'frizzante', 'methode traditionnelle', 'methode champenoise', 'sparkling', 'blanc de blancs', 'blanc de noirs', 'cremant', 'metodo classico'],
    D: ['moelleux', 'liquoreux', 'doux', 'dolce', 'passito', 'vendanges tardives', 'selection de grains nobles', 'sgn', 'auslese', 'beerenauslese', 'trockenbeerenauslese', 'eiswein', 'ice wine', 'icewine', 'late harvest', 'botrytis', 'dessert', 'vin doux naturel', 'vdn', 'tokaji', 'puttonyos', 'recioto', 'vin santo', 'sauternes style'],
    dry: ['trocken', 'sec', 'secco', 'seco', 'dry'],
    offdry: ['feinherb', 'halbtrocken', 'demi sec', 'off dry', 'kabinett', 'abboccato', 'amabile'],
    spat: ['spatlese', 'spätlese'],
  };

  // Section titles on a wine list (lines with no price) set the colour of what follows.
  const SECTIONS = {
    S: ['champagne', 'champagnes', 'sparkling', 'bulles', 'vins effervescents', 'effervescents', 'bubbles', 'sparkling wines', 'mousseux', 'spumanti'],
    W: ['white', 'whites', 'white wines', 'blancs', 'vins blancs', 'bianchi', 'vini bianchi', 'blancos', 'vinos blancos'],
    R: ['red', 'reds', 'red wines', 'rouges', 'vins rouges', 'rossi', 'vini rossi', 'tintos', 'vinos tintos'],
    P: ['rose', 'roses', 'rosé', 'rosés', 'rosato', 'rosados', 'rose wines', 'vins roses'],
    D: ['sweet', 'dessert', 'dessert wines', 'sweet wines', 'vins doux', 'vins liquoreux', 'vins moelleux', 'fortified', 'port & sherry', 'digestif', 'after dinner'],
  };

  // Short list shown in the taste setup: one card per sub-region, near-duplicates merged.
  // A ♥ on a card counts for every appellation in m (the full APPS list is still used to read wine lists).
  const SETUP = {
    FR: [
      { id: 'g_champagne', n: 'Champagne', ty: 'S', m: ['champagne'] },
      { id: 'g_cremant', n: 'Crémant', ex: 'Bourgogne, Alsace, Loire', ty: 'S', m: ['cremant'] },
      { id: 'g_chablis', n: 'Chablis', ty: 'W', m: ['chablis'] },
      { id: 'g_cdbblanc', n: 'Côte de Beaune blanc', ex: 'Meursault, Puligny-Montrachet', ty: 'W', m: ['meursault', 'puligny'] },
      { id: 'g_maconnais', n: 'Mâconnais', ex: 'Pouilly-Fuissé, Mâcon-Villages', ty: 'W', m: ['pouillyfuisse', 'macon'] },
      { id: 'g_cdn', n: 'Côte de Nuits', ex: 'Gevrey-Chambertin, Vosne-Romanée', ty: 'R', m: ['gevrey', 'chambolle', 'vosne', 'nuits', 'bourgogne'] },
      { id: 'g_cdbrouge', n: 'Côte de Beaune rouge', ex: 'Pommard, Volnay', ty: 'R', m: ['pommard', 'volnay', 'mercurey'] },
      { id: 'g_beaujolais', n: 'Beaujolais', ex: 'Morgon, Fleurie', ty: 'R', m: ['beaujolais', 'fleurie', 'morgon'] },
      { id: 'g_loiresauv', n: 'Sancerre', ex: 'Pouilly-Fumé, Touraine', ty: 'W', m: ['sancerre', 'pouillyfume', 'touraine'] },
      { id: 'g_loirechenin', n: 'Vouvray', ex: 'Savennières', ty: 'W', m: ['vouvray', 'savennieres'] },
      { id: 'g_muscadet', n: 'Muscadet', ty: 'W', m: ['muscadet'] },
      { id: 'g_chinon', n: 'Chinon', ty: 'R', m: ['chinon'] },
      { id: 'g_alsace', n: 'Alsace', ty: 'W', m: ['alsace'] },
      { id: 'g_bordeauxsup', n: 'Bordeaux Supérieur', ty: 'R', m: ['bordeauxsup', 'bordeaux'] },
      { id: 'g_medoc', n: 'Médoc', ex: 'Pauillac, Margaux, Saint-Julien', ty: 'R', m: ['medoc', 'pauillac', 'margaux', 'stjulien', 'stestephe'] },
      { id: 'g_graves', n: 'Pessac-Léognan', ex: 'Graves, Entre-Deux-Mers', ty: 'W', m: ['pessac', 'graves', 'entredeuxmers'] },
      { id: 'g_libournais', n: 'Saint-Émilion', ex: 'Pomerol', ty: 'R', m: ['stemilion', 'pomerol'] },
      { id: 'g_sweet', n: 'Sauternes', ex: 'Monbazillac, Coteaux du Layon', ty: 'D', m: ['sauternes', 'monbazillac', 'layon', 'bdv'] },
      { id: 'g_rhonenord', n: 'Rhône Nord', ex: 'Côte-Rôtie, Hermitage, Crozes-Hermitage', ty: 'R', m: ['cterotie', 'hermitage', 'crozes', 'condrieu'] },
      { id: 'g_rhonesud', n: 'Rhône Sud', ex: 'Châteauneuf-du-Pape, Gigondas, Tavel', ty: 'R', m: ['cdp', 'gigondas', 'cdr', 'tavel'] },
      { id: 'g_provence', n: 'Rosé de Provence', ex: 'Côtes de Provence, Coteaux d’Aix', ty: 'P', m: ['provence', 'coteauxaix'] },
      { id: 'g_provrouge', n: 'Provence rouge', ex: 'Bandol, Les Baux-de-Provence, Coteaux d’Aix', ty: 'R', m: ['bandol', 'baux', 'coteauxaix', 'provence'] },
      { id: 'g_cahors', n: 'Cahors', ty: 'R', m: ['cahors'] },
      { id: 'g_languedoc', n: 'Languedoc', ty: 'R', m: ['languedoc'] },
    ],
  };

  return { GRAPES, APPS, COUNTRIES, KEYWORDS, SECTIONS, SETUP };
})();
