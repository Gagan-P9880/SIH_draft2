import json
import django
django.setup()
import pytest
from channels.testing import WebsocketCommunicator
from django.test import TransactionTestCase
from channels.routing import URLRouter
from scheduling.routing import websocket_urlpatterns


application = URLRouter(websocket_urlpatterns)


class TestRealTimeWebSockets(TransactionTestCase):
    reset_sequences = True

    def setUp(self):
        from scheduling.models import Timetable
        self.timetable = Timetable.objects.create(name="Test Timetable")

    async def test_timetable_consumer_connect(self):
        communicator = WebsocketCommunicator(application, f"/ws/timetable/{self.timetable.id}/")
        connected, _ = await communicator.connect()
        assert connected
        await communicator.disconnect()

    async def test_timetable_consumer_receive_message(self):
        communicator = WebsocketCommunicator(application, f"/ws/timetable/{self.timetable.id}/")
        await communicator.connect()
        await communicator.send_to(text_data=json.dumps({"message": "test update"}))
        response = await communicator.receive_from()
        data = json.loads(response)
        assert "message" in data
        assert data["message"] == "test update"
        await communicator.disconnect()

    async def test_notification_consumer_connect(self):
        communicator = WebsocketCommunicator(application, "/ws/notifications/")
        connected, _ = await communicator.connect()
        assert connected
        await communicator.disconnect()


