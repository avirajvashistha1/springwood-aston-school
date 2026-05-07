from rest_framework import permissions, viewsets
from django_filters.rest_framework import DjangoFilterBackend
from .models import TimetablePeriod
from .serializers import TimetablePeriodSerializer


class TimetablePeriodViewSet(viewsets.ModelViewSet):
    queryset = TimetablePeriod.objects.all()
    serializer_class = TimetablePeriodSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["class_group"]

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [permissions.IsAdminUser()]
        return [permissions.IsAuthenticated()]
