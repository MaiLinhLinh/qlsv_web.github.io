// =========================
// Model: Student
// =========================
class Student {
    constructor(maSV, hoTen, ngaySinh, lopHoc, gpa) {
        this.maSV = String(maSV).trim();
        this.hoTen = String(hoTen).trim();
        this.ngaySinh = String(ngaySinh);
        this.lopHoc = String(lopHoc).trim();
        this.gpa = Number(gpa);
    }

    updateInfo({ hoTen, ngaySinh, lopHoc, gpa }) {
        if (hoTen !== undefined) this.hoTen = String(hoTen).trim();
        if (ngaySinh !== undefined) this.ngaySinh = String(ngaySinh);
        if (lopHoc !== undefined) this.lopHoc = String(lopHoc).trim();
        if (gpa !== undefined) this.gpa = Number(gpa);
    }
}

// =========================
// Storage
// =========================
const STORAGE_KEY = "students_v3";

function loadStudents() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const arr = JSON.parse(raw);
        return arr.map(x => new Student(x.maSV, x.hoTen, x.ngaySinh, x.lopHoc, x.gpa));
    } catch {
        return [];
    }
}

function saveStudents(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// =========================
// DOM: Add form
// =========================
const form = document.getElementById("studentForm");
const btnReset = document.getElementById("btnReset");
const btnClearAll = document.getElementById("btnClearAll");

const inpMaSV = document.getElementById("maSV");
const inpHoTen = document.getElementById("hoTen");
const inpNgaySinh = document.getElementById("ngaySinh");
const inpLopHoc = document.getElementById("lopHoc");
const inpGpa = document.getElementById("gpa");

// DOM: List
const tbody = document.getElementById("tbody");
const countPill = document.getElementById("countPill");
const search = document.getElementById("search");
const sort = document.getElementById("sort");

// DOM: Modal edit
const editModal = document.getElementById("editModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const btnCloseModal = document.getElementById("btnCloseModal");

const editForm = document.getElementById("editForm");
const editHint = document.getElementById("editHint");

const editMaSV = document.getElementById("editMaSV");
const editHoTen = document.getElementById("editHoTen");
const editNgaySinh = document.getElementById("editNgaySinh");
const editLopHoc = document.getElementById("editLopHoc");
const editGpa = document.getElementById("editGpa");

const btnCancelEdit = document.getElementById("btnCancelEdit");

// =========================
// App State
// =========================
let students = loadStudents();
let editingMaSV = null;

// =========================
// Utils
// =========================
function fmtDate(yyyyMMdd) {
    if (!yyyyMMdd) return "";
    const [y, m, d] = yyyyMMdd.split("-");
    if (!y || !m || !d) return yyyyMMdd;
    return `${d}/${m}/${y}`;
}

function validateGPA(gpa) {
    const n = Number(gpa);
    return Number.isFinite(n) && n >= 0 && n <= 4;
}

function escapeHtml(str) {
    return String(str)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}
function escapeAttr(str) {
    return escapeHtml(str).replaceAll("`", "&#096;");
}

// =========================
// Modal open/close
// =========================
function openModalFor(student) {
    editingMaSV = student.maSV;

    editMaSV.value = student.maSV;
    editHoTen.value = student.hoTen;
    editNgaySinh.value = student.ngaySinh;
    editLopHoc.value = student.lopHoc;
    editGpa.value = student.gpa;

    editHint.textContent = `Đang chỉnh sửa sinh viên: ${student.maSV}`;

    editModal.classList.add("show");
    editModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden"; // khoá scroll nền

    // focus vào ô họ tên cho tiện sửa
    setTimeout(() => editHoTen.focus(), 0);
}

function closeModal() {
    editingMaSV = null;
    editForm.reset();
    editHint.textContent = "";

    editModal.classList.remove("show");
    editModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = ""; // mở lại scroll
}

// =========================
// Render
// =========================
function getFilteredSorted() {
    const q = search.value.trim().toLowerCase();
    let list = students;

    if (q) {
        list = list.filter(s =>
            s.maSV.toLowerCase().includes(q) ||
            s.hoTen.toLowerCase().includes(q) ||
            s.lopHoc.toLowerCase().includes(q)
        );
    }

    const [field, dir] = sort.value.split("-");
    const sign = dir === "asc" ? 1 : -1;

    return [...list].sort((a, b) => {
        if (field === "gpa") return (a.gpa - b.gpa) * sign;
        const va = String(a[field]).toLowerCase();
        const vb = String(b[field]).toLowerCase();
        return va.localeCompare(vb, "vi") * sign;
    });
}

function render() {
    const list = getFilteredSorted();
    countPill.textContent = `${students.length} SV`;

    tbody.innerHTML = "";

    if (list.length === 0) {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td colspan="6" class="muted">Không có dữ liệu.</td>`;
        tbody.appendChild(tr);
        return;
    }

    for (const s of list) {
        const tr = document.createElement("tr");
        tr.innerHTML = `
      <td><strong>${escapeHtml(s.maSV)}</strong></td>
      <td>${escapeHtml(s.hoTen)}</td>
      <td>${escapeHtml(fmtDate(s.ngaySinh))}</td>
      <td>${escapeHtml(s.lopHoc)}</td>
      <td>${Number(s.gpa).toFixed(2)}</td>
      <td>
        <div class="row-actions">
          <button type="button" data-action="edit" data-masv="${escapeAttr(s.maSV)}">Sửa</button>
          <button type="button" class="danger" data-action="delete" data-masv="${escapeAttr(s.maSV)}">Xóa</button>
        </div>
      </td>
    `;
        tbody.appendChild(tr);
    }
}

// =========================
// Events: Add
// =========================
form.addEventListener("submit", (e) => {
    e.preventDefault();

    const maSV = inpMaSV.value.trim();
    const hoTen = inpHoTen.value.trim();
    const ngaySinh = inpNgaySinh.value;
    const lopHoc = inpLopHoc.value.trim();
    const gpa = inpGpa.value;

    if (!maSV || !hoTen || !ngaySinh || !lopHoc) {
        alert("Vui lòng nhập đầy đủ thông tin.");
        return;
    }
    if (!validateGPA(gpa)) {
        alert("GPA phải nằm trong khoảng 0.00 - 4.00.");
        return;
    }

    const existed = students.some(s => s.maSV.toLowerCase() === maSV.toLowerCase());
    if (existed) {
        alert("Mã SV đã tồn tại. Vui lòng dùng mã khác.");
        return;
    }

    students.push(new Student(maSV, hoTen, ngaySinh, lopHoc, gpa));
    saveStudents(students);
    form.reset();
    render();
});

btnReset.addEventListener("click", () => {
    form.reset();
});

btnClearAll.addEventListener("click", () => {
    if (!confirm("Bạn chắc chắn muốn xóa toàn bộ danh sách?")) return;
    students = [];
    saveStudents(students);
    closeModal();
    form.reset();
    render();
});

// =========================
// Events: Table actions
// =========================
tbody.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const action = btn.dataset.action;
    const maSV = btn.dataset.masv;
    if (!action || !maSV) return;

    if (action === "edit") {
        const s = students.find(x => x.maSV === maSV);
        if (!s) return;
        openModalFor(s);
    }

    if (action === "delete") {
        if (!confirm(`Xóa sinh viên ${maSV}?`)) return;

        students = students.filter(x => x.maSV !== maSV);
        saveStudents(students);

        if (editingMaSV === maSV) closeModal();
        render();
    }
});

// =========================
// Events: Edit submit
// =========================
editForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!editingMaSV) return;

    const hoTen = editHoTen.value.trim();
    const ngaySinh = editNgaySinh.value;
    const lopHoc = editLopHoc.value.trim();
    const gpa = editGpa.value;

    if (!hoTen || !ngaySinh || !lopHoc) {
        alert("Vui lòng nhập đầy đủ thông tin.");
        return;
    }
    if (!validateGPA(gpa)) {
        alert("GPA phải nằm trong khoảng 0.00 - 4.00.");
        return;
    }

    const s = students.find(x => x.maSV === editingMaSV);
    if (!s) {
        alert("Không tìm thấy sinh viên để cập nhật.");
        closeModal();
        return;
    }

    s.updateInfo({ hoTen, ngaySinh, lopHoc, gpa });
    saveStudents(students);
    render();
    closeModal();
});

// Buttons close/cancel
btnCancelEdit.addEventListener("click", closeModal);
btnCloseModal.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", closeModal);

// ESC to close
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && editModal.classList.contains("show")) {
        closeModal();
    }
});

// Search / Sort
search.addEventListener("input", render);
sort.addEventListener("change", render);

// Init
render();
