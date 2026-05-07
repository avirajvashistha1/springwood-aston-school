import stripe
from django.conf import settings
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response

from .models import FeeRecord
from .serializers import FeeRecordSerializer

stripe.api_key = settings.STRIPE_SECRET_KEY


class FeeRecordViewSet(viewsets.ModelViewSet):
    serializer_class = FeeRecordSerializer
    filterset_fields = ["student", "status"]

    def get_queryset(self):
        user = self.request.user
        if user.role == "student":
            return FeeRecord.objects.filter(student=user)
        if user.role == "parent":
            student_ids = user.linked_students.values_list("id", flat=True)
            return FeeRecord.objects.filter(student__in=student_ids)
        return FeeRecord.objects.all()

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [permissions.IsAdminUser()]
        return [permissions.IsAuthenticated()]

    @action(detail=True, methods=["post"], url_path="create-intent")
    def create_intent(self, request, pk=None):
        fee = self.get_object()
        if fee.status == "paid":
            return Response({"detail": "Already paid."}, status=status.HTTP_400_BAD_REQUEST)
        intent = stripe.PaymentIntent.create(
            amount=int(fee.amount * 100),  # pence
            currency="gbp",
            metadata={"fee_id": str(fee.id)},
        )
        fee.stripe_payment_intent_id = intent.id
        fee.save(update_fields=["stripe_payment_intent_id"])
        return Response({"client_secret": intent.client_secret})


@csrf_exempt
@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def stripe_webhook(request):
    payload = request.body
    sig_header = request.META.get("HTTP_STRIPE_SIGNATURE", "")
    try:
        event = stripe.Webhook.construct_event(payload, sig_header, settings.STRIPE_WEBHOOK_SECRET)
    except (ValueError, stripe.error.SignatureVerificationError):
        return Response(status=status.HTTP_400_BAD_REQUEST)

    if event["type"] == "payment_intent.succeeded":
        pi_id = event["data"]["object"]["id"]
        FeeRecord.objects.filter(stripe_payment_intent_id=pi_id).update(
            status="paid", paid_at=timezone.now()
        )
    return Response({"status": "ok"})
