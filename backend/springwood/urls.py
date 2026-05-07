"""
Springwood Academy — root URL configuration.
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    # Auth
    path("api/auth/", include("apps.accounts.urls")),
    # Content
    path("api/news/", include("apps.news.urls")),
    path("api/events/", include("apps.events.urls")),
    path("api/classes/", include("apps.classes.urls")),
    path("api/timetable/", include("apps.timetable.urls")),
    # Academic
    path("api/homework/", include("apps.homework.urls")),
    path("api/results/", include("apps.results.urls")),
    path("api/attendance/", include("apps.attendance.urls")),
    # Info
    path("api/staff/", include("apps.staff.urls")),
    path("api/gallery/", include("apps.gallery.urls")),
    path("api/contact/", include("apps.contact.urls")),
    # Payments & Notifications
    path("api/fees/", include("apps.payments.urls")),
    path("api/notifications/", include("apps.notifications.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
