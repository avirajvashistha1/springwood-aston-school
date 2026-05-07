from rest_framework import serializers
from .models import TimetablePeriod


class TimetablePeriodSerializer(serializers.ModelSerializer):
    day_label = serializers.CharField(source="get_day_of_week_display", read_only=True)

    class Meta:
        model = TimetablePeriod
        fields = ["id", "class_group", "day_of_week", "day_label", "start_time", "end_time", "subject", "teacher_name", "room"]
