from rest_framework import serializers
from .models import ExamResult


class ExamResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExamResult
        fields = ["id", "student", "subject", "term", "score", "grade", "comments", "created_at"]
        read_only_fields = ["created_at"]
