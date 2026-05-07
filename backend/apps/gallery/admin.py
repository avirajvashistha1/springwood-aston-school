from django.contrib import admin
from .models import Album, MediaItem

class MediaItemInline(admin.TabularInline):
    model = MediaItem
    extra = 1

@admin.register(Album)
class AlbumAdmin(admin.ModelAdmin):
    list_display = ('title', 'class_group', 'created_at')
    search_fields = ('title',)
    inlines = [MediaItemInline]

@admin.register(MediaItem)
class MediaItemAdmin(admin.ModelAdmin):
    list_display = ('album', 'media_type', 'caption', 'order')
    list_filter = ('media_type', 'album')
