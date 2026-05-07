from django.contrib import admin
from .models import ExamResult

@admin.register(ExamResult)
class ExamResultAdmin(admin.ModelAdmin):
    list_display = ('student', 'subject', 'term', 'score', 'grade')
    list_filter = ('subject', 'term', 'grade')
    search_fields = ('student__first_name', 'student__last_name', 'subject')
    raw_id_fields = ('student',)
