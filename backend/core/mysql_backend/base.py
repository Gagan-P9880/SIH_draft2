"""
Custom MySQL backend to bypass MariaDB version check
"""
from django.db.backends.mysql.base import DatabaseWrapper as MySQLDatabaseWrapper
from django.db.backends.mysql.validation import DatabaseValidation as MySQLValidation

class DatabaseValidation(MySQLValidation):
    def check_database_version_supported(self, **kwargs):
        # Skip the version check for MariaDB
        pass

class DatabaseWrapper(MySQLDatabaseWrapper):
    validation_class = DatabaseValidation
