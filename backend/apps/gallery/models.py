from django.db import models
from apps.classes.models import ClassGroup


class Album(models.Model):
    title = models.CharField(max_length=255)
    cover_image = models.ImageField(upload_to="gallery/covers/", null=True, blank=True)
    class_group = models.ForeignKey(ClassGroup, null=True, blank=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title


class MediaItem(models.Model):
    MEDIA_TYPES = [("image", "Image"), ("video", "Video")]
    album = models.ForeignKey(Album, on_delete=models.CASCADE, related_name="items")
    media_type = models.CharField(max_length=10, choices=MEDIA_TYPES, default="image")
    url = models.URLField()
    caption = models.CharField(max_length=255, blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return f"{self.album.title} — {self.media_type} #{self.pk}"

