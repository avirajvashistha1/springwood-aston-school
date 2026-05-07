from rest_framework import serializers
from .models import FeeRecord


class FeeRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = FeeRecord
        fields = ["id", "student", "description", "amount", "due_date", "status", "paid_at"]
        read_only_fields = ["status", "paid_at", "stripe_payment_intent_id"]
