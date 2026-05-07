from rest_framework import serializers
from .models import ContactEnquiry


class ContactEnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactEnquiry
        fields = ["id", "name", "email", "subject", "message", "submitted_at"]
        read_only_fields = ["submitted_at"]
