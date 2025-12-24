import frappe
from frappe.model.document import Document
from frappe.utils import nowdate, getdate


class FireExtinguisher(Document):

    @frappe.whitelist()
    def get_work_template(self):
        if not self.template:
            return

        template_doc = frappe.get_doc(
            "Fire Extinguisher Code Template",
            self.template
        )

        self.work_template = []

        for row in template_doc.template_table:
            self.append(
                "work_template",
                {
                    "code": row.code,
                    "description": row.description
                }
            )

    def autoname(self):
        max_no = frappe.db.sql("""
            SELECT MAX(CAST(SUBSTRING_INDEX(name, '-', -1) AS UNSIGNED))
            FROM `tabFire Extinguisher`
            WHERE name LIKE 'FE-%'
        """)[0][0]

        next_no = (max_no or 0) + 1
        number = f"{next_no:05d}"

        self.name = f"FE-{number}"

        today = getdate(nowdate())
        year = today.year
        month = f"{today.month:02d}"
        self.certificate_no = f"CERT/FE/{year}/{month}/{number}"

    def before_save(self):
        portable = 0
        non_portable = 0

        for row in self.technical_description:
            row_type = (row.type or "").strip().lower()
            if row_type == "portable":
                portable += 1
            else:
                non_portable += 1

        self.portable_fire_extinguishers = portable
        self.non_portable_fire_extinguishers = non_portable
