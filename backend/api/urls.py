from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('register/step1/', views.register_step1, name='register_step1'),
    path('register/step2/', views.register_step2, name='register_step2'),
    path('login/', views.login_view, name='login'),
    path('profile/photo/', views.update_profile_photo, name='update_profile_photo'),
    path('profile/update/', views.update_profile, name='update_profile'),
    path('upload/', views.upload_image, name='upload_image'),
    
    # Public Content
    path('articles/', views.list_articles, name='list_articles'),
    path('articles/feed/', views.get_feed, name='get_feed'),
    path('articles/search/', views.search_articles, name='search_articles'),
    path('articles/notifications/', views.get_notifications, name='get_notifications'),
    path('articles/<str:aid>/', views.article_detail, name='article_detail'),
    
    # Interactions
    path('interactions/', views.add_interaction, name='add_interaction'),
    path('interactions/favorites/<str:uid>/', views.get_user_favorites, name='get_user_favorites'),
    
    # Admin Power House
    path('admin/stats/', views.admin_get_stats, name='admin_stats'),
    path('admin/articles/', views.admin_crud_article, name='admin_create_article'),
    path('admin/articles/<str:aid>/', views.admin_crud_article, name='admin_crud_article'),
    path('admin/users/', views.admin_manage_users, name='admin_list_users'),
    path('admin/users/<str:uid>/', views.admin_manage_users, name='admin_delete_user'),
    path('admin/comments/', views.admin_moderate_comments, name='admin_list_comments'),
    path('admin/comments/<str:iid>/', views.admin_moderate_comments, name='admin_delete_comment'),
    path('admin/sources/', views.admin_manage_sources, name='admin_list_sources'),
    path('admin/sources/<str:sid>/', views.admin_manage_sources, name='admin_crud_source'),

    # Public Stats
    path('public/stats/', views.public_get_stats, name='public_stats'),
]
