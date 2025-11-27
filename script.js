// ======= Course class =======
class Course {
  constructor(data) {
    this.id = data.id;
    this.title = data.title;
    this.department = data.department;
    this.level = data.level;
    this.credits = data.credits;
    // If instructor is missing/null, store as "TBA"
    this.instructor = data.instructor || "TBA";
    this.description = data.description || "No description available.";
    this.semester = data.semester || "Unknown";
  }

  // Simple method that returns a formatted string (not required, but nice)
  getSummary() {
    return `${this.id}: ${this.title} (${this.department}, ${this.semester})`;
  }
}

// ======= State =======
let allCourses = [];       // all Course instances
let visibleCourses = [];   // filtered + sorted courses
let selectedCourseId = null;

// ======= DOM Elements =======
const fileInput = document.getElementById("file-input");
const fileNameSpan = document.getElementById("file-name");
const messageDiv = document.getElementById("message");

const filterDepartment = document.getElementById("filter-department");
const filterLevel = document.getElementById("filter-level");
const filterCredits = document.getElementById("filter-credits");
const filterInstructor = document.getElementById("filter-instructor");
const sortBySelect = document.getElementById("sort-by");

const courseListEl = document.getElementById("course-list");
const courseDetailsEl = document.getElementById("course-details");

// ======= Helpers =======
function showMessage(text, type = "error") {
  if (!text) {
    messageDiv.textContent = "";
    messageDiv.className = "message";
    return;
  }
  messageDiv.textContent = text;
  messageDiv.className = `message ${type}`;
}

// Parse semester like "Fall 2026" into a comparable value.
function parseSemester(semStr) {
  if (!semStr || typeof semStr !== "string") {
    return { year: 0, termIndex: 0 };
  }
  const parts = semStr.trim().split(" ");
  if (parts.length !== 2) {
    return { year: 0, termIndex: 0 };
  }
  const term = parts[0];
  const year = parseInt(parts[1], 10) || 0;

  const order = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 };
  const termIndex = order[term] || 0;

  return { year, termIndex };
}

// ======= Rendering =======
function renderCourseList() {
  courseListEl.innerHTML = "";

  if (visibleCourses.length === 0) {
    const li = document.createElement("li");
    li.className = "course-item";
    li.textContent = "No courses match the selected filters.";
    courseListEl.appendChild(li);
    courseDetailsEl.innerHTML =
      '<p class="placeholder">No course selected.</p>';
    return;
  }

  visibleCourses.forEach((course) => {
    const li = document.createElement("li");
    li.className = "course-item";
    li.textContent = course.id;
    li.dataset.courseId = course.id;

    if (course.id === selectedCourseId) {
      li.classList.add("active");
    }

    li.addEventListener("click", () => {
      selectedCourseId = course.id;
      renderCourseList();
      renderCourseDetails(course);
    });

    courseListEl.appendChild(li);
  });

  // If nothing is selected yet, select the first course
  if (!selectedCourseId && visibleCourses.length > 0) {
    selectedCourseId = visibleCourses[0].id;
    renderCourseList(); // re-render so the first one becomes active
    renderCourseDetails(visibleCourses[0]);
  }
}

function renderCourseDetails(course) {
  if (!course) {
    courseDetailsEl.innerHTML =
      '<p class="placeholder">No course selected.</p>';
    return;
  }

  courseDetailsEl.innerHTML = `
    <h2>${course.id}</h2>
    <div class="detail-row">
      <span class="detail-label">Title:</span> ${course.title}
    </div>
    <div class="detail-row">
      <span class="detail-label">Department:</span> ${course.department}
    </div>
    <div class="detail-row">
      <span class="detail-label">Level:</span> ${course.level}
    </div>
    <div class="detail-row">
      <span class="detail-label">Credits:</span> ${course.credits}
    </div>
    <div class="detail-row">
      <span class="detail-label">Instructor:</span> ${course.instructor}
    </div>
    <div class="detail-row">
      <span class="detail-label">Semester:</span> ${course.semester}
    </div>
    <p>${course.description}</p>
  `;
}

// ======= Filters & Sorting =======
function applyFiltersAndSort() {
  // Filtering with Array.filter (required by rubric)
  const deptVal = filterDepartment.value;
  const levelVal = filterLevel.value;
  const creditsVal = filterCredits.value;
  const instructorVal = filterInstructor.value;

  visibleCourses = allCourses.filter((course) => {
    const matchDept =
      deptVal === "all" || course.department === deptVal;
    const matchLevel =
      levelVal === "all" || String(course.level) === levelVal;
    const matchCredits =
      creditsVal === "all" || String(course.credits) === creditsVal;
    const matchInstructor =
      instructorVal === "all" || course.instructor === instructorVal;

    return matchDept && matchLevel && matchCredits && matchInstructor;
  });

  // Sorting with Array.sort
  const sortVal = sortBySelect.value;
  if (sortVal === "id-asc") {
    visibleCourses.sort((a, b) => a.id.localeCompare(b.id));
  } else if (sortVal === "id-desc") {
    visibleCourses.sort((a, b) => b.id.localeCompare(a.id));
  } else if (sortVal === "title-asc") {
    visibleCourses.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortVal === "title-desc") {
    visibleCourses.sort((a, b) => b.title.localeCompare(a.title));
  } else if (sortVal === "semester-asc" || sortVal === "semester-desc") {
    const dir = sortVal === "semester-asc" ? 1 : -1;
    visibleCourses.sort((a, b) => {
      const pa = parseSemester(a.semester);
      const pb = parseSemester(b.semester);

      if (pa.year !== pb.year) {
        return dir * (pa.year - pb.year);
      }
      return dir * (pa.termIndex - pb.termIndex);
    });
  }

  renderCourseList();
}

// Generate dropdown options based on loaded data
function populateFilterOptions() {
  const deptSet = new Set();
  const levelSet = new Set();
  const creditsSet = new Set();
  const instructorSet = new Set();

  allCourses.forEach((course) => {
    if (course.department) deptSet.add(course.department);
    if (course.level !== undefined && course.level !== null)
      levelSet.add(course.level);
    if (course.credits !== undefined && course.credits !== null)
      creditsSet.add(course.credits);
    if (course.instructor) instructorSet.add(course.instructor);
  });

  function fillSelect(selectEl, values) {
    // Clear everything except "All"
    selectEl.innerHTML = "";
    const optAll = document.createElement("option");
    optAll.value = "all";
    optAll.textContent = "All";
    selectEl.appendChild(optAll);

    Array.from(values)
      .sort((a, b) => {
        if (typeof a === "number" && typeof b === "number") {
          return a - b;
        }
        return String(a).localeCompare(String(b));
      })
      .forEach((val) => {
        const opt = document.createElement("option");
        opt.value = String(val);
        opt.textContent = String(val);
        selectEl.appendChild(opt);
      });
  }

  fillSelect(filterDepartment, deptSet);
  fillSelect(filterLevel, levelSet);
  fillSelect(filterCredits, creditsSet);
  fillSelect(filterInstructor, instructorSet);
}

// ======= File Loading =======
fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];

  selectedCourseId = null;
  showMessage(""); // clear

  if (!file) {
    return;
  }

  fileNameSpan.textContent = file.name;

  // Basic check: we expect .json file
  if (!file.name.toLowerCase().endsWith(".json")) {
    showMessage("Invalid JSON file format.", "error");
    allCourses = [];
    visibleCourses = [];
    courseListEl.innerHTML = "";
    courseDetailsEl.innerHTML =
      '<p class="placeholder">No courses loaded.</p>';
    return;
  }

  const reader = new FileReader();

  reader.onerror = () => {
    showMessage("Error reading file.", "error");
  };

  reader.onload = () => {
    try {
      const rawData = JSON.parse(reader.result);

      if (!Array.isArray(rawData)) {
        throw new Error("JSON is not an array.");
      }

      // Convert to Course objects
      allCourses = rawData.map((obj) => new Course(obj));

      if (allCourses.length === 0) {
        showMessage("No courses found in JSON file.", "error");
        return;
      }

      showMessage("Courses loaded successfully.", "success");

      populateFilterOptions();
      applyFiltersAndSort();
    } catch (err) {
      console.error(err);
      showMessage("Invalid JSON file format.", "error");
      allCourses = [];
      visibleCourses = [];
      courseListEl.innerHTML = "";
      courseDetailsEl.innerHTML =
        '<p class="placeholder">No courses loaded.</p>';
    }
  };

  reader.readAsText(file);
});

// When any filter / sort changes, re-apply
[filterDepartment, filterLevel, filterCredits, filterInstructor, sortBySelect]
  .forEach((selectEl) => {
    selectEl.addEventListener("change", () => {
      selectedCourseId = null; // reset selection on filter change
      applyFiltersAndSort();
    });
  });
