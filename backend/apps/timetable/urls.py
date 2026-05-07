from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import TimetablePeriodViewSet

router = DefaultRouter()
router.register("", TimetablePeriodViewSet, basename="timetable")
urlpatterns = [path("", include(router.urls))]
