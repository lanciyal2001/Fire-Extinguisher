// Copyright (c) 2025, Wahni IT Solutions and contributors
// For license information, please see license.txt

// frappe.ui.form.on("Fire Extinguisher", {
// 	refresh(frm) {

// 	},
// });

frappe.ui.form.on("Fire Extinguisher", {
    template(frm) {
        if (frm.doc.template) {
            frm.call({
                method: "get_work_template",
                doc: frm.doc,
                callback: function () {
                    frm.refresh_field("work_template");
                }
            });
        }
    }
});


function sort_rows(frm) {
    let rows = frm.doc.work_codes_2 || [];

    rows.sort((a, b) => {
        let na = parseInt(a.code);
        let nb = parseInt(b.code);

        let aNum = !isNaN(na);
        let bNum = !isNaN(nb);

        if (aNum && bNum) return na - nb;
        if (aNum && !bNum) return -1;
        if (!aNum && bNum) return 1;
        return (a.code || "").localeCompare(b.code || "");
    });

    frm.refresh_field("work_codes_2");
}

function build_preview(frm) {
    if (!frm.fields_dict.preview_html_2) return;

    sort_rows(frm);

    let rows = frm.doc.work_codes_2 || [];
    let per_column_rows = Math.ceil(rows.length / 3) || 1;
    let html_rows = [];

    for (let i = 0; i < per_column_rows; i++) {
        let cell = (idx) => {
            let r = rows[idx];
            return r ? `${r.code} = ${r.description}` : "";
        };

        html_rows.push(`
            <tr>
                <td style="padding:4px;">${cell(i)}</td>
                <td style="padding:4px;">${cell(i + per_column_rows)}</td>
                <td style="padding:4px;">${cell(i + per_column_rows * 2)}</td>
            </tr>
        `);
    }

    let html = `
        <table style="width:100%; border-collapse:collapse;" border="1">
            <thead>
                <tr>
                    <th colspan="3" style="text-align:center; font-weight:bold;">
                        Description of Work Codes & Products
                    </th>
                </tr>
            </thead>
            <tbody>${html_rows.join("")}</tbody>
        </table>

        <div style="margin-top:10px; text-align:right;">
            <button class="btn btn-primary" id="add_btn">Add</button>
            <button class="btn btn-secondary" id="edit_btn">Edit</button>
            <button class="btn btn-danger" id="delete_btn">Delete</button>
        </div>
    `;

    frm.fields_dict.preview_html_2.$wrapper.html(html);

    attach_button_events(frm);
}

function attach_button_events(frm) {

    
    frm.fields_dict.preview_html_2.$wrapper
        .find("#add_btn")
        .off("click")
        .on("click", function () {
            frappe.prompt(
                [
                    { fieldname: "code", label: "Code", fieldtype: "Data", reqd: 1 },
                    { fieldname: "description", label: "Description", fieldtype: "Small Text", reqd: 1 }
                ],
                function (v) {
                    let d = frm.add_child("work_codes_2");
                    d.code = v.code;
                    d.description = v.description;

                    sort_rows(frm);
                    build_preview(frm);
                },
                "Add Work Code",
                "Add"
            );
        });

    
    frm.fields_dict.preview_html_2.$wrapper
        .find("#edit_btn")
        .off("click")
        .on("click", function () {
            let rows = frm.doc.work_codes_2 || [];
            if (!rows.length) return frappe.msgprint("No rows to edit");

            frappe.prompt(
                [
                    {
                        fieldname: "row",
                        label: "Select Code",
                        fieldtype: "Select",
                        options: rows.map(r => r.code).join("\n"),
                        reqd: 1
                    }
                ],
                function (v) {
                    let row = rows.find(r => r.code == v.row);

                    frappe.prompt(
                        [
                            { fieldname: "code", label: "Code", fieldtype: "Data", reqd: 1, default: row.code },
                            { fieldname: "description", label: "Description", fieldtype: "Small Text", reqd: 1, default: row.description }
                        ],
                        function (u) {
                            row.code = u.code;
                            row.description = u.description;

                            sort_rows(frm);
                            build_preview(frm);
                        },
                        "Edit Work Code",
                        "Update"
                    );
                },
                "Select Entry to Edit",
                "Next"
            );
        });

    
    frm.fields_dict.preview_html_2.$wrapper
        .find("#delete_btn")
        .off("click")
        .on("click", function () {
            let rows = frm.doc.work_codes_2 || [];
            if (!rows.length) return frappe.msgprint("No rows to delete");

            frappe.prompt(
                [
                    {
                        fieldname: "row",
                        label: "Select Code to Delete",
                        fieldtype: "Select",
                        options: rows.map(r => r.code).join("\n"),
                        reqd: 1
                    }
                ],
                function (v) {
                    frm.doc.work_codes_2 = rows.filter(r => r.code != v.row);
                    frm.refresh_field("work_codes_2");

                    sort_rows(frm);
                    build_preview(frm);
                },
                "Delete Work Code",
                "Delete"
            );
        });
}

frappe.ui.form.on("Fire Extinguisher", {
    template_2(frm) {
        if (!frm.doc.template_2) return;

        frappe.call({
            method: "frappe.client.get",
            args: {
                doctype: "Fire Extinguisher Code Template",
                name: frm.doc.template_2
            },
            callback(r) {
                if (!r.message) return;

                let rows = r.message.template_table || [];
                frm.clear_table("work_codes_2");

                rows.forEach(row => {
                    let d = frm.add_child("work_codes_2");
                    d.code = row.code;
                    d.description = row.description;
                });

                sort_rows(frm);
                build_preview(frm);
            }
        });
    },

    refresh(frm) {
        build_preview(frm);

        if (frm.fields_dict.template_2) {
            frm.fields_dict.template_2.$wrapper.on("click", "a", function (e) {
                e.preventDefault();
                e.stopPropagation();
            });
        }
    }
});

frappe.ui.form.on("Fire Extinguisher Template Table", {
    code(frm) {
        sort_rows(frm);
        build_preview(frm);
    },
    description(frm) {
        sort_rows(frm);
        build_preview(frm);
    }
});
