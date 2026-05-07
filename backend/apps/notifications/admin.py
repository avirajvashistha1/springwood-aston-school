from django.contrib import admin
from .models import FCMToken, Notification

@admin.register(FCMToken)
class FCMTokenAdmin(admin.ModelAdmin):
    list_display = ('user', 'device_type', 'token')
    list_filter = ('device_type',)
    search_fields = ('user__email', 'token')
    raw_id_fields = ('user',)

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('title', 'target_role', 'sent_at', 'sent_by')
    list_filter = ('target_role',)
    search_fields = ('title', 'body')
    readonly_fields = ('sent_at',)
