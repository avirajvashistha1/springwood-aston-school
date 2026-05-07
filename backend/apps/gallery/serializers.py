from rest_framework import serializers
from .models import Album, MediaItem


class MediaItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MediaItem
        fields = ["id", "media_type", "url", "caption", "order"]


class AlbumSerializer(serializers.ModelSerializer):
    items = MediaItemSerializer(many=True, read_only=True)

    class Meta:
        model = Album
        fields = ["id", "title", "cover_image", "class_group", "created_at", "items"]
