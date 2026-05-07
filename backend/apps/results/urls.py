from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import ExamResultViewSet

router = DefaultRouter()
router.register("", ExamResultViewSet, basename="results")
urlpatterns = [path("", include(router.urls))]
