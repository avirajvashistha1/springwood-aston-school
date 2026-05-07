from django.conf import settings
from django.db import models


class ExamResult(models.Model):
    GRADE_CHOICES = [
        ("A*", "A*"), ("A", "A"), ("B", "B"), ("C", "C"),
        ("D", "D"), ("E", "E"), ("U", "U"),
        ("EXC", "Exceeding"), ("EXP", "Expected"), ("DEV", "Developing"),
    ]
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="exam_results",
        limit_choices_to={"role": "student"},
    )
    subject = models.CharField(max_length=100)
    term = models.CharField(max_length=50)  # e.g. "Autumn 2025"
    score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    grade = models.CharField(max_length=5, choices=GRADE_CHOICES, blank=True)
    comments = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.student} — {self.subject} ({self.term}): {self.grade}"

