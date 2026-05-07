from django.conf import settings
from django.db import models


class ClassGroup(models.Model):
    YEAR_CHOICES = [
        ("FS0", "FS0"), ("FS1", "FS1"), ("FS2", "FS2"),
        ("Y1", "Year 1"), ("Y2", "Year 2"), ("Y3", "Year 3"),
        ("Y4", "Year 4"), ("Y5", "Year 5"), ("Y6", "Year 6"),
    ]
    name = models.CharField(max_length=10, choices=YEAR_CHOICES, unique=True)
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True, blank=True,
        on_delete=models.SET_NULL,
        related_name="taught_classes",
        limit_choices_to={"role": "teacher"},
    )
    description = models.TextField(blank=True)
    cover_image = models.ImageField(upload_to="classes/", null=True, blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name

