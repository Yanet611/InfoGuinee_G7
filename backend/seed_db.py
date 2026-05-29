import os
import random
from datetime import datetime, timedelta
from pymongo import MongoClient
from faker import Faker
from dotenv import load_dotenv
from django.contrib.auth.hashers import make_password
import django

# Setup Django for hashers
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'root_backend.settings')
try:
    django.setup()
except:
    pass

# Load environment variables
load_dotenv()

# MongoDB Configuration
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DB_NAME", "infoguinee_db")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

fake = Faker(['fr_FR'])

# Guinean Context Data
VILLES_GUINEE = ["Conakry", "Kindia", "Labé", "Kankan", "Nzérékoré", "Mamou", "Boké", "Faranah", "Siguiri", "Pita"]
NOMS_GUINEE = ["Diallo", "Bah", "Barry", "Sow", "Camara", "Sylla", "Bangoura", "Keita", "Condé", "Traoré", "Fofana", "Kourouma", "Sidibé", "Loua", "Sacko"]
PRENOMS_GUINEE = ["Mamadou", "Alpha", "Amadou", "Mohamed", "Ibrahima", "Aboubacar", "Fatoumata", "Mariama", "Aissatou", "Ousmane", "Boubacar", "Sekou", "Hadja", "Moussa"]

SOURCES_GUINEE = [
    {"nom": "Guinée News", "fiabilite_score": 95},
    {"nom": "Mediaguinee", "fiabilite_score": 90},
    {"nom": "Guinée 114", "fiabilite_score": 85},
    {"nom": "Aminata.com", "fiabilite_score": 88},
    {"nom": "Vision Guinee", "fiabilite_score": 82},
    {"nom": "Mosaique Guinee", "fiabilite_score": 87},
    {"nom": "Foot224", "fiabilite_score": 92},
    {"nom": "Guinee Matin", "fiabilite_score": 89},
]

CATEGORIES = ["Politique", "Sport", "Économie", "Santé", "Éducation", "Afrique", "Culture", "Technologie", "Justice"]

# Realistic News Themes for Guinea and Africa
NEWS_THEMES = {
    "Politique": [
        "Triple scrutin du 31 mai en Guinée : la campagne électorale s'intensifie entre le GMD et l'UMP",
        "Diplomatie : Le Premier ministre Amadou Oury Bah en Arabie Saoudite pour le pèlerinage du Hajj",
        "Réforme électorale : les défis de l'éducation civique avant les élections législatives",
        "Conseil des Ministres : le gouvernement examine les décrets sur la décentralisation",
        "Gouvernance : nouvelles nominations dans les hauts cadres de l'administration publique"
    ],
    "Sport": [
        "Eliminatoires CAN 2027 : La Guinée logée dans le Groupe D avec l'Afrique du Sud et le Kenya",
        "Crise à la Boxe : Le président Alpha Amadou Baldé rejette sa suspension et dénonce une cabale",
        "Handball : La Guinée choisie pour abriter le tournoi masculin IHF Trophy Zone 2 en 2026",
        "Syli National : Michel Dussuyer prépare les premières journées des éliminatoires",
        "Football Local : Fin de saison tendue pour la course au titre en Ligue 1 Guicopres"
    ],
    "Économie": [
        "Soutien aux PME : Convention de financement entre la CCIAG et Afriland First Bank Guinée",
        "Mines : Le Consortium SMB-Winning envoie une nouvelle promotion d'employés se former en Chine",
        "Commerce : L'impact des nombreux jours fériés de mai sur l'économie locale à Conakry",
        "Simandou : Les travaux de l'infrastructure ferroviaire franchissent une étape décisive",
        "Banque : Alpha Mohamed Kallo, ex-DG de la BNIG, face aux juges de la CRIEF"
    ],
    "Santé": [
        "Modernisation hospitalière : livraison de nouveaux équipements au CHU Ignace Deen",
        "Paludisme : Lancement d'une vaste campagne de distribution de moustiquaires à l'intérieur du pays",
        "Santé Publique : La Guinée renforce sa surveillance épidémiologique aux frontières",
        "Hôpital Jean-Paul II : le procès pour détournement de fonds publics se poursuit",
        "Digital Health : Vers la mise en place d'un dossier médical partagé en Guinée"
    ],
    "Éducation": [
        "Enseignement Supérieur : révision des programmes pour une meilleure adéquation emploi",
        "Baccalauréat 2026 : Le ministère de l'Éducation annonce de nouvelles mesures de sécurité",
        "Formation Pro : Ouverture d'une école des métiers de la mine à Boké",
        "Université de Kankan : inauguration d'un nouveau bloc de laboratoires scientifiques",
        "Éducation pour tous : bilan positif des programmes d'alphabétisation en zones rurales"
    ],
    "Afrique": [
        "Sommet de Nairobi : Le Général Mamadi Doumbouya plaide pour une souveraineté africaine",
        "Diplomatie régionale : La Cour de justice de la CEDEAO tient des audiences hors siège à Conakry",
        "CEDEAO : Vers une monnaie unique, les experts se réunissent pour évaluer les progrès",
        "Afro-Tech : Le Rwanda et le Kenya dominent les investissements dans les startups en 2026",
        "Énergie : Le barrage de Grand Inga, un espoir pour l'industrialisation du continent"
    ],
    "Culture": [
        "Nécrologie : La Guinée pleure Mamady Traoré 'Sonkè', l'ancienne gloire du 22 Band de Kankan",
        "Festival des Arts : Conakry désignée capitale culturelle de la sous-région pour 2026",
        "Littérature : Succès en librairie pour le nouvel essai sur l'héritage politique de Sékou Touré",
        "Syli d'Or : Les révélations musicales de l'année s'apprêtent à monter sur scène",
        "Patrimoine : Classement de nouveaux sites historiques guinéens à l'inventaire national"
    ],
    "Technologie": [
        "Cybersécurité : SoprAlpha et Saad sous mandat de dépôt pour des contenus jugés illicites",
        "Telecom : Orange Guinée annonce l'extension de la 5G dans les capitales régionales",
        "Startups : Succès de la Conakry Digital Week, plus de 50 projets financés",
        "IA : Des jeunes guinéens développent une solution de traduction des langues locales",
        "Fibre Optique : Le backbone national atteint enfin la région forestière"
    ],
    "Justice": [
        "Affaire Badra Koné (240 milliards) : Le parquet de la CRIEF s'oppose à sa libération",
        "Lutte contre la corruption : Albert Damantang Camara devant les juges pour malversations",
        "Réforme Judiciaire : Inauguration du tribunal de Grande Instance de Dubréka",
        "Droits Humains : Rapport positif sur l'accès à la défense pour les détenus démunis",
        "Justice de Proximité : Déploiement de cliniques juridiques mobiles dans le Fouta"
    ]
}

TAGS_GUINEE = ["Syli National", "Simandou", "Conakry", "CNT", "Bauxite", "Lépi", "CRIEF", "CEDEAO", "Infrastructure", "Agriculture"]

def clear_db():
    print("Nettoyage de la base de données...")
    db.articles.delete_many({})
    db.interactions.delete_many({})
    db.sources.delete_many({})
    db.utilisateurs.delete_many({})

def seed_sources():
    print("Génération des sources...")
    sources = []
    for i in range(20):
        source_data = random.choice(SOURCES_GUINEE) if i < len(SOURCES_GUINEE) else {"nom": fake.company(), "fiabilite_score": random.randint(60, 95)}
        sources.append({
            "sid": f"S{i+1:03d}",
            "nom": source_data["nom"],
            "pays": "Guinée",
            "langue": "Français",
            "fiabilite_score": source_data["fiabilite_score"],
            "categories_couvertes": random.sample(CATEGORIES, k=random.randint(2, 5)),
            "actif": True,
            "nb_articles_total": 0
        })
    db.sources.insert_many(sources)
    return [s["nom"] for s in sources]

def seed_users():
    print("Génération des utilisateurs...")
    users = []
    for i in range(50):
        prenom = random.choice(PRENOMS_GUINEE)
        nom = random.choice(NOMS_GUINEE)
        # Create a clean email from Guinean names
        email = f"{prenom.lower()}_{nom.lower()}{i+1}@infoguinee.gn"
        
        users.append({
            "uid": f"U{i+1:03d}",
            "nom": f"{prenom} {nom}",
            "email": email,
            "mot_de_passe": make_password("password123"),
            "date_inscription": fake.date_between(start_date='-2y', end_date='now').strftime("%Y-%m-%d"),
            "ville": random.choice(VILLES_GUINEE),
            "preferences": random.sample(CATEGORIES, k=random.randint(2, 4)),
            "suives_sources": [],
            "role": "user",
            "actif": True,
            "historique_lecture": []
        })
    
    # Add a dedicated admin
    users.append({
        "uid": "ADMIN01",
        "nom": "Administrateur InfoGuinée",
        "email": "admin@infoguinee.gn",
        "mot_de_passe": make_password("admin2026"),
        "date_inscription": "2026-01-01",
        "ville": "Conakry",
        "preferences": CATEGORIES,
        "suives_sources": [],
        "role": "admin",
        "actif": True,
        "historique_lecture": []
    })

    # Add a dedicated editor (Rédacteur)
    users.append({
        "uid": "EDITOR01",
        "nom": "Alpha Rédacteur",
        "email": "alpha@infoguinee.gn",
        "mot_de_passe": make_password("alpha2026"),
        "date_inscription": "2026-05-01",
        "ville": "Kindia",
        "preferences": ["Politique", "Sport"],
        "suives_sources": [],
        "role": "editor",
        "actif": True,
        "historique_lecture": []
    })
    db.utilisateurs.insert_many(users)
    return [u["uid"] for u in users]

def seed_articles(source_names):
    print("Génération des articles (Schéma flexible)...")
    articles = []
    types = ["Texte", "Vidéo", "Podcast"]
    
    for i in range(500):
        atype = random.choice(types)
        source = random.choice(source_names)
        category = random.choice(CATEGORIES)
        
        # Pick a realistic title for the category
        title_base = random.choice(NEWS_THEMES[category])
        title = f"{title_base} ({fake.date_this_year().strftime('%d/%m')})"
        
        base_article = {
            "aid": f"A{i+1:03d}",
            "titre": title,
            "type": atype,
            "source": source,
            "auteur": f"{random.choice(PRENOMS_GUINEE)} {random.choice(NOMS_GUINEE)}",
            "date_publication": fake.date_between(start_date='-1y', end_date='now').isoformat(),
            "pays": "Afrique" if category == "Afrique" else "Guinée",
            "categorie": category,
            "tags": random.sample(TAGS_GUINEE, k=random.randint(2, 4)),
            "resume": f"Actualité {category} en direct de Conakry. {fake.paragraph(nb_sentences=2)}",
            "contenu": f"{title}.\n\n{fake.text(max_nb_chars=2000)}",
            "nb_vues": random.randint(10, 5000),
            "nb_partages": random.randint(0, 200),
            "nb_commentaires": 0 # Sera mis à jour après
        }
        
        # Mapping logique des images par catégorie
        cat_map = {
            "Politique": "politique", "Sport": "sport", "Économie": "economie",
            "Santé": "sante", "Éducation": "education", "Afrique": "afrique",
            "Culture": "culture", "Technologie": "technologie", "Justice": "justice"
        }
        clean_cat = cat_map.get(base_article["categorie"], "default")
        
        # Scanner dynamiquement le dossier de la catégorie pour prendre n'importe quelle image
        import os
        base_dir = os.path.dirname(os.path.abspath(__file__))
        cat_folder = os.path.join(os.path.dirname(base_dir), "media", "images", clean_cat)
        
        if os.path.exists(cat_folder):
            available_files = [f for f in os.listdir(cat_folder) if os.path.isfile(os.path.join(cat_folder, f))]
            if available_files:
                chosen_file = random.choice(available_files)
                base_article["image_url"] = f"/media/images/{clean_cat}/{chosen_file}"
            else:
                base_article["image_url"] = f"/media/images/{clean_cat}/1.jpg"
        else:
            base_article["image_url"] = f"/media/images/{clean_cat}/1.jpg"



        if atype == "Texte":
            base_article["nb_mots"] = random.randint(300, 1500)
            base_article["temps_lecture_min"] = base_article["nb_mots"] // 200 + 1
        elif atype == "Vidéo":
            base_article["video_url"] = f"/media/videos/{clean_cat}/video_{i+1}.mp4"
            base_article["duree_sec"] = random.randint(60, 600)
            base_article["plateforme"] = random.choice(["YouTube", "Facebook", "Local"])
        elif atype == "Podcast":
            base_article["audio_url"] = f"/media/podcasts/{clean_cat}/podcast_{i+1}.mp3"
            base_article["duree_sec"] = random.randint(300, 3600)
            base_article["saison"] = random.randint(1, 3)
            base_article["episode"] = random.randint(1, 20)
        
        articles.append(base_article)
    
    db.articles.insert_many(articles)
    
    # Update source article counts
    for name in source_names:
        count = db.articles.count_documents({"source": name})
        db.sources.update_one({"nom": name}, {"$set": {"nb_articles_total": count}})
    
    return [a["aid"] for a in articles]

def seed_interactions(user_ids, article_ids):
    print("Génération des interactions...")
    interactions = []
    types = ["Commentaire", "Partage"]
    
    for i in range(1000):
        aid = random.choice(article_ids)
        uid = random.choice(user_ids)
        itype = random.choice(types)
        
        inter = {
            "iid": f"I{i+1:03d}",
            "aid": aid,
            "uid": uid,
            "type": itype,
            "date_interaction": fake.date_between(start_date='-6m', end_date='now').isoformat()
        }
        
        if itype == "Commentaire":
            inter["contenu"] = f"{fake.sentence()} #{random.choice(['Guinée', 'InfoGuinée', 'Actualité'])}"
            inter["signale"] = random.random() < 0.05
        else:
            inter["plateforme_partage"] = random.choice(["WhatsApp", "Facebook", "Twitter", "LinkedIn"])
            
        interactions.append(inter)
    
    db.interactions.insert_many(interactions)
    
    # Update nb_commentaires in articles
    for aid in article_ids:
        count = db.interactions.count_documents({"aid": aid, "type": "Commentaire"})
        db.articles.update_one({"aid": aid}, {"$set": {"nb_commentaires": count}})

if __name__ == "__main__":
    try:
        # Verify connection
        client.admin.command('ping')
        print("Connexion à MongoDB réussie.")
        
        clear_db()
        sources = seed_sources()
        user_ids = seed_users()
        article_ids = seed_articles(sources)
        seed_interactions(user_ids, article_ids)
        print("\nSeed termine avec succes !")
    except Exception as e:
        print(f"\nErreur lors du seed : {e}")
