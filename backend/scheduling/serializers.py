from rest_framework import serializers
from .models import Faculty, Subject, Classroom, Batch, Timetable, TimeSlot


class FacultySerializer(serializers.ModelSerializer):
	class Meta:
		model = Faculty
		fields = ['id', 'name', 'email', 'max_daily_hours']


class ClassroomSerializer(serializers.ModelSerializer):
	class Meta:
		model = Classroom
		fields = ['id', 'name', 'capacity']


class SubjectSerializer(serializers.ModelSerializer):
	faculty = serializers.PrimaryKeyRelatedField(queryset=Faculty.objects.all())

	class Meta:
		model = Subject
		fields = ['id', 'name', 'code', 'hours_per_week', 'is_lab', 'faculty']


class BatchSerializer(serializers.ModelSerializer):
	subjects = serializers.PrimaryKeyRelatedField(many=True, queryset=Subject.objects.all())

	class Meta:
		model = Batch
		fields = ['id', 'name', 'students', 'subjects']


class TimeSlotSerializer(serializers.ModelSerializer):
	class Meta:
		model = TimeSlot
		fields = ['id', 'day', 'time', 'subject', 'classroom', 'faculty', 'batch']


class TimetableSerializer(serializers.ModelSerializer):
	slots = TimeSlotSerializer(many=True)

	class Meta:
		model = Timetable
		fields = ['id', 'name', 'created_at', 'approved', 'slots']

	def create(self, validated_data):
		slots_data = validated_data.pop('slots', [])
		timetable = Timetable.objects.create(**validated_data)
		for slot in slots_data:
			TimeSlot.objects.create(timetable=timetable, **slot)
		return timetable
