"""
URL configuration for core project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from scheduling.views import FacultyViewSet, ClassroomViewSet, SubjectViewSet, BatchViewSet, TimetableViewSet, RegisterView, LoginView, ParametersView

router = DefaultRouter()
router.register(r'faculty', FacultyViewSet)
router.register(r'classrooms', ClassroomViewSet)
router.register(r'subjects', SubjectViewSet)
router.register(r'batches', BatchViewSet)
router.register(r'timetables', TimetableViewSet)

urlpatterns = [
	path('admin/', admin.site.urls),
	path('api/', include(router.urls)),
    path('api/parameters/', ParametersView.as_view(), name='parameters'),
	path('api/auth/register/', RegisterView.as_view(), name='register'),
	path('api/auth/login/', LoginView.as_view(), name='login'),
	path('api/auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
	path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
