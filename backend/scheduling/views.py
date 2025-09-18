from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Faculty, Subject, Classroom, Batch, Timetable, TimeSlot
from .serializers import (
	FacultySerializer,
	SubjectSerializer,
	ClassroomSerializer,
	BatchSerializer,
	TimetableSerializer,
	TimeSlotSerializer,
)

# Minimal placeholder optimizer; replace with real OR-Tools logic
from .optimizer import solve_simple, InputSubject, InputBatch, InputClassroom


class FacultyViewSet(viewsets.ModelViewSet):
	queryset = Faculty.objects.all()
	serializer_class = FacultySerializer


class ClassroomViewSet(viewsets.ModelViewSet):
	queryset = Classroom.objects.all()
	serializer_class = ClassroomSerializer


class SubjectViewSet(viewsets.ModelViewSet):
	queryset = Subject.objects.select_related('faculty').all()
	serializer_class = SubjectSerializer


class BatchViewSet(viewsets.ModelViewSet):
	queryset = Batch.objects.prefetch_related('subjects').all()
	serializer_class = BatchSerializer


class TimetableViewSet(viewsets.ModelViewSet):
	queryset = Timetable.objects.prefetch_related('slots').all()
	serializer_class = TimetableSerializer

	@action(detail=False, methods=['post'], url_path='generate')
	def generate(self, request):
		# Collect minimal inputs from DB for a demo optimization
		days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
		times = [f"{h}:00" for h in range(9, 17)]
		subjects = [
			InputSubject(subject_id=s.id, faculty_id=s.faculty_id, hours_per_week=s.hours_per_week, is_lab=s.is_lab)
			for s in Subject.objects.all()[:5]
		]
		batches = [
			InputBatch(batch_id=b.id, subject_ids=list(b.subjects.values_list('id', flat=True)))
			for b in Batch.objects.all()[:3]
		]
		classrooms = [
			InputClassroom(classroom_id=c.id, capacity=c.capacity)
			for c in Classroom.objects.all()[:3]
		]

		options = solve_simple(days, times, subjects, batches, classrooms)
		serializer = TimetableSerializer(data=options, many=True)
		serializer.is_valid(raise_exception=True)
		instances = serializer.save()
		return Response(TimetableSerializer(instances, many=True).data)

	@action(detail=True, methods=['post'], url_path='approve')
	def approve(self, request, pk=None):
		tt = self.get_object()
		tt.approved = True
		tt.save()
		return Response({"status": "approved"})

	@action(detail=True, methods=['post'], url_path='reject')
	def reject(self, request, pk=None):
		tt = self.get_object()
		tt.approved = False
		tt.save()
		return Response({"status": "rejected"})


class ParametersView(APIView):
	"""Accepts scheduling parameters from the frontend. Currently validates and echoes back.
	You can extend this to persist per-user parameters if needed.
	"""

	def post(self, request):
		data = request.data or {}
		max_daily_hours = data.get('max_daily_hours')
		working_days = data.get('working_days')
		start_hour = data.get('start_hour')
		end_hour = data.get('end_hour')

		# Basic validation
		errors = {}
		if not isinstance(max_daily_hours, int) or max_daily_hours <= 0:
			errors['max_daily_hours'] = 'Must be a positive integer'
		if not isinstance(working_days, list) or len(working_days) == 0:
			errors['working_days'] = 'Provide at least one working day'
		if not isinstance(start_hour, int) or not (0 <= start_hour <= 23):
			errors['start_hour'] = 'Must be an integer between 0 and 23'
		if not isinstance(end_hour, int) or not (0 <= end_hour <= 23) or end_hour <= start_hour:
			errors['end_hour'] = 'Must be an integer between 0 and 23 and > start_hour'

		if errors:
			return Response({'detail': 'Invalid parameters', 'errors': errors}, status=status.HTTP_400_BAD_REQUEST)

		# TODO: persist parameters per user if required. For now, just acknowledge.
		return Response({'status': 'ok', 'parameters': data}, status=status.HTTP_200_OK)

	@action(detail=True, methods=['post'], url_path='slots')
	def add_slot(self, request, pk=None):
		"""Add a new time slot to the timetable"""
		timetable = self.get_object()
		slot_data = request.data.copy()
		
		# Find the subject, classroom, faculty, and optional batch by name
		try:
			subject = Subject.objects.get(name=slot_data['subject'])
			classroom = Classroom.objects.get(name=slot_data['classroom'])
			faculty = Faculty.objects.get(name=slot_data['faculty'])
			batch = None
			if slot_data.get('batch'):
				batch = Batch.objects.get(name=slot_data['batch'])
			
			slot_data['subject'] = subject.id
			slot_data['classroom'] = classroom.id
			slot_data['faculty'] = faculty.id
			if batch:
				slot_data['batch'] = batch.id
			else:
				slot_data['batch'] = None
		except (Subject.DoesNotExist, Classroom.DoesNotExist, Faculty.DoesNotExist, Batch.DoesNotExist) as e:
			return Response({"error": f"Invalid reference: {str(e)}"}, status=status.HTTP_400_BAD_REQUEST)
		
		serializer = TimeSlotSerializer(data=slot_data)
		if serializer.is_valid():
			# Pass timetable explicitly since it's not part of serializer fields
			serializer.save(timetable=timetable)
			return Response(serializer.data, status=status.HTTP_201_CREATED)
		return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

	@action(detail=True, methods=['put'], url_path='slots/(?P<slot_id>[^/.]+)')
	def update_slot(self, request, pk=None, slot_id=None):
		"""Update a specific time slot"""
		timetable = self.get_object()
		try:
			slot = TimeSlot.objects.get(id=slot_id, timetable=timetable)
		except TimeSlot.DoesNotExist:
			return Response({"error": "Slot not found"}, status=status.HTTP_404_NOT_FOUND)
		
		slot_data = request.data.copy()
		
		# Handle name-based lookups for foreign keys
		if 'subject' in slot_data:
			try:
				subject = Subject.objects.get(name=slot_data['subject'])
				slot_data['subject'] = subject.id
			except Subject.DoesNotExist:
				return Response({"error": "Subject not found"}, status=status.HTTP_400_BAD_REQUEST)
		
		if 'classroom' in slot_data:
			try:
				classroom = Classroom.objects.get(name=slot_data['classroom'])
				slot_data['classroom'] = classroom.id
			except Classroom.DoesNotExist:
				return Response({"error": "Classroom not found"}, status=status.HTTP_400_BAD_REQUEST)
		
		if 'faculty' in slot_data:
			try:
				faculty = Faculty.objects.get(name=slot_data['faculty'])
				slot_data['faculty'] = faculty.id
			except Faculty.DoesNotExist:
				return Response({"error": "Faculty not found"}, status=status.HTTP_400_BAD_REQUEST)
		
		if 'batch' in slot_data and slot_data['batch']:
			try:
				batch = Batch.objects.get(name=slot_data['batch'])
				slot_data['batch'] = batch.id
			except Batch.DoesNotExist:
				return Response({"error": "Batch not found"}, status=status.HTTP_400_BAD_REQUEST)
		
		serializer = TimeSlotSerializer(slot, data=slot_data, partial=True)
		if serializer.is_valid():
			serializer.save()
			return Response(serializer.data)
		return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

	@action(detail=True, methods=['delete'], url_path='slots/(?P<slot_id>[^/.]+)')
	def delete_slot(self, request, pk=None, slot_id=None):
		"""Delete a specific time slot"""
		timetable = self.get_object()
		try:
			slot = TimeSlot.objects.get(id=slot_id, timetable=timetable)
			slot.delete()
			return Response({"status": "deleted"}, status=status.HTTP_204_NO_CONTENT)
		except TimeSlot.DoesNotExist:
			return Response({"error": "Slot not found"}, status=status.HTTP_404_NOT_FOUND)


class RegisterView(APIView):
	permission_classes = [AllowAny]

	def post(self, request):
		username = request.data.get('username')
		email = request.data.get('email')
		password = request.data.get('password')

		if not username or not email or not password:
			return Response({'error': 'Username, email and password are required'}, status=status.HTTP_400_BAD_REQUEST)

		if User.objects.filter(username=username).exists():
			return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)

		if User.objects.filter(email=email).exists():
			return Response({'error': 'Email already exists'}, status=status.HTTP_400_BAD_REQUEST)

		user = User.objects.create_user(username=username, email=email, password=password)
		refresh = RefreshToken.for_user(user)

		return Response({
			'user': {
				'id': user.id,
				'username': user.username,
				'email': user.email
			},
			'tokens': {
				'refresh': str(refresh),
				'access': str(refresh.access_token),
			}
		}, status=status.HTTP_201_CREATED)


class LoginView(APIView):
	permission_classes = [AllowAny]

	def post(self, request):
		username = request.data.get('username')
		password = request.data.get('password')

		if not username or not password:
			return Response({'error': 'Username and password are required'}, status=status.HTTP_400_BAD_REQUEST)

		user = authenticate(username=username, password=password)
		if user is None:
			return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

		refresh = RefreshToken.for_user(user)

		return Response({
			'user': {
				'id': user.id,
				'username': user.username,
				'email': user.email
			},
			'tokens': {
				'refresh': str(refresh),
				'access': str(refresh.access_token),
			}
		}, status=status.HTTP_200_OK)
