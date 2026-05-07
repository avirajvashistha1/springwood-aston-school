from rest_framework import permissions, viewsets
from django_filters.rest_framework import DjangoFilterBackend
from .models import AttendanceRecord
from .serializers import AttendanceRecordSerializer


class AttendanceRecordViewSet(viewsets.ModelViewSet):
    queryset = AttendanceRecord.objects.all()
    serializer_class = AttendanceRecordSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["student", "date", "status"]

    def perform_create(self, serializer):
        serializer.save(recorded_by=self.request.user)

    def get_queryset(self):
        user = self.request.user
        if user.role == "student":
            return AttendanceRecord.objects.filter(student=user)
        if user.role == "parent":
            student_ids = user.linked_students.values_list("id", flat=True)
            return AttendanceRecord.objects.filter(student__in=student_ids)
        return AttendanceRecord.objects.all()
