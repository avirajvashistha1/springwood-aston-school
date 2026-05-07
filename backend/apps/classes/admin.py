from django.contrib import admin
from .models import ClassGroup

@admin.register(ClassGroup)
class ClassGroupAdmin(admin.ModelAdmin):
    list_display = ('name', 'teacher', 'description')
    list_filter = ('name',)
    search_fields = ('name', 'description')
    raw_id_fields = ('teacher',)
