from rest_framework import serializers
from .models import FCMToken, Notification


class FCMTokenSerializer(serializers.ModelSerializer):
    class Meta:
        model = FCMToken
        fields = ["id", "token", "device_type"]


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ["id", "title", "body", "target_role", "sent_at", "sent_by"]
        read_only_fields = ["sent_at", "sent_by"]
