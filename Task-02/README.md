# TaskFlow — Smart Productivity Manager

**Datheon Full-Stack Web Development Internship | Task 2**  
Dynamic Task Manager & Productivity Tracker (CRUD)

TaskFlow is an original, responsive personal productivity dashboard built using HTML5, CSS3, and vanilla JavaScript (ES6+). It runs entirely in the browser without an account, backend, or database.

## Features

- **Create, read, update, delete:** Add tasks with a title, description, category, priority and optional due date; display, edit or delete any task.
- **Completion tracking:** Mark tasks completed or active; live counts and completion ring update immediately.
- **Categories:** Work, Personal, Study, and Other.
- **Dates:** Today, upcoming, overdue, monthly calendar and date-specific tasks.
- **Filters:** All, Active, Completed, category navigation, search and sorting by due date, priority, newest or title.
- **Browser storage:** Tasks and light/dark theme preference persist in localStorage on the same browser/origin.
- **Responsive design:** Mobile navigation drawer, desktop dashboard, subtle animations, reduced-motion support, keyboard-accessible buttons and native dialogs.
- **Deletion confirmation:** Confirm a single deletion or clear completed tasks.
- **Demo content:** Six clearly identified editable sample tasks appear only on first launch. Delete them or edit them to use your own task list. No sample tasks reappear after an empty list is saved.

## Datheon requirements

| Requirement | Implementation |
| --- | --- |
| Create, Read, Update, Delete | Task form, task list, edit and confirmation dialogs |
| Categories | Work, Personal, Study, Other |
| Due dates | Native date picker, calendar and deadline indicators |
| Complete tasks | Toggle active/completed using check button |
| Filters | All, Active and Completed, plus category, calendar and search |
| Persistence | localStorage, no server required |
| Responsive web UI | CSS Grid, Flexbox, media queries and mobile drawer |
| Live hosting | GitHub Pages compatible |

## Run locally

1. Extract the ZIP.
2. Open the `TaskFlow` directory.
3. Double-click `index.html` in Chrome, Edge or Firefox.

For predictable storage behavior, use a static server if desired:
    
    python -m http.server 8000

Then visit http://localhost:8000 from the browser. Run the command from inside the TaskFlow directory. XAMPP, npm and MySQL are not required.

## File structure

    TaskFlow/
      index.html       Semantic UI and accessible dialogs
      style.css        Responsive purple dashboard, themes and animations
      script.js        CRUD, state, filters, calendar, storage and UI
      favicon.svg      App icon
      fonts/           Local Inter and Space fonts and OFL licenses
      README.md        Project documentation

## Architecture

The app keeps the task array in JavaScript and saves it as JSON under a dedicated localStorage key. Each record includes a unique ID, title, description, category, due date, priority, completed flag and creation timestamp. The render functions update the task list, dashboard counts, completion chart, navigation and calendar after changes. UI values are rendered using textContent, rather than injecting user-entered HTML.

Data is stored locally, never sent to a server. It is not synced across devices, browsers or origins. Clearing browser/site data deletes the tasks. The app warns if browser storage is unavailable. Browser privacy settings can limit persistence for files opened directly.

## Deploy alongside Task 1

Your existing Datheon-Intern repository already serves the portfolio at its root.

1. Keep the portfolio root files untouched.
2. Upload the entire extracted **TaskFlow** folder into the existing repository (drag the folder into GitHub's Upload files page).
3. Verify `TaskFlow/index.html`, `TaskFlow/style.css` and `TaskFlow/script.js` are inside that folder, not at the repository root.
4. Commit to main. GitHub Pages will rebuild automatically.
5. After deployment, open the Task 2 URL:

   https://khawaja-tahreem.github.io/Datheon-Intern/TaskFlow/

6. Verify the existing Task 1 portfolio URL still works, and include both live project URLs in the repository's main README for Datheon.

Submission requires at least two completed tasks, a public repository and documented code. Do not mark additional tasks complete unless they are actually finished.

## Manual acceptance checklist

- Create a task and check it in the list.
- Edit its title, category, priority and due date.
- Complete and reactivate it; verify the statistics.
- Filter by All, Active, Completed and category.
- Search for its title; clear the filter.
- Pick its date in the calendar; verify only the relevant tasks appear.
- Reload; verify the task and theme are retained.
- Delete it after confirming; reload to verify deletion.
- Test layout on a narrow mobile viewport.

## Credits

TaskFlow — Tahreem Khawaja, Datheon Full-Stack Development Internship.
Inter and Space Grotesk are distributed under the included SIL Open Font License files.
