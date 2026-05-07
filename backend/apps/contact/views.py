from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ContactEnquiry
from .serializers import ContactEnquirySerializer


class ContactEnquiryView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ContactEnquirySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"detail": "Your message has been received. We will be in touch soon."}, status=status.HTTP_201_CREATED)
