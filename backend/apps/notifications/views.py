import json
import firebase_admin
from django.conf import settings
from firebase_admin import credentials, messaging
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import FCMToken, Notification
from .serializers import FCMTokenSerializer, NotificationSerializer


def _init_firebase():
    if not firebase_admin._apps and settings.FIREBASE_SERVICE_ACCOUNT_JSON:
        cred = credentials.Certificate(settings.FIREBASE_SERVICE_ACCOUNT_JSON)
        firebase_admin.initialize_app(cred)


class RegisterTokenView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = FCMTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        FCMToken.objects.update_or_create(
            token=serializer.validated_data["token"],
            defaults={"user": request.user, "device_type": serializer.validated_data.get("device_type", "android")},
        )
        return Response({"detail": "Token registered."})


class SendNotificationView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        serializer = NotificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target_role = serializer.validated_data.get("target_role", "all")
        notif = serializer.save(sent_by=request.user)

        # Collect FCM tokens
        qs = FCMToken.objects.all()
        if target_role != "all":
            qs = qs.filter(user__role=target_role)
        tokens = list(qs.values_list("token", flat=True))

        if tokens:
            _init_firebase()
            message = messaging.MulticastMessage(
                notification=messaging.Notification(title=notif.title, body=notif.body),
                tokens=tokens,
            )
            messaging.send_each_for_multicast(message)

        return Response(NotificationSerializer(notif).data, status=status.HTTP_201_CREATED)


class NotificationHistoryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        role = request.user.role
        notifications = Notification.objects.filter(target_role__in=["all", role]).order_by("-sent_at")[:50]
        return Response(NotificationSerializer(notifications, many=True).data)
