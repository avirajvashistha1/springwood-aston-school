from rest_framework import serializers
from .models import Homework, HomeworkSubmission


class HomeworkSerializer(serializers.ModelSerializer):
    class Meta:
        model = Homework
        fields = ["id", "title", "description", "subject", "due_date", "class_group", "posted_by", "attachment_url", "created_at"]
        read_only_fields = ["posted_by", "created_at"]


class HomeworkSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = HomeworkSubmission
        fields = ["id", "homework", "student", "submitted_at", "note"]
        read_only_fields = ["student", "submitted_at"]
