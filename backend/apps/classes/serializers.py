from rest_framework import serializers
from .models import ClassGroup


class ClassGroupSerializer(serializers.ModelSerializer):
    teacher_name = serializers.SerializerMethodField()

    class Meta:
        model = ClassGroup
        fields = ["id", "name", "teacher", "teacher_name", "description", "cover_image"]

    def get_teacher_name(self, obj):
        return obj.teacher.get_full_name() if obj.teacher else ""
