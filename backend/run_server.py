#!/usr/bin/env python
import os
import sys
import django

# Add the current directory to the Python path
sys.path.insert(0, os.path.dirname(__file__))

# Set the Django settings module
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')

# Setup Django
django.setup()

# Import and run Daphne
from daphne.cli import CommandLineInterface

if __name__ == '__main__':
    # Run daphne with the ASGI application
    cli = CommandLineInterface()
    cli.run(['core.asgi:application'])
