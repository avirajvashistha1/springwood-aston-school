from django.contrib import admin
from .models import StaffMember

@admin.register(StaffMember)
class StaffMemberAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'role', 'department', 'email', 'order')
    list_filter = ('department',)
    search_fields = ('full_name', 'role', 'department', 'email')
    list_editable = ('order',)
