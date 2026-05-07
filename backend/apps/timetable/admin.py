from django.contrib import admin
from .models import TimetablePeriod

@admin.register(TimetablePeriod)
class TimetablePeriodAdmin(admin.ModelAdmin):
    list_display = ('subject', 'class_group', 'day_of_week', 'start_time', 'end_time', 'teacher_name', 'room')
    list_filter = ('day_of_week', 'class_group')
    search_fields = ('subject', 'teacher_name', 'room')
