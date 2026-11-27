/* Données de démonstration fictives : noms, structures et échanges inventés pour tester l'interface. */
window.NALISSE_DEMO = function (today, addDays) {
  const t = today();
  const D = n => addDays(t, n);
  const S = [
    {id:'s1',nom:'Commune de Valfictif',type:'Commune',dept:'01',habitants:3200,profil:'Rural',realise:'Réunions publiques sur le cœur de village en 2023, avec un registre en mairie.',besoins:'Lancer des comités de quartier en début de mandat.',tags:['Démocratie locale et instances','Centre-bourg et centre-ville'],email:'mairie@valfictif.exemple',tel:'04 00 00 10 01',adresse:'1 place de la Mairie, 01000 Valfictif',site:'',notes:'',
     veille:{date:D(-6),annonce:'Le projet de mandat affiché sur le site parle d’« associer les habitants à chaque grand projet » et cite des comités de quartier (exemple fictif, à vérifier).',angles:'Partir de leur engagement de mandat sur les comités de quartier.\nMontrer la référence de comités de quartier à 7 quartiers, format proche.\nProposer un temps de formation des élus référents en amont.'}},
    {id:'s2',nom:'Commune de Bourg-sur-Brume',type:'Commune',dept:'01',habitants:4100,profil:'Rural',realise:'',besoins:'Végétalisation de la cour d’école évoquée en conseil municipal.',tags:['Nature et biodiversité','École et jeunesse'],email:'',tel:'',adresse:'',site:'',notes:''},
    {id:'s3',nom:'Syndicat des eaux du Val Imaginaire',type:'Syndicat',dept:'71',habitants:'',profil:'',realise:'Une réunion d’information sur le prix de l’eau en 2022.',besoins:'Concertation sur la ressource en eau et la tarification.',tags:['Eau et rivières'],email:'contact@sevi.exemple',tel:'03 00 00 20 02',adresse:'',site:'',notes:''},
    {id:'s4',nom:'Atelier Paysage & Sens',type:'Entreprise',dept:'01',habitants:'',profil:'',realise:'',besoins:'',tags:[],email:'',tel:'',adresse:'',site:'',notes:'Partenaire paysagiste depuis 2022.'},
    {id:'s5',nom:'Communauté de communes des Trois Étangs',type:'Intercommunalité',dept:'01',habitants:38000,profil:'Périurbain',realise:'PLUi approuvé en 2021 avec une concertation réglementaire minimale.',besoins:'Révision du PLUi et plan de mobilité à lancer.',tags:['Urbanisme et planification','Mobilité'],email:'accueil@cc3e.exemple',tel:'04 00 00 30 03',adresse:'Zone des Étangs, 01000',site:'',notes:'',
     veille:{date:D(-12),annonce:'Délibération de lancement de la révision du PLUi prévue au premier semestre (exemple fictif, à vérifier).',angles:'La révision du PLUi impose une concertation : arriver avant le cahier des charges.\nRéférences PLUi de Vienne Condrieu et de Thonon, de taille comparable.\nProposer un volet mobilité couplé, comme à Annemasse.'}},
    {id:'s6',nom:'Ville de Mont-Exemple',type:'Commune',dept:'69',habitants:12500,profil:'Urbain',realise:'Concertation sur le parc des Tilleuls menée avec Nalisse en 2025.',besoins:'Suite du parc, puis place du marché.',tags:['Aménagement d\'espaces publics'],email:'',tel:'04 00 00 40 04',adresse:'',site:'',notes:''},
    {id:'s7',nom:'Syndicat de rivière de la Douce',type:'Syndicat',dept:'01',habitants:'',profil:'',realise:'',besoins:'Étude des espaces de bon fonctionnement à partager avec les élus.',tags:['Eau et rivières','Nature et biodiversité'],email:'',tel:'',adresse:'',site:'',notes:''},
    {id:'s8',nom:'Studio Plan-Séquence',type:'Entreprise',dept:'69',habitants:'',profil:'',realise:'',besoins:'',tags:[],email:'',tel:'',adresse:'',site:'',notes:''},
    {id:'s9',nom:'Commune de Saint-Imaginaire',type:'Commune',dept:'71',habitants:2800,profil:'Rural',realise:'',besoins:'',tags:['Centre-bourg et centre-ville'],email:'',tel:'',adresse:'',site:'',notes:''},
    {id:'s10',nom:'Les Jardins partagés du Bief',type:'Association',dept:'01',habitants:'',profil:'',realise:'',besoins:'Animer un verger partagé avec les habitants.',tags:['Nature et biodiversité'],email:'',tel:'',adresse:'',site:'',notes:''},
    {id:'s11',nom:'Agence d’urbanisme du Pays Fictif',type:'Agence d’urbanisme',dept:'38',habitants:'',profil:'',realise:'',besoins:'',tags:['Urbanisme et planification'],email:'',tel:'',adresse:'',site:'',notes:''},
    {id:'s12',nom:'Commune de Collonges-la-Douce',type:'Commune',dept:'01',habitants:3600,profil:'Rural',realise:'',besoins:'',tags:['Démocratie locale et instances','Nature et biodiversité'],email:'',tel:'',adresse:'',site:'',notes:''}
  ];
  const E = (o) => Object.assign({prenom:'',nom:'',fonction:'',structures:[],email:'',tel1:'',tel2:'',adresse:'',statut:'Prospect',chaleur:'Froid',priorite:'Normale',attribue:'',curieux:false,entree:'',connu:'',methode:'',passees:'',avenir:'',questions:'',suite:'',notes:'',tags:[],metier:'',etape:0,cree:D(-30),auteur:'julien'}, o);
  const C = [
    E({id:'c1',prenom:'Camille',nom:'Exemple',fonction:'Maire',structures:['s1'],email:'camille.exemple@valfictif.exemple',tel1:'06 00 00 00 01',statut:'Prospect',chaleur:'Tiède',priorite:'Haute',attribue:'julien',curieux:true,entree:'Directement la maire, rencontrée sur le stand',connu:'Salon des maires de l’Ain',methode:'Téléphone',passees:'Réunions publiques sur le cœur de village (2023).',avenir:'Comités de quartier en 2027.',questions:'Quel budget pour la participation ?\nQui porte le sujet chez les élus ?',suite:'Envoyer la référence comités de quartier.',tags:['élu','début de mandat'],etape:2,cree:D(-24)}),
    E({id:'c2',prenom:'Bruno',nom:'Modèle',fonction:'Directeur général des services',structures:['s2'],tel1:'06 00 00 00 02',statut:'Prospect',chaleur:'Froid',attribue:'julien',connu:'Appel à froid',tags:['technicien'],etape:1,cree:D(-20),auteur:'julien'}),
    E({id:'c3',prenom:'Inès',nom:'Fictive',fonction:'Présidente',structures:['s3'],statut:'Prospect',chaleur:'Froid',tags:['élu','eau'],cree:D(-9),auteur:'catherine'}),
    E({id:'c4',prenom:'Louis',nom:'Démo',fonction:'Paysagiste concepteur',metier:'Paysage',structures:['s4'],email:'louis@paysage-sens.exemple',tel1:'06 00 00 00 04',statut:'Partenaire',chaleur:'Chaud',attribue:'anne-sophie',curieux:true,connu:'Chantier commun à Bourg-sur-Brume',notes:'Très disponible pour des ateliers sur site.',tags:['paysage'],etape:5,cree:D(-60),auteur:'anne-sophie'}),
    E({id:'c5',prenom:'Nora',nom:'Test',fonction:'Adjointe à la participation',structures:['s1'],statut:'Prospect',chaleur:'Froid',priorite:'Basse',tags:['élu'],cree:D(-24)}),
    E({id:'c6',prenom:'Hélène',nom:'Parcours',fonction:'Vice-présidente mobilités',structures:['s5'],email:'h.parcours@cc3e.exemple',tel1:'06 00 00 00 06',tel2:'04 00 00 30 13',adresse:'Zone des Étangs, 01000',statut:'Prospect',chaleur:'Chaud',priorite:'Haute',attribue:'anne-sophie',curieux:true,entree:'Par le DGS, puis rendez-vous avec elle',connu:'Recommandée par l’agence d’urbanisme',methode:'Présentiel',passees:'Aucune concertation au-delà du réglementaire sur le PLUi de 2021.',avenir:'Révision du PLUi et plan de mobilité.',questions:'Calendrier du marché ?\nQuelle part pour le numérique ?',suite:'Relancer après le bureau communautaire.',notes:'Sensible aux démarches d’aller-vers.',tags:['élu','mobilité'],etape:4,cree:D(-40),auteur:'anne-sophie'}),
    E({id:'c7',prenom:'Karim',nom:'Essai',fonction:'Chargé de mission PLUi',structures:['s5'],email:'k.essai@cc3e.exemple',statut:'Prospect',chaleur:'Tiède',attribue:'lucie',connu:'Rencontré avec Hélène Parcours',avenir:'Rédaction du cahier des charges début 2027.',tags:['technicien'],etape:2,cree:D(-15),auteur:'lucie'}),
    E({id:'c8',prenom:'Sophie',nom:'Brouillon',fonction:'Directrice des services techniques',structures:['s6'],email:'s.brouillon@mont-exemple.exemple',tel1:'06 00 00 00 08',statut:'Client',chaleur:'Chaud',attribue:'malek',entree:'Appel d’offres pour le parc des Tilleuls',connu:'Marché public',methode:'Visio',passees:'Parc des Tilleuls avec Nalisse (2025).',avenir:'Place du marché.',tags:['technicien'],etape:5,cree:D(-90),auteur:'malek'}),
    E({id:'c9',prenom:'Marc',nom:'Ébauche',fonction:'Maire',structures:['s9'],statut:'Prospect',chaleur:'Froid',tags:['élu'],cree:D(-5),auteur:'malek'}),
    E({id:'c10',prenom:'Julie',nom:'Maquette',fonction:'Technicienne rivière',structures:['s7'],email:'j.maquette@douce.exemple',statut:'Prospect',chaleur:'Tiède',attribue:'catherine',curieux:true,connu:'Journée technique des syndicats de rivière',avenir:'Étude EBF à partager avec les élus.',tags:['technicien','eau'],etape:2,cree:D(-18),auteur:'catherine'}),
    E({id:'c11',prenom:'Paul',nom:'Croquis',fonction:'Réalisateur',metier:'Vidéo',structures:['s8'],email:'paul@plan-sequence.exemple',tel1:'06 00 00 00 11',statut:'Partenaire',chaleur:'Chaud',attribue:'lucie',notes:'Podcasts et vidéos de restitution.',tags:['vidéo'],etape:5,cree:D(-120),auteur:'lucie'}),
    E({id:'c12',prenom:'Léa',nom:'Esquisse',fonction:'Présidente',structures:['s10'],email:'lea@jardins-bief.exemple',statut:'Prospect',chaleur:'Chaud',attribue:'catherine',curieux:true,connu:'Fête des associations',suite:'Proposer un atelier test du verger.',tags:['association'],etape:3,cree:D(-14),auteur:'catherine'}),
    E({id:'c13',prenom:'Thomas',nom:'Prototype',fonction:'Urbaniste',metier:'Urbanisme',structures:['s11'],email:'t.prototype@aupf.exemple',statut:'Partenaire',chaleur:'Tiède',attribue:'anne-sophie',tags:['urbanisme'],etape:5,cree:D(-200),auteur:'anne-sophie'}),
    E({id:'c14',prenom:'Amandine',nom:'Pilote',fonction:'Maire',structures:['s12'],statut:'Prospect',chaleur:'Froid',tags:['élu'],cree:D(-3),auteur:'lucie'}),
    E({id:'c15',prenom:'Yves',nom:'Gabarit',fonction:'Conseiller municipal',structures:['s12'],statut:'Prospect',chaleur:'Tiède',attribue:'malek',connu:'Réunion publique à Valfictif',tags:['élu'],etape:1,cree:D(-11),auteur:'malek'}),
    E({id:'c16',prenom:'Claire',nom:'Témoin',fonction:'Chargée de communication',structures:['s5'],statut:'Prospect',chaleur:'Froid',cree:D(-2),auteur:'julien'}),
    E({id:'c17',prenom:'Olivier',nom:'Schéma',fonction:'Architecte',metier:'Architecture',email:'olivier@schema-archi.exemple',tel1:'06 00 00 00 17',statut:'Partenaire',chaleur:'Tiède',tags:['architecture'],etape:5,cree:D(-150),auteur:'julien'}),
    E({id:'c18',prenom:'Fatou',nom:'Modélisation',fonction:'Directrice générale adjointe',structures:['s6'],email:'f.modelisation@mont-exemple.exemple',statut:'Client',chaleur:'Chaud',attribue:'anne-sophie',methode:'Présentiel',tags:['technicien'],etape:5,cree:D(-100),auteur:'anne-sophie'}),
    E({id:'c19',prenom:'Denis',nom:'Canevas',fonction:'Directeur',structures:['s3'],tel1:'06 00 00 00 19',statut:'Prospect',chaleur:'Tiède',attribue:'julien',connu:'Colloque eau et territoires',sansRelance:'J’attends de le voir en vrai',tags:['technicien','eau'],etape:2,cree:D(-35),auteur:'julien'}),
    E({id:'c20',prenom:'Margaux',nom:'Trame',fonction:'Chargée de participation',structures:['s6'],email:'m.trame@mont-exemple.exemple',statut:'Client',chaleur:'Chaud',attribue:'malek',curieux:true,tags:['technicien'],etape:5,cree:D(-80),auteur:'malek'})
  ];

  const MORE={
    c2:{email:'b.modele@bourg-sur-brume.exemple',tel2:'04 00 00 11 02',adresse:'Mairie, 2 rue du Lavoir, 01000 Bourg-sur-Brume',entree:'Le DGS, qui instruit les dossiers avant le bureau municipal',methode:'Téléphone',passees:'Aucune concertation formalisée ; un sondage papier sur la cantine en 2024.',avenir:'Désimperméabilisation et végétalisation de la cour de l’école élémentaire.',questions:'Le projet est-il inscrit au budget 2027 ?\nQui sont les élus moteurs ?',suite:'Relancer à la mi-décembre, après le conseil municipal.',notes:'Prudent, préfère des exemples chiffrés.',chaleur:'Tiède',rythme:'Tranquille'},
    c3:{email:'presidence@sevi.exemple',tel1:'06 00 00 00 03',entree:'Présidente du syndicat, élue de Saint-Imaginaire',connu:'Article de presse sur le prix de l’eau',avenir:'Révision de la tarification en 2027.',questions:'Le comité syndical est-il prêt à associer les usagers ?',suite:'Premier appel à faire, en citant la convention citoyenne sur l’eau.',priorite:'Haute'},
    c4:{tel2:'04 00 00 40 44',adresse:'12 chemin des Saules, 01000',entree:'Gérant de l’atelier',methode:'Téléphone',passees:'Co-animation d’une balade à Bourg-sur-Brume (2023).',suite:'Le proposer pour l’atelier test du verger du Bief.',tags:['paysage','balade']},
    c5:{email:'n.test@valfictif.exemple',tel1:'06 00 00 00 05',entree:'Adjointe à la participation, à rencontrer avec la maire',connu:'Présente au rendez-vous en mairie',methode:'E-mail',avenir:'Charte de la participation dans le mandat.',questions:'Quel temps peut-elle consacrer aux comités ?',tags:['élu','participation']},
    c6:{},
    c7:{tel1:'06 00 00 00 07',entree:'Service urbanisme',methode:'Visio',passees:'Concertation réglementaire du PLUi 2021, jugée trop faible.',questions:'Quel calendrier pour le cahier des charges ?\nQui valide côté élus ?',suite:'Envoyer la référence cartographie participative de Thonon.',notes:'Très au fait des outils numériques.',tags:['technicien','urbanisme']},
    c8:{tel2:'04 00 00 40 48',entree:'Direction des services techniques',questions:'Quel budget pour la place du marché ?',suite:'Proposer une méthode pour la place du marché au printemps.',notes:'Cliente satisfaite, peut témoigner.',tags:['technicien','espaces publics']},
    c10:{tel1:'06 00 00 00 10',entree:'Service rivières, sous la direction du syndicat',methode:'Téléphone',passees:'Réunions d’information sur les crues, peu suivies.',questions:'Les élus sont-ils prêts à ouvrir l’étude au public ?',suite:'Envoyer la référence Haute vallée de l’Ain.',notes:'Cherche des formats conviviaux.'},
    c11:{entree:'Fondateur du studio',connu:'Projet de podcast avec Thonon Agglomération',methode:'E-mail',tags:['vidéo','podcast']},
    c12:{tel1:'06 00 00 00 12',entree:'Présidente, bénévole très active',methode:'Rendez-vous',passees:'Plantation participative en 2024.',avenir:'Verger partagé ouvert aux écoles.',questions:'Quel soutien de la mairie ?',notes:'Peut nous ouvrir les portes de la mairie.',rythme:'Soutenu'},
    c13:{tel1:'06 00 00 00 13',entree:'Chef de projet planification',connu:'Atelier commun sur un SCoT',methode:'E-mail',notes:'Nous recommande régulièrement.'},
    c15:{email:'y.gabarit@collonges.exemple',entree:'Conseiller municipal délégué à la vie associative',methode:'Téléphone',questions:'La maire est-elle sensible à la participation ?',suite:'Deuxième essai sur son portable.'},
    c17:{entree:'Architecte indépendant',connu:'Concours d’architecture à Valfictif',notes:'Intéressé par l’assistance à maîtrise d’usage.',tags:['architecture','AMU']},
    c18:{tel1:'06 00 00 00 18',entree:'Direction générale',connu:'Marché du parc des Tilleuls',passees:'Parc des Tilleuls (2025).',avenir:'Place du marché, puis budget participatif.',suite:'Proposer un budget participatif pour 2027.'},
    c19:{email:'d.canevas@sevi.exemple',entree:'Directeur du syndicat, porte les dossiers techniques',methode:'Présentiel',passees:'Réunion d’information sur le prix de l’eau (2022).',avenir:'Tarification de l’eau.',questions:'Quel rôle pour les usagers dans la décision ?',notes:'Préfère se voir en vrai.'},
    c20:{tel1:'06 00 00 00 20',entree:'Service participation',connu:'Parc des Tilleuls',methode:'E-mail',passees:'Parc des Tilleuls (2025).',avenir:'Conseil citoyen à relancer.',suite:'Lui proposer la formation des agents.',notes:'Relais précieux en interne.',tags:['technicien','participation']},
    c9:{connu:'Liste des maires de Saône-et-Loire'},
    c14:{connu:'Nouvelle maire, élue en 2026',tags:['élu','début de mandat']}
  };
  C.forEach(c=>{if(MORE[c.id])Object.assign(c,MORE[c.id]);if(!c.rythme)c.rythme='Régulier'});
  S.forEach(s=>{if(s.id==='s2')s.veille={date:D(-9),annonce:'Le bulletin municipal évoque un projet de cour d’école « plus verte et plus fraîche » (exemple fictif, à vérifier).',angles:'Partir de la cour d’école : la référence AMU de Chanoz-Châtenay est très proche.\nProposer d’associer les enfants et les parents.'};
    if(s.id==='s3')s.veille={date:D(-15),annonce:'Le rapport annuel mentionne une hausse du prix de l’eau à expliquer aux usagers (exemple fictif, à vérifier).',angles:'Citer la convention citoyenne sur la tarification de l’eau des Balcons du Dauphiné.'};
    if(s.id==='s12')s.veille={date:D(-4),annonce:'Nouvelle équipe municipale élue en 2026 ; profession de foi axée sur la vie associative (exemple fictif, à vérifier).',angles:''}});
  const X = (id,contactId,auteur,off,canal,resultat,texte,extra) => Object.assign({id,contactId,auteur,date:D(off),canal,resultat,texte,reunion:off>-10,premier:false},extra||{});
  const EX = [
    X('e1','c1','julien',-12,'Téléphone','A répondu','Premier appel. Intéressée par les comités de quartier, souhaite un exemple concret avant d’en parler en bureau municipal.',{premier:true}),
    X('e2','c1','julien',-3,'Rendez-vous','A répondu','Rendez-vous en mairie avec la maire et l’adjointe. Budget à arbitrer en janvier. Questions sur la formation des élus référents.'),
    X('e3','c2','julien',-15,'Téléphone','A répondu','Échange rapide, projet de cour d’école encore flou. Me rappeler à la mi-décembre.',{premier:true}),
    X('e4','c6','anne-sophie',-30,'Rendez-vous','A répondu','Rencontre au siège. Révision du PLUi confirmée, marché attendu au printemps.',{premier:true}),
    X('e5','c6','anne-sophie',-6,'E-mail','A répondu','Proposition méthodologique envoyée, retour attendu après le bureau communautaire.'),
    X('e6','c7','lucie',-8,'Visio','A répondu','Point technique sur le calendrier du PLUi. Intéressé par une cartographie participative.',{premier:true}),
    X('e7','c10','catherine',-9,'Téléphone','Message laissé','Message laissé, rappel prévu.',{premier:true}),
    X('e8','c10','catherine',-4,'Téléphone','A répondu','Elle doit présenter l’étude EBF aux élus. Envoyer la référence Haute vallée de l’Ain.'),
    X('e9','c12','catherine',-7,'Rendez-vous','A répondu','Visite du verger. Très partante pour un atelier test au printemps.',{premier:true}),
    X('e10','c15','malek',-5,'Téléphone','Pas de réponse','Pas de réponse, numéro de la mairie.',{premier:true}),
    X('e11','c19','julien',-20,'Rendez-vous','A répondu','Discussion au colloque, il préfère se revoir au salon de janvier.',{premier:true}),
    X('e12','c8','malek',-25,'Visio','A répondu','Bilan du parc des Tilleuls. Satisfaits, évoquent la place du marché pour 2027.'),
    X('e13','c4','anne-sophie',-16,'Téléphone','A répondu','Disponible pour co-animer une balade sur site en février.'),
    X('e14','c20','malek',-2,'E-mail','A répondu','Envoi du bilan communicant, ils le diffusent au conseil municipal.'),
    X('e15','c5','julien',-3,'Rendez-vous','A répondu','Présente au rendez-vous avec la maire. Très motivée par une charte de la participation.',{premier:true}),
    X('e16','c18','anne-sophie',-11,'Rendez-vous','A répondu','Déjeuner de suivi. Idée d’un budget participatif pour 2027.'),
    X('e17','c13','anne-sophie',-13,'Téléphone','A répondu','Il appuiera notre candidature auprès des Trois Étangs.'),
    X('e18','c17','julien',-28,'E-mail','A répondu','Échange sur une collaboration en AMU pour une école.',{premier:true}),
    X('e19','c11','lucie',-19,'Visio','A répondu','Calage d’un podcast pour une restitution au printemps.'),
    X('e20','c2','julien',-26,'E-mail','Pas de réponse','Mail de présentation resté sans réponse avant l’appel.')
  ];
  const R = (id,contactId,off,mode,note,owner,done) => ({id,contactId,date:D(off),mode,note,owner,done:!!done});
  const RA = [
    R('r1','c2',0,'SMS','Relance douce, deux semaines après l’appel','julien'),
    R('r2','c1',2,'E-mail','Envoyer la référence comités de quartier','julien'),
    R('r3','c1',27,'Téléphone','Point avant l’arbitrage budgétaire','julien'),
    R('r4','c6',4,'Téléphone','Après le bureau communautaire','anne-sophie'),
    R('r5','c7',3,'E-mail','Envoyer la référence cartographie participative','lucie'),
    R('r6','c10',1,'E-mail','Référence Haute vallée de l’Ain','catherine'),
    R('r7','c12',6,'Rendez-vous','Préparer l’atelier test','catherine'),
    R('r8','c15',-1,'Téléphone','Deuxième essai, portable si possible','malek'),
    Object.assign(R('r9','c1',-10,'E-mail','Mail de remerciement','julien',true),{doneBy:'julien'}),
    R('r10','c16',5,'E-mail','Premier contact par mail','julien'),
    Object.assign(R('r11','c6',-20,'E-mail','Merci et ressource','anne-sophie',true),{doneBy:'anne-sophie'}),Object.assign(R('r12','c6',-14,'Téléphone','Prendre des nouvelles','anne-sophie',true),{doneBy:'anne-sophie'}),
    Object.assign(R('r13','c10',-6,'Téléphone','Rappel','catherine',true),{doneBy:'catherine'}),Object.assign(R('r14','c8',-15,'E-mail','Bilan','malek',true),{doneBy:'malek'}),
    Object.assign(R('r15','c12',-4,'E-mail','Merci pour la visite','catherine',true),{doneBy:'catherine'}),Object.assign(R('r16','c7',-5,'E-mail','Merci','lucie',true),{doneBy:'lucie'}),
    R('r17','c19',40,'Rendez-vous','Le revoir au salon de janvier','julien'),R('r18','c13',9,'Téléphone','Point sur les Trois Étangs','anne-sophie')
  ];
  const P = [
    {id:'p1',nom:'Comités de quartier de Valfictif',statut:'En discussion',description:'Créer des comités de quartier en début de mandat, avec formation des élus référents.',structures:['s1'],contacts:['c1','c5'],echeance:D(60),tags:['Démocratie locale et instances'],notes:[{id:'pn1',date:D(-3),auteur:'julien',texte:'Budget arbitré en janvier. Prévoir une proposition en deux tranches.'}]},
    {id:'p2',nom:'Concertation PLUi des Trois Étangs',statut:'Proposition',description:'Révision du PLUi : stratégie de concertation, ateliers thématiques et plateforme Dites-nous tout.',structures:['s5','s11'],contacts:['c6','c7','c13'],echeance:D(120),tags:['Urbanisme et planification'],notes:[{id:'pn2',date:D(-6),auteur:'anne-sophie',texte:'Proposition envoyée. Thomas Prototype peut appuyer côté agence.'}]},
    {id:'p3',nom:'Parc des Tilleuls, phase 2',statut:'En cours',description:'Suite de la concertation sur le parc, puis la place du marché.',structures:['s6'],contacts:['c8','c18','c20'],echeance:D(200),tags:['Aménagement d\'espaces publics'],notes:[]}
  ];
  const CA = [
    {id:'k1',nom:'Lettre d’automne : la concertation en début de mandat',date:D(-21),statut:'Envoyée',segment:'Élus des communes de l’Ain',dest:14,ouv:9,clics:3},
    {id:'k2',nom:'Invitation : atelier partenaires',date:D(-45),statut:'Envoyée',segment:'Partenaires',dest:5,ouv:5,clics:4}
  ];
  const M = [
    {id:'m1',campId:'k1',contactId:'c1',status:'Cliqué'},{id:'m2',campId:'k1',contactId:'c5',status:'Ouvert'},{id:'m3',campId:'k1',contactId:'c14',status:'Envoyé'},{id:'m4',campId:'k1',contactId:'c15',status:'Ouvert'},
    {id:'m5',campId:'k2',contactId:'c4',status:'Cliqué'},{id:'m6',campId:'k2',contactId:'c11',status:'Ouvert'},{id:'m7',campId:'k2',contactId:'c13',status:'Cliqué'},{id:'m8',campId:'k2',contactId:'c17',status:'Ouvert'}
  ];
  const J = [];
  const at = (off,h) => { const d = new Date(D(off)+'T12:00:00'); d.setHours(h, (h*7)%60); return d.toISOString(); };
  C.forEach((c,i) => J.push({d:at(Math.max(-40,+((new Date(c.cree)-new Date(t))/864e5).toFixed(0)), 9+(i%8)),u:c.auteur,kind:'add',type:'contact',id:c.id}));
  EX.forEach((e,i) => J.push({d:at(+((new Date(e.date)-new Date(t))/864e5).toFixed(0), 10+(i%7)),u:e.auteur,kind:'echange',type:'contact',id:e.contactId}));
  [['c6','anne-sophie',-6,'edit'],['s3','julien',-15,'veille'],['s2','julien',-9,'veille'],['s12','malek',-4,'veille'],['c8','malek',-90,'won'],['c1','julien',-3,'edit'],['c10','catherine',-4,'edit'],['c20','malek',-60,'won'],['c18','anne-sophie',-70,'won'],['s5','lucie',-8,'edit'],['s1','julien',-6,'veille']].forEach(([id,u,off,kind],i) => J.push({d:at(off,15+i%3),u,kind,type:id[0]==='s'?'structure':'contact',id}));
  J.push({d:at(-6,11),u:'anne-sophie',kind:'projet',type:'projet',id:'p2'},{d:at(-3,17),u:'julien',kind:'note',type:'projet',id:'p1'},{d:at(-21,9),u:'julien',kind:'campagne',type:'campagne',id:'k1'});
  J.sort((a,b) => b.d.localeCompare(a.d));
  return {structures:S,contacts:C,echanges:EX,rappels:RA,projets:P,campagnes:CA,mails:M,journal:J};
};
