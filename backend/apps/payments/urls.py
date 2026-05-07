from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import FeeRecordViewSet, stripe_webhook

router = DefaultRouter()
router.register("", FeeRecordViewSet, basename="fees")

urlpatterns = [
    path("webhook/", stripe_webhook, name="stripe_webhook"),
    path("", include(router.urls)),
]
