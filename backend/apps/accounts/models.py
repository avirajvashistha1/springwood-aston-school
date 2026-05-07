from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = "student", "Student"
        PARENT = "parent", "Parent/Guardian"
        TEACHER = "teacher", "Teacher/Staff"
        ADMIN = "admin", "School Admin"

    role = models.CharField(max_length=10, choices=Role.choices, default=Role.PARENT)
    phone = models.CharField(max_length=20, blank=True)
    avatar = models.ImageField(upload_to="avatars/", null=True, blank=True)
    # For parents: which student(s) they are linked to
    linked_students = models.ManyToManyField(
        "self",
        symmetrical=False,
        blank=True,
        limit_choices_to={"role": Role.STUDENT},
        related_name="parents",
    )

    def __str__(self):
        return f"{self.get_full_name()} ({self.role})"
