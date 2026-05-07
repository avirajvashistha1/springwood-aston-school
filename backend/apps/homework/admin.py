from django.contrib import admin
from .models import Homework, HomeworkSubmission

@admin.register(Homework)
class HomeworkAdmin(admin.ModelAdmin):
    list_display = ('title', 'subject', 'class_group', 'due_date', 'posted_by')
    list_filter = ('subject', 'class_group')
    search_fields = ('title', 'description')
    raw_id_fields = ('posted_by', 'class_group')
    date_hierarchy = 'due_date'

@admin.register(HomeworkSubmission)
class HomeworkSubmissionAdmin(admin.ModelAdmin):
    list_display = ('homework', 'student', 'submitted_at')
    list_filter = ('homework__subject',)
    raw_id_fields = ('homework', 'student')
