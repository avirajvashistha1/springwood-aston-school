from django.contrib import admin
from .models import NewsArticle

@admin.register(NewsArticle)
class NewsArticleAdmin(admin.ModelAdmin):
    list_display = ('title', 'published_date', 'is_published')
    list_filter = ('is_published',)
    search_fields = ('title', 'body')
    list_editable = ('is_published',)
    date_hierarchy = 'published_date'
