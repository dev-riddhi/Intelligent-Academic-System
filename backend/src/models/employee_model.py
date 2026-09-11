from backend.alembic.schema.employee.employee import Employee
from database import engine
from sqlalchemy.orm import Session
from sqlalchemy import select, update, delete

class EmployeeModel:
    def __init__(self):
        self.session: Session = Session(engine)

    def get_employee_by_id(self, employee_id: int):
        stmt = select(Employee).where(Employee.id == employee_id)
        return self.session.scalar(stmt).first()

    def create_employee(self, employee_data: dict):
        new_employee = Employee(**employee_data)
        self.session.add(new_employee)
        self.session.commit()
        return new_employee

    def update_employee(self, employee_id: int, employee_data: dict):
        employee = self.get_employee_by_id(employee_id)
        if employee:
            for key, value in employee_data.items():
                setattr(employee, key, value)
            self.session.commit()
            return employee
        return None

    def delete_employee(self, employee_id: int):
        employee = self.get_employee_by_id(employee_id)
        if employee:
            self.session.delete(employee)
            self.session.commit()
            return True
        return False