#!/usr/bin/env python3
"""
Script to view stored data in the SQLite database
"""

import sqlite3
import json
from datetime import datetime

def view_database_data():
    """View all data stored in the SQLite database"""
    try:
        # Connect to the SQLite database
        conn = sqlite3.connect('backend/db.sqlite3')
        cursor = conn.cursor()
        
        print("🗄️  DATABASE CONTENT VIEWER")
        print("=" * 50)
        print(f"📅 Generated at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print()
        
        # Get all table names
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
        tables = cursor.fetchall()
        
        for table_name in tables:
            table = table_name[0]
            print(f"📋 TABLE: {table.upper()}")
            print("-" * 30)
            
            # Get table schema
            cursor.execute(f"PRAGMA table_info({table});")
            columns = cursor.fetchall()
            column_names = [col[1] for col in columns]
            
            # Get all data from table
            cursor.execute(f"SELECT * FROM {table};")
            rows = cursor.fetchall()
            
            if rows:
                print(f"📊 Total records: {len(rows)}")
                print()
                
                # Print column headers
                print(" | ".join(f"{col:15}" for col in column_names))
                print("-" * (len(column_names) * 18))
                
                # Print data rows
                for row in rows:
                    formatted_row = []
                    for i, value in enumerate(row):
                        if value is None:
                            formatted_row.append("NULL".ljust(15))
                        elif isinstance(value, str) and len(value) > 15:
                            formatted_row.append(f"{value[:12]}...".ljust(15))
                        else:
                            formatted_row.append(str(value).ljust(15))
                    print(" | ".join(formatted_row))
            else:
                print("📭 No data found")
            
            print()
            print("=" * 50)
            print()
        
        conn.close()
        print("✅ Database connection closed successfully")
        
    except Exception as e:
        print(f"❌ Error viewing database: {e}")

if __name__ == "__main__":
    view_database_data()



