#!/usr/bin/env python3
"""
Script to change MySQL root password to 'password'
"""

import mysql.connector
from mysql.connector import Error

def change_mysql_password():
    """Change MySQL root password to 'password'"""
    try:
        # First try to connect without password (if no password is set)
        try:
            connection = mysql.connector.connect(
                host='localhost',
                user='root',
                password=''
            )
            print("✅ Connected to MySQL without password")
        except Error:
            # If that fails, try with common passwords
            common_passwords = ['root', 'admin', '123456', 'password123']
            connection = None
            
            for pwd in common_passwords:
                try:
                    connection = mysql.connector.connect(
                        host='localhost',
                        user='root',
                        password=pwd
                    )
                    print(f"✅ Connected to MySQL with password: {pwd}")
                    break
                except Error:
                    continue
            
            if not connection:
                print("❌ Could not connect to MySQL. Please check your MySQL installation and current password.")
                return False
        
        cursor = connection.cursor()
        
        # Change password
        cursor.execute("ALTER USER 'root'@'localhost' IDENTIFIED BY 'password';")
        connection.commit()
        print("✅ MySQL root password changed to 'password'")
        
        # Test the new password
        cursor.close()
        connection.close()
        
        # Test connection with new password
        test_connection = mysql.connector.connect(
            host='localhost',
            user='root',
            password='password'
        )
        test_connection.close()
        print("✅ New password works correctly")
        
        return True
        
    except Error as e:
        print(f"❌ Error changing MySQL password: {e}")
        return False

if __name__ == "__main__":
    change_mysql_password()



