from django.urls import path
from .views import NotificationHistoryView, RegisterTokenView, SendNotificationView

urlpatterns = [
    path("register-token/", RegisterTokenView.as_view(), name="register_token"),
    path("send/", SendNotificationView.as_view(), name="send_notification"),
    path("history/", NotificationHistoryView.as_view(), name="notification_history"),
]
