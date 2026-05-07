from django.contrib import admin
from .models import Event

@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'start_datetime', 'end_datetime', 'location', 'is_all_day')
    list_filter = ('is_all_day',)
    search_fields = ('title', 'description', 'location')
    date_hierarchy = 'start_datetime'
