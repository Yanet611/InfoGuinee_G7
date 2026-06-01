import uuid
import datetime
from datetime import datetime
import json
import base64
import os
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.hashers import make_password, check_password
from .db_utils import MongoDB

db = MongoDB.get_db()

@csrf_exempt
def get_user_favorites(request, uid):
    """Retrieve articles liked by a user"""
    try:
        # Find all 'Like' interactions for this user
        pipeline = [
            {"$match": {"uid": uid, "type": "Like"}},
            {"$lookup": {
                "from": "articles",
                "localField": "aid",
                "foreignField": "aid",
                "as": "article_info"
            }},
            {"$unwind": "$article_info"},
            {"$replaceRoot": {"newRoot": "$article_info"}},
            {"$sort": {"date_publication": -1}}, # Newest first
            {"$limit": 50}
        ]
        
        favorites = list(db.interactions.aggregate(pipeline))
        for f in favorites:
            del f['_id']
            
        return JsonResponse({"success": True, "favorites": favorites})
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

@csrf_exempt
def register_step1(request):
    """
    Step 1: Collect Name, Email, Password, City.
    Ultra Premium: Validates input and hashes password before storage.
    """
    if request.method != 'POST':
        return JsonResponse({"success": False, "error": "Only POST allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        nom = data.get('nom')
        email = data.get('email')
        password = data.get('password')
        ville = data.get('ville')
        
        if not all([nom, email, password, ville]):
            return JsonResponse({"success": False, "error": "All fields are required"}, status=400)
        
        # Check if user already exists
        if db.utilisateurs.find_one({"email": email}):
            return JsonResponse({"success": False, "error": "User already exists"}, status=400)
        
        uid = str(uuid.uuid4())[:8].upper() # Simple UID
        user_doc = {
            "uid": uid,
            "nom": nom,
            "email": email,
            "mot_de_passe": make_password(password),
            "date_inscription": datetime.now().strftime("%Y-%m-%d"),
            "ville": ville,
            "preferences": [],
            "suives_sources": [],
            "role": "user",
            "actif": True,
            "historique_lecture": []
        }
        
        db.utilisateurs.insert_one(user_doc)
        
        return JsonResponse({
            "success": True, 
            "message": "Step 1 complete", 
            "uid": uid
        })
        
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

@csrf_exempt
def register_step2(request):
    """
    Step 2: Update preferences (Categories).
    """
    if request.method != 'POST':
        return JsonResponse({"success": False, "error": "Only POST allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        uid = data.get('uid')
        preferences = data.get('preferences', [])
        
        if not uid:
            return JsonResponse({"success": False, "error": "UID is required"}, status=400)
            
        result = db.utilisateurs.update_one(
            {"uid": uid},
            {"$set": {"preferences": preferences}}
        )
        
        if result.matched_count == 0:
            return JsonResponse({"success": False, "error": "User not found"}, status=404)
            
        return JsonResponse({"success": True, "message": "Preferences updated"})
        
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

@csrf_exempt
def login_view(request):
    """
    Login endpoint.
    """
    if request.method != 'POST':
        return JsonResponse({"success": False, "error": "Only POST allowed"}, status=405)
        
    try:
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        
        user = db.utilisateurs.find_one({"email": email})
        
        if user and check_password(password, user['mot_de_passe']):
            if not user.get('actif', True):
                return JsonResponse({"success": False, "error": "Votre compte a été suspendu par l'administrateur"}, status=403)
                
            # Remove sensitive data
            user_data = {
                "uid": user["uid"],
                "nom": user["nom"],
                "email": user["email"],
                "ville": user["ville"],
                "role": user["role"],
                "preferences": user.get("preferences", []),
                "date_inscription": user["date_inscription"],
                "photo_url": user.get("photo_url", "")
            }
            return JsonResponse({
                "success": True, 
                "message": "Login successful",
                "user": user_data
            })
        else:
            return JsonResponse({"success": False, "error": "Invalid email or password"}, status=401)
            
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)


def save_base64_image(base64_str, folder_type, custom_filename=None):
    """
    Decodes base64 string and saves it to media/images/<folder_type>/
    Returns relative url path (e.g. /media/images/<folder_type>/filename.ext)
    """
    if not base64_str:
        return ""
    if not base64_str.startswith('data:'):
        # If it's already a URL or relative path, just return it
        return base64_str

    try:
        header, base64_data = base64_str.split(',', 1)
        decoded_image = base64.b64decode(base64_data)
        
        ext = 'png'
        if 'jpeg' in header or 'jpg' in header:
            ext = 'jpg'
        elif 'gif' in header:
            ext = 'gif'
        elif 'svg' in header:
            ext = 'svg'
        elif 'mp4' in header or 'video/mp4' in header:
            ext = 'mp4'
        elif 'mp3' in header or 'mpeg' in header:
            ext = 'mp3'
            
        filename = f"{custom_filename or uuid.uuid4().hex}.{ext}"
        folder_path = f"images/{folder_type}"
        full_dir = os.path.join(settings.MEDIA_ROOT, folder_path)
        os.makedirs(full_dir, exist_ok=True)
        
        filepath = os.path.join(full_dir, filename)
        with open(filepath, 'wb') as f:
            f.write(decoded_image)
            
        return f"{settings.MEDIA_URL}{folder_path}/{filename}"
    except Exception as e:
        print(f"Error saving base64 image: {e}")
        return base64_str

@csrf_exempt
def upload_image(request):
    """
    Accepts base64 string + target type (e.g. 'avatar', 'article', 'source')
    Saves to media directory on backend and returns relative URL
    """
    if request.method != 'POST':
        return JsonResponse({"success": False, "error": "Only POST allowed"}, status=405)
    try:
        data = json.loads(request.body)
        image_data = data.get('image') # Base64 string
        image_type = data.get('type', 'general') # 'avatar', 'article', 'source'
        
        if not image_data:
            return JsonResponse({"success": False, "error": "Image data is required"}, status=400)
            
        url_path = save_base64_image(image_data, image_type)
        return JsonResponse({"success": True, "url": url_path})
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

@csrf_exempt
def update_profile(request):
    """
    Update profile fields: nom, email, ville, preferences
    """
    if request.method != 'POST':
        return JsonResponse({"success": False, "error": "Only POST allowed"}, status=405)
    try:
        data = json.loads(request.body)
        uid = data.get('uid')
        if not uid:
            return JsonResponse({"success": False, "error": "UID is required"}, status=400)
            
        update_fields = {}
        for field in ['nom', 'email', 'ville', 'preferences']:
            if field in data:
                update_fields[field] = data[field]
                
        if not update_fields:
            return JsonResponse({"success": False, "error": "No fields to update"}, status=400)
            
        # Check email uniqueness if email is being updated
        if 'email' in update_fields:
            existing = db.utilisateurs.find_one({"email": update_fields['email'], "uid": {"$ne": uid}})
            if existing:
                return JsonResponse({"success": False, "error": "L'adresse email est déjà utilisée."}, status=400)
                
        result = db.utilisateurs.update_one(
            {"uid": uid},
            {"$set": update_fields}
        )
        
        if result.matched_count == 0:
            return JsonResponse({"success": False, "error": "User not found"}, status=404)
            
        # Return updated user doc
        updated_user = db.utilisateurs.find_one({"uid": uid})
        user_data = {
            "uid": updated_user["uid"],
            "nom": updated_user["nom"],
            "email": updated_user["email"],
            "ville": updated_user["ville"],
            "role": updated_user["role"],
            "preferences": updated_user.get("preferences", []),
            "date_inscription": updated_user["date_inscription"],
            "photo_url": updated_user.get("photo_url", "")
        }
        return JsonResponse({"success": True, "message": "Profile updated", "user": user_data})
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

@csrf_exempt
def update_profile_photo(request):
    """Update user profile photo (Base64 saved to disk)"""
    if request.method != 'POST':
        return JsonResponse({"success": False, "error": "Only POST allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        uid = data.get('uid')
        photo_url = data.get('photo_url') # Expecting base64 string
        
        if not uid or not photo_url:
            return JsonResponse({"success": False, "error": "UID and Photo are required"}, status=400)
            
        # Save base64 image to disk
        local_photo_url = save_base64_image(photo_url, "avatars", custom_filename=uid)
        
        result = db.utilisateurs.update_one(
            {"uid": uid},
            {"$set": {"photo_url": local_photo_url}}
        )
        
        if result.matched_count == 0:
            return JsonResponse({"success": False, "error": "User not found"}, status=404)
            
        return JsonResponse({"success": True, "message": "Photo updated", "photo_url": local_photo_url})
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

# --- Articles & Feed Views ---

def list_articles(request):
    """List all articles (Home page)"""
    try:
        # Simple pagination: 20 per page
        page = int(request.GET.get('page', 1))
        limit = 20
        skip = (page - 1) * limit
        
        articles = list(db.articles.find().sort("date_publication", -1).skip(skip).limit(limit))
        for a in articles:
            del a['_id']
            
        return JsonResponse({"success": True, "articles": articles})
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

def article_detail(request, aid):
    """Get article detail and increment views ($inc)"""
    try:
        # Increment views atomically
        article = db.articles.find_one_and_update(
            {"aid": aid},
            {"$inc": {"nb_vues": 1}},
            return_document=True
        )
        
        if not article:
            return JsonResponse({"success": False, "error": "Article not found"}, status=404)
        
        # Check if current user has liked this article
        uid = request.GET.get('uid')
        user_has_liked = False
        user_is_following = False
        if uid:
            if db.interactions.find_one({"aid": aid, "uid": uid, "type": "Like"}):
                user_has_liked = True
            
            user_doc = db.utilisateurs.find_one({"uid": uid})
            if user_doc and article["source"] in user_doc.get("suives_sources", []):
                user_is_following = True

        # Get similar articles (same category, different aid)
        similar = list(db.articles.find(
            {"categorie": article["categorie"], "aid": {"$ne": aid}}
        ).limit(3))
        
        # Get comments
        comments = list(db.interactions.find(
            {"aid": aid, "type": "Commentaire"}
        ).sort("date_interaction", -1).limit(10))
        
        del article['_id']
        for s in similar: del s['_id']
        for c in comments: del c['_id']
        
        return JsonResponse({
            "success": True, 
            "article": article,
            "similar": similar,
            "comments": comments,
            "user_has_liked": user_has_liked,
            "user_is_following": user_is_following
        })
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

def search_articles(request):
    """Advanced Search using $regex on titre, contenu, tags"""
    query = request.GET.get('q', '')
    category = request.GET.get('category')
    country = request.GET.get('country')
    article_type = request.GET.get('type')

    mongo_query = {}

    if query:
        # Case-insensitive regex search on multiple fields
        mongo_query["$or"] = [
            {"titre": {"$regex": query, "$options": "i"}},
            {"contenu": {"$regex": query, "$options": "i"}},
            {"tags": {"$regex": query, "$options": "i"}}
        ]

    if category:
        mongo_query["categorie"] = category

    if country:
        mongo_query["pays"] = country

    if article_type:
        mongo_query["type"] = article_type

    try:
        results = list(
            db.articles.find(mongo_query)
            .sort("date_publication", -1)
            .limit(50)
        )

        for r in results:
            del r['_id']

        return JsonResponse({
            "success": True,
            "results": results
        })

    except Exception as e:
        return JsonResponse({
            "success": False,
            "error": str(e)
        }, status=500)
@csrf_exempt
def get_feed(request):
    """Personalized feed for user preferences ($in)"""
    if request.method != 'POST':
        return JsonResponse({"success": False, "error": "POST required for user context"}, status=405)
    
    try:
        data = json.loads(request.body)
        preferences = data.get('preferences', [])
        
        if not preferences:
            # Fallback to recent articles if no preferences
            query = {}
        else:
            query = {"categorie": {"$in": preferences}}
            
        articles = list(db.articles.find(query).sort("date_publication", -1).limit(30))
        for a in articles: del a['_id']
        
        return JsonResponse({"success": True, "feed": articles})
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

@csrf_exempt
def get_notifications(request):
    """Generate dynamic notifications based on interests"""
    if request.method != 'POST':
        return JsonResponse({"success": False, "error": "POST required"}, status=405)
    
    try:
        data = json.loads(request.body)
        preferences = data.get('preferences', [])
        
        notifications = []
        if preferences:
            for pref in preferences:
                # Count recent articles for this preference
                count = db.articles.count_documents({"categorie": pref}) # Simplified for demo
                if count > 0:
                    notifications.append({
                        "id": f"notif-pref-{pref}",
                        "title": f"Nouveauté : {pref}",
                        "desc": f"Il y a {count} articles récents dans votre centre d'intérêt {pref}.",
                        "time": "Aujourd'hui",
                        "type": "interest"
                    })
        
        # Add a default welcome if no prefs
        if not notifications:
            notifications.append({
                "id": "welcome",
                "title": "Bienvenue !",
                "desc": "Personnalisez vos centres d'intérêt pour ne rien manquer.",
                "time": "Maintenant",
                "type": "info"
            })
            
        return JsonResponse({"success": True, "notifications": notifications[:5]})
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

# --- Interactions ---

@csrf_exempt
def add_interaction(request):
    """Add Comment or Share"""
    if request.method != 'POST':
        return JsonResponse({"success": False, "error": "Only POST allowed"}, status=405)
    
    try:
        data = json.loads(request.body)
        aid = data.get('aid')
        uid = data.get('uid')
        itype = data.get('type') # 'Commentaire' or 'Partage'
        
        inter_doc = {
            "iid": str(uuid.uuid4())[:8].upper(),
            "aid": aid,
            "uid": uid,
            "type": itype,
            "date_interaction": datetime.now().isoformat()
        }
        
        if itype == "Commentaire":
            inter_doc["contenu"] = data.get('contenu')
            inter_doc["signale"] = False
            # Update article count
            db.articles.update_one({"aid": aid}, {"$inc": {"nb_commentaires": 1}})
            db.interactions.insert_one(inter_doc)
        elif itype == "Partage":
            inter_doc["plateforme_partage"] = data.get('plateforme', 'Unknown')
            db.articles.update_one({"aid": aid}, {"$inc": {"nb_partages": 1}})
            db.interactions.insert_one(inter_doc)
        elif itype == "Like":
            # Toggle Logic
            existing = db.interactions.find_one({"aid": aid, "uid": uid, "type": "Like"})
            if existing:
                db.interactions.delete_one({"_id": existing["_id"]})
                db.articles.update_one({"aid": aid}, {"$inc": {"nb_likes": -1}})
                return JsonResponse({"success": True, "message": "Unliked", "action": "removed"})
            else:
                db.articles.update_one({"aid": aid}, {"$inc": {"nb_likes": 1}})
                db.interactions.insert_one(inter_doc)
                return JsonResponse({"success": True, "message": "Liked", "action": "added"})
        elif itype == "Follow":
            source = data.get('source')
            if not source: return JsonResponse({"success": False, "error": "Source required"}, status=400)
            
            user_doc = db.utilisateurs.find_one({"uid": uid})
            if not user_doc: return JsonResponse({"success": False, "error": "User not found"}, status=404)
            
            followed = user_doc.get("suives_sources", [])
            if source in followed:
                db.utilisateurs.update_one({"uid": uid}, {"$pull": {"suives_sources": source}})
                return JsonResponse({"success": True, "action": "unfollowed"})
            else:
                db.utilisateurs.update_one({"uid": uid}, {"$push": {"suives_sources": source}})
                return JsonResponse({"success": True, "action": "followed"})
            
        return JsonResponse({"success": True, "message": "Interaction saved"})
        
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

# --- Admin Power House ---

@csrf_exempt
def admin_crud_article(request, aid=None):
    """Admin/Editor CRUD for articles"""
    # Quick role check from query params or headers for simplicity in this dev phase
    role = request.GET.get('role') or request.headers.get('X-User-Role')
    if role not in ['admin', 'editor']:
        return JsonResponse({"success": False, "error": "Unauthorized Access"}, status=403)

    if request.method == 'POST': # Create
        try:
            data = json.loads(request.body)
            # Ensure unique AID
            data['aid'] = str(uuid.uuid4())[:8].upper()
            data['date_publication'] = datetime.now().isoformat()
            db.articles.insert_one(data)
            admin_log_action("CREATE_ARTICLE", f"Article {data['aid']} created by {role}")
            return JsonResponse({"success": True, "aid": data['aid']})
        except Exception as e: return JsonResponse({"success": False, "error": str(e)}, status=500)
        
    elif request.method == 'PUT': # Update
        try:
            data = json.loads(request.body)
            db.articles.update_one({"aid": aid}, {"$set": data})
            admin_log_action("UPDATE_ARTICLE", f"Article {aid} updated")
            return JsonResponse({"success": True})
        except Exception as e: return JsonResponse({"success": False, "error": str(e)}, status=500)
        
    elif request.method == 'DELETE': # Delete
        try:
            db.articles.delete_one({"aid": aid})
            admin_log_action("DELETE_ARTICLE", f"Article {aid} deleted")
            return JsonResponse({"success": True})
        except Exception as e: return JsonResponse({"success": False, "error": str(e)}, status=500)

@csrf_exempt
def admin_manage_users(request, uid=None):
    """Manage Users - STRICT ADMIN ONLY"""
    role = request.GET.get('role') or request.headers.get('X-User-Role')
    if role != 'admin':
        return JsonResponse({"success": False, "error": "Insufficient Privileges"}, status=403)

    if request.method == 'GET':
        users = list(db.utilisateurs.find().limit(100))
        for u in users: 
            del u['_id']
            del u['mot_de_passe']
        return JsonResponse({"success": True, "users": users})
        
    elif request.method == 'POST': # Create or Toggle
        try:
            data = json.loads(request.body)
            # Switch between creation and status toggle
            if not uid:
                # CREATION MODE
                email = data.get('email')
                if db.utilisateurs.find_one({"email": email}):
                    return JsonResponse({"success": False, "error": "Email already exists"}, status=400)
                
                new_uid = str(uuid.uuid4())[:8].upper()
                new_user = {
                    "uid": new_uid,
                    "nom": data.get('nom'),
                    "email": email,
                    "mot_de_passe": make_password(data.get('password', 'password123')),
                    "role": data.get('role', 'user'),
                    "ville": data.get('ville', 'Conakry'),
                    "date_inscription": datetime.now().strftime("%Y-%m-%d"),
                    "photo_url": data.get('photo_url', ''),
                    "actif": True,
                    "preferences": [],
                    "suives_sources": [],
                    "historique_lecture": []
                }
                db.utilisateurs.insert_one(new_user)
                admin_log_action("CREATE_USER", f"Role {new_user['role']} created: {email}")
                return JsonResponse({"success": True, "uid": new_uid})
            else:
                # TOGGLE MODE (Existing logic)
                user = db.utilisateurs.find_one({"uid": uid})
                if not user: return JsonResponse({"success": False, "error": "User not found"}, status=404)
                
                new_status = not user.get('actif', True)
                db.utilisateurs.update_one({"uid": uid}, {"$set": {"actif": new_status}})
                
                admin_log_action("TOGGLE_USER_STATUS", f"User {uid} status changed to {new_status}")
                return JsonResponse({"success": True, "actif": new_status})
        except Exception as e: return JsonResponse({"success": False, "error": str(e)}, status=500)

    elif request.method == 'DELETE':
        db.utilisateurs.delete_one({"uid": uid})
        admin_log_action("DELETE_USER", f"User {uid} deleted")
        return JsonResponse({"success": True})

@csrf_exempt
def admin_moderate_comments(request, iid=None):
    """Moderate Comments - STRICT ADMIN ONLY"""
    role = request.GET.get('role') or request.headers.get('X-User-Role')
    if role != 'admin':
        return JsonResponse({"success": False, "error": "Insufficient Privileges"}, status=403)

    if request.method == 'GET':
        query = {"type": "Commentaire"}
        if request.GET.get('only_flagged') == 'true':
            query["signale"] = True
            
        pipeline = [
            {"$match": query},
            {"$sort": {"date_interaction": -1}},
            {"$limit": 100},
            {"$lookup": {
                "from": "utilisateurs",
                "localField": "uid",
                "foreignField": "uid",
                "as": "user_info"
            }},
            {"$lookup": {
                "from": "articles",
                "localField": "aid",
                "foreignField": "aid",
                "as": "article_info"
            }},
            {"$project": {
                "_id": 0,
                "iid": 1,
                "uid": 1,
                "aid": 1,
                "contenu": 1,
                "date_interaction": 1,
                "signale": 1,
                "user_name": {"$arrayElemAt": ["$user_info.nom", 0]},
                "article_title": {"$arrayElemAt": ["$article_info.titre", 0]}
            }}
        ]
        
        comments = list(db.interactions.aggregate(pipeline))
        return JsonResponse({"success": True, "comments": comments})
        
    elif request.method == 'DELETE':
        db.interactions.delete_one({"iid": iid})
        admin_log_action("DELETE_COMMENT", f"Comment {iid} deleted")
        return JsonResponse({"success": True})

@csrf_exempt
def admin_manage_sources(request, sid=None):
    """Sources CRUD Management - Admin Only"""
    role = request.GET.get('role') or request.headers.get('X-User-Role')
    if role != 'admin':
        return JsonResponse({"success": False, "error": "Unauthorized"}, status=403)

    if request.method == 'GET':
        sources = list(db.sources.find())
        for s in sources: del s['_id']
        return JsonResponse({"success": True, "sources": sources})

    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
            # Create unique SID
            data['sid'] = f"S{str(uuid.uuid4())[:6].upper()}"
            db.sources.insert_one(data)
            admin_log_action("CREATE_SOURCE", f"Source {data['nom']} added")
            return JsonResponse({"success": True, "sid": data['sid']})
        except Exception as e: return JsonResponse({"success": False, "error": str(e)}, status=500)

    elif request.method == 'PUT':
        try:
            data = json.loads(request.body)
            db.sources.update_one({"sid": sid}, {"$set": data})
            admin_log_action("UPDATE_SOURCE", f"Source {sid} updated")
            return JsonResponse({"success": True})
        except Exception as e: return JsonResponse({"success": False, "error": str(e)}, status=500)

    elif request.method == 'DELETE':
        try:
            db.sources.delete_one({"sid": sid})
            admin_log_action("DELETE_SOURCE", f"Source {sid} removed")
            return JsonResponse({"success": True})
        except Exception as e: return JsonResponse({"success": False, "error": str(e)}, status=500)

# --- Utils & Stats ---

def admin_log_action(action, detail):
    """Log admin actions to MongoDB"""
    db.admin_logs.insert_one({
        "timestamp": datetime.now().isoformat(),
        "action": action,
        "detail": detail
    })

@csrf_exempt
def admin_get_stats(request):
    """Platform stats accessible by Admin and Editor"""
    role = request.GET.get('role') or request.headers.get('X-User-Role')
    if role not in ['admin', 'editor']:
        return JsonResponse({"success": False, "error": "Unauthorized"}, status=403)

    try:
        # 1. Trends ($unwind tags)
        trends = list(db.articles.aggregate([
            {"$unwind": "$tags"},
            {"$group": {"_id": "$tags", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}},
            {"$limit": 10}
        ]))
        
        # 2. Engagement (Top articles by popularity score)
        engagement_raw = list(db.articles.aggregate([
            {
                "$addFields": {
                    "popularity_score": {
                        "$add": [
                            {"$multiply": [{"$ifNull": ["$nb_likes", 0]}, 3]},
                            {"$multiply": [{"$ifNull": ["$nb_commentaires", 0]}, 10]},
                            {"$multiply": [{"$ifNull": ["$nb_partages", 0]}, 5]},
                            {"$divide": [{"$ifNull": ["$nb_vues", 0]}, 100]}
                        ]
                    }
                }
            },
            {"$sort": {"popularity_score": -1}},
            {"$limit": 10},
            {"$project": {
                "_id": 0,
                "titre": 1, 
                "nb_commentaires": 1, 
                "nb_vues": 1, 
                "nb_likes": 1, 
                "nb_partages": 1,
                "popularity_score": 1,
                "aid": 1,
                "categorie": 1
            }}
        ]))
        # Fallback if no articles
        engagement = engagement_raw if engagement_raw else [{"titre": "Aucune donnée", "nb_commentaires": 0, "nb_vues": 0, "aid": "N/A"}]
        
        # 3. Source Activity
        sources = list(db.articles.aggregate([
            {"$group": {"_id": "$source", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}}
        ]))
        
        # 4. Temporal Analysis (Monthly)
        temporal = list(db.articles.aggregate([
            {"$project": {
                "month": {"$substr": ["$date_publication", 0, 7]}
            }},
            {"$group": {"_id": "$month", "count": {"$sum": 1}}},
            {"$sort": {"_id": 1}}
        ]))
        
        return JsonResponse({
            "success": True,
            "stats": {
                "trends": trends,
                "engagement": engagement,
                "sources": sources,
                "temporal": temporal,
                "totals": {
                    "articles": db.articles.count_documents({}),
                    "users": db.utilisateurs.count_documents({}),
                    "comments": db.interactions.count_documents({"type": "Commentaire"})
                }
            }
        })
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)

@csrf_exempt
def public_get_stats(request):
    """Public version of platform stats for Home and Trends pages"""
    try:
        # Same aggregation logic as admin_get_stats but public
        trends = list(db.articles.aggregate([
            {"$unwind": "$tags"},
            {"$group": {"_id": "$tags", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}},
            {"$limit": 10}
        ]))
        
        engagement = list(db.articles.aggregate([
            {
                "$addFields": {
                    "popularity_score": {
                        "$add": [
                            {"$multiply": [{"$ifNull": ["$nb_likes", 0]}, 3]},
                            {"$multiply": [{"$ifNull": ["$nb_commentaires", 0]}, 10]},
                            {"$multiply": [{"$ifNull": ["$nb_partages", 0]}, 5]},
                            {"$divide": [{"$ifNull": ["$nb_vues", 0]}, 100]}
                        ]
                    }
                }
            },
            {"$sort": {"popularity_score": -1}},
            {"$limit": 10},
            {"$project": {
                "_id": 0, "titre": 1, "nb_commentaires": 1, "nb_vues": 1, "nb_likes": 1, 
                "nb_partages": 1, "popularity_score": 1, "aid": 1, "categorie": 1
            }}
        ]))
        
        sources = list(db.articles.aggregate([
            {"$group": {"_id": "$source", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}}
        ]))
        
        return JsonResponse({
            "success": True,
            "stats": {
                "trends": trends,
                "engagement": engagement,
                "sources": sources,
                "totals": {
                    "articles": db.articles.count_documents({}),
                    "users": db.utilisateurs.count_documents({}),
                    "comments": db.interactions.count_documents({"type": "Commentaire"})
                }
            }
        })
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)
