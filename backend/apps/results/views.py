from rest_framework import permissions, viewsets
from django_filters.rest_framework import DjangoFilterBackend
from .models import ExamResult
from .serializers import ExamResultSerializer


class ExamResultViewSet(viewsets.ModelViewSet):
    queryset = ExamResult.objects.all()
    serializer_class = ExamResultSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["student", "term", "subject"]

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [permissions.IsAdminUser()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role in ("student",):
            return ExamResult.objects.filter(student=user)
        if user.role == "parent":
            student_ids = user.linked_students.values_list("id", flat=True)
            return ExamResult.objects.filter(student__in=student_ids)
        return ExamResult.objects.all()
