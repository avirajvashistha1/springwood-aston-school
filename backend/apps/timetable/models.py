from django.db import models
from apps.classes.models import ClassGroup


class TimetablePeriod(models.Model):
    DAYS = [
        (0, "Monday"), (1, "Tuesday"), (2, "Wednesday"),
        (3, "Thursday"), (4, "Friday"),
    ]
    class_group = models.ForeignKey(ClassGroup, on_delete=models.CASCADE, related_name="periods")
    day_of_week = models.IntegerField(choices=DAYS)
    start_time = models.TimeField()
    end_time = models.TimeField()
    subject = models.CharField(max_length=100)
    teacher_name = models.CharField(max_length=100, blank=True)
    room = models.CharField(max_length=50, blank=True)

    class Meta:
        ordering = ["day_of_week", "start_time"]

    def __str__(self):
        return f"{self.class_group} — {self.get_day_of_week_display()} {self.start_time} {self.subject}"

