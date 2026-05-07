from django.contrib import admin
from .models import FeeRecord

@admin.register(FeeRecord)
class FeeRecordAdmin(admin.ModelAdmin):
    list_display = ('student', 'description', 'amount', 'due_date', 'status', 'paid_at')
    list_filter = ('status',)
    search_fields = ('student__first_name', 'student__last_name', 'description')
    raw_id_fields = ('student',)
    date_hierarchy = 'due_date'
    readonly_fields = ('stripe_payment_intent_id', 'paid_at')
