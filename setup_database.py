#!/usr/bin/env python3
"""
Database setup script for SIH Timetable Project
This script creates the MySQL database and runs migrations
"""

import os
import sys
import subprocess
import mysql.connector
from mysql.connector import Error

def create_database():
    """Create MySQL database if it doesn't exist"""
    try:
        # Connect to MySQL server
        connection = mysql.connector.connect(
            host='localhost',
            user='root',
            password='password'  # Change this to your MySQL password
        )
        
        cursor = connection.cursor()
        
        # Create database
        cursor.execute("CREATE DATABASE IF NOT EXISTS sih_timetable_db")
        print("✅ Database 'sih_timetable_db' created successfully")
        
        cursor.close()
        connection.close()
        
    except Error as e:
        print(f"❌ Error creating database: {e}")
        return False
    
    return True

def install_requirements():
    """Install Python requirements"""
    try:
        print("📦 Installing Python requirements...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "backend/requirements.txt"])
        print("✅ Python requirements installed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Error installing requirements: {e}")
        return False

def run_migrations():
    """Run Django migrations"""
    try:
        os.chdir("backend")
        print("🔄 Running Django migrations...")
        
        # Make migrations
        subprocess.check_call([sys.executable, "manage.py", "makemigrations"])
        print("✅ Migrations created")
        
        # Run migrations
        subprocess.check_call([sys.executable, "manage.py", "migrate"])
        print("✅ Migrations applied successfully")
        
        # Create superuser
        print("👤 Creating superuser...")
        subprocess.check_call([sys.executable, "manage.py", "createsuperuser", "--noinput", "--username", "admin", "--email", "admin@college.edu"])
        print("✅ Superuser created (username: admin, password: admin123)")
        
        os.chdir("..")
        return True
        
    except subprocess.CalledProcessError as e:
        print(f"❌ Error running migrations: {e}")
        os.chdir("..")
        return False

def install_frontend_dependencies():
    """Install frontend dependencies"""
    try:
        print("📦 Installing frontend dependencies...")
        subprocess.check_call(["npm", "install"], cwd="frontend")
        print("✅ Frontend dependencies installed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Error installing frontend dependencies: {e}")
        return False

def main():
    """Main setup function"""
    print("🚀 Setting up SIH Timetable Project...")
    print("=" * 50)
    
    # Check if MySQL is running
    try:
        connection = mysql.connector.connect(
            host='localhost',
            user='root',
            password='password'
        )
        connection.close()
        print("✅ MySQL connection successful")
    except Error as e:
        print(f"❌ MySQL connection failed: {e}")
        print("Please make sure MySQL is running and update the password in this script")
        return False
    
    # Create database
    if not create_database():
        return False
    
    # Install backend requirements
    if not install_requirements():
        return False
    
    # Run migrations
    if not run_migrations():
        return False
    
    # Install frontend dependencies
    if not install_frontend_dependencies():
        return False
    
    print("=" * 50)
    print("🎉 Setup completed successfully!")
    print("\n📋 Next steps:")
    print("1. Start MySQL server")
    print("2. Start Redis server: redis-server")
    print("3. Start backend: cd backend && python run_server.py")
    print("4. Start frontend: cd frontend && npm run dev")
    print("\n🔑 Default login credentials:")
    print("Username: admin")
    print("Password: admin123")
    
    return True

if __name__ == "__main__":
    main()
