from backend.alembic.schema.employee.employee import Employee
from database import engine
from sqlalchemy.orm import Session

class EmployeeRefreshTokenModel:
    def __init__(self,):
        self.session: Session = Session(engine)

    def get_refresh_token_by_employee_id(self, employee_id: int):
        return self.session.query(Employee).filter(Employee.id == employee_id).first()

    def create_refresh_token(self, employee_id: int, refresh_token: str):
        employee = self.get_refresh_token_by_employee_id(employee_id)
        if employee:
            employee.refresh_token = refresh_token
            self.session.commit()
            return employee
        return None

    def delete_refresh_token(self, employee_id: int):
        employee = self.get_refresh_token_by_employee_id(employee_id)
        if employee:
            employee.refresh_token = None
            self.session.commit()
            return True
        return False

    def get_all_refresh_tokens_by_employee_id(self, employee_id: int):
        return self.session.query(Employee).filter(Employee.id == employee_id, Employee.refresh_token.isnot(None)).all()