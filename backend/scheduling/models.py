from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
import json


class Faculty(models.Model):
	name = models.CharField(max_length=100)
	email = models.EmailField(unique=True)
	max_daily_hours = models.PositiveIntegerField(default=6)

	def __str__(self) -> str:
		return self.name


class Classroom(models.Model):
	name = models.CharField(max_length=50, unique=True)
	capacity = models.PositiveIntegerField()

	def __str__(self) -> str:
		return self.name


class Subject(models.Model):
	name = models.CharField(max_length=100)
	code = models.CharField(max_length=20, unique=True)
	hours_per_week = models.PositiveIntegerField(default=3)
	is_lab = models.BooleanField(default=False)
	faculty = models.ForeignKey(Faculty, on_delete=models.PROTECT, related_name='subjects')

	def __str__(self) -> str:
		return f"{self.code} - {self.name}"


class Batch(models.Model):
	name = models.CharField(max_length=50, unique=True)
	students = models.PositiveIntegerField(default=30)
	subjects = models.ManyToManyField(Subject, related_name='batches')

	def __str__(self) -> str:
		return self.name


class Timetable(models.Model):
	"""A generated timetable option for a specific batch group."""
	name = models.CharField(max_length=100)
	created_at = models.DateTimeField(auto_now_add=True)
	approved = models.BooleanField(default=False)


class TimeSlot(models.Model):
	"""Atomic scheduled slot within a timetable."""
	timetable = models.ForeignKey(Timetable, on_delete=models.CASCADE, related_name='slots')
	day = models.CharField(max_length=10)
	time = models.CharField(max_length=10)
	subject = models.ForeignKey(Subject, on_delete=models.PROTECT)
	classroom = models.ForeignKey(Classroom, on_delete=models.PROTECT)
	faculty = models.ForeignKey(Faculty, on_delete=models.PROTECT)
	batch = models.ForeignKey(Batch, on_delete=models.PROTECT, null=True, blank=True)

	class Meta:
		unique_together = (
			('timetable', 'day', 'time', 'classroom'),
			('timetable', 'day', 'time', 'faculty'),
			('timetable', 'day', 'time', 'batch'),
		)

	def __str__(self) -> str:
		return f"{self.day} {self.time} - {self.subject.code} ({self.classroom.name})"


@receiver(post_save, sender=Timetable)
def notify_timetable_update(sender, instance, created, **kwargs):
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        f'timetable_{instance.id}',
        {
            'type': 'timetable_update',
            'message': json.dumps({
                'action': 'created' if created else 'updated',
                'timetable_id': instance.id,
                'approved': instance.approved
            })
        }
    )

    # Also send to notifications group
    async_to_sync(channel_layer.group_send)(
        'notifications',
        {
            'type': 'send_notification',
            'message': f"Timetable {instance.name} {'created' if created else 'updated'}"
        }
    )


@receiver(post_save, sender=TimeSlot)
def notify_timeslot_update(sender, instance, created, **kwargs):
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        f'timetable_{instance.timetable.id}',
        {
            'type': 'timetable_update',
            'message': json.dumps({
                'action': 'slot_' + ('created' if created else 'updated'),
                'timetable_id': instance.timetable.id,
                'slot_id': instance.id
            })
        }
    )
