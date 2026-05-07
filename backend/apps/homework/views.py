from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Homework, HomeworkSubmission
from .serializers import HomeworkSerializer, HomeworkSubmissionSerializer


class HomeworkViewSet(viewsets.ModelViewSet):
    queryset = Homework.objects.all()
    serializer_class = HomeworkSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["class_group", "subject"]

    def perform_create(self, serializer):
        serializer.save(posted_by=self.request.user)

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated()]

    @action(detail=True, methods=["post"], url_path="submit")
    def submit(self, request, pk=None):
        homework = self.get_object()
        sub, created = HomeworkSubmission.objects.get_or_create(
            homework=homework,
            student=request.user,
            defaults={"note": request.data.get("note", "")},
        )
        serializer = HomeworkSubmissionSerializer(sub)
        status_code = status.HTTP_201_CREATED if created else status.HTTP_200_OK
        return Response(serializer.data, status=status_code)
