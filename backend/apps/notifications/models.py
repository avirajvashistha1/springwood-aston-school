from django.conf import settings
from django.db import models


class FCMToken(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="fcm_tokens")
    token = models.TextField(unique=True)
    device_type = models.CharField(max_length=20, default="android")
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user} — {self.device_type}"


class Notification(models.Model):
    TARGET_CHOICES = [
        ("all", "All Users"),
        ("student", "Students"),
        ("parent", "Parents"),
        ("teacher", "Teachers"),
        ("admin", "Admins"),
    ]
    title = models.CharField(max_length=255)
    body = models.TextField()
    target_role = models.CharField(max_length=20, choices=TARGET_CHOICES, default="all")
    sent_at = models.DateTimeField(auto_now_add=True)
    sent_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="sent_notifications",
    )

    class Meta:
        ordering = ["-sent_at"]

    def __str__(self):
        return f"{self.title} → {self.target_role}"

