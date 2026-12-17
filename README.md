# Constraint-based Workforce Scheduling System (Shift Calculator)

> **Status: Alpha (Dedicated for limited user)**  
> Shift Calculator is currently in active development. Core scheduling, validation, manual editing, and optimization features are functional, but some features, configuration options, and scheduling rules are still limited or tailored to the current use case.

**Shift Calculator** is a web-based employee shift scheduling system designed to reduce the amount of manual work required to create monthly staff schedules.

Instead of simply distributing shifts randomly, the scheduler considers employee roles, titles/ranks, availability, existing assignments, staffing requirements, compatibility rules, workload restrictions, and scheduling fairness before assigning employees.

The project was originally developed around a real healthcare-service scheduling workflow, where creating a monthly roster manually can take several hours and involves many interacting staffing rules. In the future, this can developed into universal shift scheduler suitable for general user to work with.


---

<img width="1854" height="819" alt="Capture" src="https://github.com/user-attachments/assets/e5c165d9-313c-49e0-ae24-c239446ef8a8" />



---

## Why this project?

Employee scheduling becomes difficult when a workplace has more requirements than simply:

> "Put enough people into each shift."

In real workplaces, especially healthcare services, staff members may have different ranks, responsibilities, working patterns, and restrictions.

For example, the original healthcare use case includes situations where:

- Some staff titles/ranks cannot be paired together in the same shift.
- Junior staff may only work certain roles.
- Some employees must be assigned when they are available.
- Vacation, OFF days, special duties, and manually locked assignments must be preserved.
- Employees should not be assigned to schedules that create excessive fatigue.
- Morning, Noon, and Night shifts should be distributed reasonably fairly.

The purpose of Shift Calculator is therefore not only to **fill shifts**, but to generate a schedule that is both **valid and reasonably practical for the people working it**.

---

## Scheduling Rules

The scheduler separates constraints into two general categories.

### Hard Rules

Hard rules may never be violated. If no employee can legally fill a required shift, the scheduler prefers leaving the position as **Open** instead of producing an invalid assignment.

Examples include:

- Employees may only work roles permitted by their title/rank.
- Employees must be available for the assigned date and shift category.
- Incompatible staff titles cannot be paired in the same shift block.
- Locked/manual assignments must remain unchanged.
- Vacation and OFF assignments are respected.
- An employee cannot occupy multiple roles inside the same shift block.
- Invalid same-day shift combinations are rejected.
- **Night → Morning on the following day is not allowed.**
- **Two consecutive double-shift days are not allowed.**
- **Two or more consecutive Night-shift days are not allowed.**
  - Maximum allowed consecutive Night days: **2**
  - Maximum allowed consecutive Noon days: **3**
- Continuous-work/fatigue limits require employees to receive rest after excessive work streaks.

The rule engine is centralized so that generation, schedule repair, optimization, and manual schedule validation use the same legality checks.

---

### Soft Rules and Optimization

Some schedules may be technically valid but still undesirable.

These cases are handled as **soft optimization goals** rather than absolute restrictions.

Examples include:

- Keeping Morning / Noon / Night assignments reasonably balanced.
- Reducing excessive workload differences between employees.
- Reducing clusters of double-shift days.
- Increasing spacing between double-shift days.
- Discouraging tiring patterns such as:

```text
Day 1: Noon
Day 2: Morning + Noon
```

These patterns are allowed when necessary, but the optimizer attempts to reduce their occurrence when a safe alternative exists.

The final category-balancing stage is intentionally given high priority so that improving one comfort metric does not significantly damage overall Morning / Noon / Night fairness.

---

# Example Use Case

Consider a healthcare service that requires several employees for each Morning, Noon, and Night shift.

The workplace may have staff ranks or titles such as:

```text
Senior Staff
Intermediate Staff
Junior Staff
```

and working roles such as:

```text
In Charge
Member
```

However, scheduling in this environment is not simply a matter of checking whether an employee is available or qualified for a role.

One of the main challenges is **staff compatibility**.

Certain staff titles may not be allowed to work together in the same shift, even when both employees are individually qualified for their assigned roles. For example, a particular junior title may require supervision from specific senior titles and therefore cannot be paired with another incompatible title.

To represent this, Shift Calculator uses a **compatibility matrix** between employee titles/ranks.

A simplified example might look like:

```text
                Senior A    Senior B    Junior
Senior A           ✓           ✓          ✓
Senior B           ✓           ✓          ✗
Junior             ✓           ✗          ✓
```

This means that assigning employees cannot be evaluated individually.

For example:

```text
Employee A
- Available: Yes
- Role allowed: Yes
- Shift allowed: Yes

Employee B
- Available: Yes
- Role allowed: Yes
- Shift allowed: Yes
```

Both employees may appear valid independently, but:

```text
Employee A + Employee B
= Invalid Pair
```

if their titles are incompatible.

This was one of the main motivations for developing Shift Calculator. Many basic scheduling approaches focus on availability, required headcount, and individual role eligibility, but real staffing environments may also require validation of **who is allowed to work with whom**.

The scheduler therefore checks both:

```text
Individual Eligibility
        +
Pair / Team Compatibility
```

before completing a shift block.

Scheduling must also consider employee fatigue and workload. A simple scheduler could otherwise produce patterns such as:

```text
Night
Night
Night
Night
```
<img width="217" height="98" alt="image" src="https://github.com/user-attachments/assets/f559095d-a0df-4d34-ad44-ab4aa0d306ef" />


or:

```text
Noon
Noon
Morning + Noon
Noon
```
<img width="233" height="101" alt="image" src="https://github.com/user-attachments/assets/586f2c1b-64f7-4b25-b4e4-ac9e7e509448" />


or:

```text
Double Shift
Double Shift
```
<img width="127" height="99" alt="image" src="https://github.com/user-attachments/assets/dca06803-2e43-4837-8f55-0cfa68f87ef5" />


Even if the required headcount is technically filled, these schedules may be invalid, unnecessarily exhausting, or inappropriate for the workplace.

Shift Calculator evaluates candidate employees against these constraints before assignment and then performs additional optimization passes to improve workload distribution, shift balance, and overall schedule quality.


Valid Pairing Example   
<img width="104" height="48" alt="image" src="https://github.com/user-attachments/assets/3b0ef57b-4aa8-48bb-b33c-8e88f52975a4" />

Invalid Pairing Example (With Warning Marks)   
<img width="211" height="54" alt="image" src="https://github.com/user-attachments/assets/d26196d7-11fc-4db1-86be-98decc07e1b7" />


---

# How the Scheduler Works

The current scheduler uses a **constraint-based heuristic generation and optimization approach**.

It is not simply random assignment.

At a high level, the process looks like this:

<img width="1366" height="644" alt="TsumuNatsu Artboard" src="https://github.com/user-attachments/assets/42164574-f68d-411d-907e-ee83f0c8be4c" />


---

## 1. Build Required Shifts

Shift templates describe the staffing requirements for each day.

A rule contains information such as:

```text
Location
Role
Shift Category
Day of Week
Required Employee Count
```

For example:

```text
Emergency Department
Monday
Morning
In Charge
Required: 2
```

The scheduler converts these rules into individual staffing requirements that need to be filled.

---

## 2. Load Fixed Assignments

Before automatically assigning anyone, the scheduler loads assignments that already exist.

Examples include:

- Manual shifts
- Locked shifts
- Vacation
- OFF
- Special duties

These assignments become part of the scheduling context and constrain what the generator may do later.

Generated optimization is not allowed to freely overwrite fixed assignments.

---

## 3. Resolve Fixed Employee Roles

Some manually created shifts may already specify:

```text
Employee
Date
Location
Shift Category
```

but not yet specify whether that employee occupies a particular role such as:

```text
In Charge
Member
```

The scheduler attempts to resolve a legal role while respecting the required staffing structure.

---

## 4. Assign Mandatory Employees

Some staff configurations may specify that an employee should work whenever they are available.

These employees are considered before the ordinary candidate-filling stage.

Mandatory status still does **not** override hard scheduling rules.

---

## 5. Find Avaible Candidates

For every remaining position, the scheduler first checks which employees are legally allowed to fill it.

Candidate validation considers factors such as:

```text
Role permission
Title/rank permission
Availability
Shift category permission
Existing shifts
Same-day combinations
Previous/next-day sequences
Fatigue
Night streaks
Double shifts
Staff compatibility
Remaining pair feasibility
```

An employee who violates a hard rule is removed from consideration before scoring begins.

---

## 6. Score and Assign Suitable Candidates

Legal candidates are ranked using scheduling preferences.

The current scoring system considers factors such as:

- Current workload
- Morning / Noon / Night distribution
- Existing double shifts
- Scheduling fairness

A seeded random component may be used when multiple candidates are similarly suitable, allowing the generator to explore different valid schedules.

---

## 7. Repair Open Slots

Sometimes the initial generation cannot immediately fill every required position.

Instead of giving up immediately, the repair system attempts to rearrange already-generated assignments.

A simplified example:

```text
OPEN shift ← Employee A

Employee A's old shift ← Employee B

Employee B's old shift ← Employee C
```

The repair process can search through multiple levels of candidate displacement while ensuring that every resulting assignment remains legal.

If no legal arrangement can be found, the slot remains **Open**.

This is intentional: an Open position is preferable to silently creating an invalid schedule.

---

## 8. Optimize the Generated Schedule

After coverage generation, additional optimization passes improve the schedule.

Current optimization goals include:

```text
Morning / Noon / Night balance
        ↓
Workload balance
        ↓
Double-shift clustering
        ↓
Double-shift spacing
        ↓
Uncomfortable sequence reduction
        ↓
Final category rebalance
```

Optimization only changes generated assignments when the replacement remains legal.

---

## 9. Validate Before Saving

Manual changes are also validated against scheduling rules.

The schedule editor keeps changes in a temporary working buffer and checks the modified schedule for violations.

Invalid assignments can therefore be corrected before the final schedule is saved.

---

# Application Functions

## Schedule Page

The Schedule page is the main workspace for creating and reviewing monthly rosters.
<img width="1854" height="819" alt="Capture" src="https://github.com/user-attachments/assets/e5c165d9-313c-49e0-ae24-c239446ef8a8" />

### Month / Year Selection

Users can switch between schedule months and years to review or manage different scheduling periods.
<img width="344" height="97" alt="image" src="https://github.com/user-attachments/assets/47f7b33e-d149-4b3d-a6bd-b3ca0184dd4f" />


---

### Spreadsheet Matrix

Provides a more traditional roster-style view where employees and dates can be compared more easily.

This view is useful for inspecting an individual employee's monthly workload and shift pattern.

Employee rows can be reordered by dragging employee names within the spreadsheet matrix through the 3-lines buttons.

The preferred display order is stored locally in the browser, allowing users to arrange employees according to their preferred roster layout without modifying employee records.

---

<img width="1825" height="678" alt="Capture" src="https://github.com/user-attachments/assets/59172f63-cff5-4a12-89d0-c97e3c617fe2" />



---

### Auto-generate
<img width="138" height="47" alt="image" src="https://github.com/user-attachments/assets/133f514e-9196-4ced-a88e-0c517a632496" />

**Auto-generate** runs the scheduling engine for the selected period.

The scheduler:

1. Reads staffing requirements.
2. Preserves existing fixed assignments.
3. Searches for legal employees.
4. Repairs coverage gaps when possible.
5. Optimizes the generated schedule.
6. Returns the resulting roster for review.

Generation does not immediately mean that every requested slot is guaranteed to be filled. Impossible assignments may remain marked as **Open**.

During generation, the application displays the current scheduling stage, generation attempt, progress, and elapsed time.
<img width="1813" height="280" alt="image" src="https://github.com/user-attachments/assets/255aa71a-2b97-4591-97ff-825410ca3d52" />

Schedule generation runs using a server-side worker thread with streamed progress updates.

Users can cancel an ongoing generation, while conflicting workspace interactions are restricted during processing.   
<img width="162" height="40" alt="image" src="https://github.com/user-attachments/assets/0bea4cd5-b4b5-4629-8d8e-938f86f8942d" />

---

### Save Changes
<img width="135" height="41" alt="image" src="https://github.com/user-attachments/assets/4c5160da-fce8-4d0f-95e8-94c5e5eac08a" />

Commits the currently reviewed buffered schedule.

Schedule validation is performed so that known hard-rule violations can be identified before committing the final roster.

---

### Reset Buffer
<img width="126" height="45" alt="image" src="https://github.com/user-attachments/assets/480fb373-15a5-4a14-8cfb-ae835b5254bc" />

Discards unsaved workspace changes and returns to the previously stored schedule.

---



### Clear Dates
<img width="113" height="39" alt="image" src="https://github.com/user-attachments/assets/cd79faa1-2280-4bbc-8c1a-438c48b7509d" />

Removes schedule assignments from the selected scheduling range.

This is useful when rebuilding a month from scratch.

---

### Download Excel (.xlsx)
<img width="159" height="47" alt="image" src="https://github.com/user-attachments/assets/4440f8b0-c94b-4ae9-aad6-1b39a933fe4d" />

Exports the current schedule into an Excel workbook for external use, printing, sharing, or further editing.

---

### Manual Editing

Users can manually add, modify, reassign, or remove shifts after generation.

Manual changes are placed into the current workspace buffer before being permanently saved.

---

### Shift Palette and Drag-and-Drop
<img width="707" height="109" alt="image" src="https://github.com/user-attachments/assets/98126d00-577a-4b2d-bb52-fd0a57770593" />

The Shift Palette provides draggable shift categories for creating assignments directly within the spreadsheet matrix.

Users can select a location and role before dragging a shift category into the desired employee and date cell.

Existing shifts can also be dragged between cells to change their assigned employee or date.

The interface supports automatic scrolling and custom drag previews to make editing larger schedules more convenient.

All changes remain in the workspace buffer and are subject to schedule validation.

---

### Shift Origin Indicator
<img width="318" height="39" alt="image" src="https://github.com/user-attachments/assets/a13b1de0-19de-405b-83b4-9e6bb93a9bfe" />

The **Show shift origins** toggle allows users to distinguish between assignments based on their origin within the current workspace.

- Generated: Shifts created by the automatic scheduling engine. <img width="47" height="39" alt="image" src="https://github.com/user-attachments/assets/73b205d9-3ca2-4a7f-b090-e93cd336de85" />
- Manual: Shifts created or modified manually, indicated by a yellow underline. <img width="53" height="43" alt="image" src="https://github.com/user-attachments/assets/790973cd-d832-44bf-b4c5-927079c6e606" />
- Saved: Previously stored shifts, indicated by a grey underline. <img width="49" height="41" alt="image" src="https://github.com/user-attachments/assets/39e6075b-94d6-455c-b8df-55a77039582f" />

This helps users identify manually prepared assignments and differentiate them from automatically generated results during schedule review.

---


### Hint (Shift Assignment Diagnostics)
<img width="134" height="42" alt="image" src="https://github.com/user-attachments/assets/9ba29370-e08b-4d26-9550-1a46dcf16f6b" />
The **Drop for hint** area helps users investigate how an existing or Open shift can be reassigned without regenerating the entire schedule.

Users can drag a shift from the spreadsheet matrix into the lightbulb area. The hint engine evaluates alternative employees against the current buffered schedule while preserving the selected shift's date, location, category, and role.

The results show:
<img width="1092" height="65" alt="image" src="https://github.com/user-attachments/assets/a4271176-8f87-4c18-8c00-b69709989747" />


- Possible moves, with eligible employee cells highlighted in the matrix. <img width="64" height="59" alt="image" src="https://github.com/user-attachments/assets/f89226ae-2f8f-4a00-851e-a2b902a109e2" />
- Rejection reasons and the number of affected candidates. <img width="952" height="39" alt="image" src="https://github.com/user-attachments/assets/3dd3a54d-8495-4b53-8c02-99d3da1c6420" />
- Related conflicting shifts that can be visually highlighted. <img width="71" height="59" alt="image" src="https://github.com/user-attachments/assets/30ff9417-3a7b-41d0-ace0-2af735658e6c" />
- A message when no valid direct assignment is found. <img width="260" height="55" alt="image" src="https://github.com/user-attachments/assets/b9326e32-8266-44d5-81ab-ac8a7316d5c0" />


Hints currently support regular shifts with a defined time slot and role that match a configured staffing requirement.

The analysis considers direct reassignments only, keeping other assignments unchanged. It does not automatically modify the schedule.


---

### Trash Bin (Drag-to-delete)
<img width="144" height="43" alt="image" src="https://github.com/user-attachments/assets/041b514a-27d1-4a29-a480-817d00858597" />

The **Drop to delete** area allows users to remove individual shifts by dragging their shift badges from the spreadsheet matrix into the trash bin.

The trash bin provides visual feedback when a shift is dragged over it.

Deleted shifts are removed from the current workspace buffer rather than immediately deleted from the stored schedule.

Users can review their changes before selecting **Save Changes**, or use **Reset Buffer** to discard unsaved changes.


---

# Employee Management

Employee configuration defines who the scheduler is allowed to assign.

Users can manage information such as:

- Employee name
- Title / rank
- Role permissions inherited from the title
- Employee-specific role exceptions
- Availability
- Mandatory working availability

The scheduler uses this information when evaluating candidates.

---

<img width="1063" height="779" alt="staff_page" src="https://github.com/user-attachments/assets/380c20e2-fcf6-44b0-a2ed-132015ff99a8" />


---

# Titles / Ranks

Titles represent employee groups or ranks that share common scheduling behavior.

A title can define or influence:

- Allowed roles
- Allowed shift categories
- Working-time patterns
- Availability behavior
- Compatibility with other titles

This allows scheduling rules to be configured at the group level instead of individually for every employee.

For example:

```text
Junior
    ↓
Member role only

Senior
    ↓
In Charge or Member
```

Compatibility rules can also prevent invalid employee pairings.

---

<img width="1114" height="767" alt="Emolyee_Titles" src="https://github.com/user-attachments/assets/4941ebf9-30e3-44ef-84a3-35438fec55ce" />


---

# Roles

Roles represent the responsibility an employee performs during a particular shift.

For the current healthcare scheduling use case, common examples are:

```text
In Charge
Member
```

Staffing rules specify how many employees of each role are required for a shift.

---

# Shift Categories

Shift categories describe types of work such as:

```text
Morning
Noon
Night
Special
Vacation
OFF
```

Regular Morning / Noon / Night categories participate directly in automatic scheduling and balancing.

Special, Vacation, and OFF categories can also influence availability and scheduling constraints.

---

# Locations

Locations allow staffing requirements to be separated by workplace or department.

A shift requirement can therefore represent:

```text
Date
+ Location
+ Shift Category
+ Role
+ Required Count
```

---

# Shift Rules

The Shift Rules page defines the recurring staffing requirements used by the automatic scheduler.

Users select:

- Location
- Role
- Shift category
- One or more weekdays
- Required employee count

For example:

```text
Monday – Friday
Location: Ward A
Category: Morning
Role: Member
Required: 2
```

The scheduler then creates these requirements for matching dates during generation.

---

<img width="1254" height="826" alt="Shift_Rules" src="https://github.com/user-attachments/assets/18559d14-127b-49ff-a8f3-4cd3af3d384e" />


---

# Typical Workflow

A basic workflow is:

```text
1. Create Roles
        ↓
2. Create Shift Categories
        ↓
3. Create Titles / Ranks
        ↓
4. Configure Permissions and Compatibility
        ↓
5. Add Employees
        ↓
6. Configure Employee Availability
        ↓
7. Create Locations
        ↓
8. Create Shift Rules
        ↓
9. Add Vacation / OFF / Special / Locked Shifts
        ↓
10. Auto-generate
        ↓
11. Review Warnings and Open Positions
        ↓
12. Manually Adjust if Necessary
        ↓
13. Save Changes
        ↓
14. Export to Excel
```

---

# Design Priorities

The scheduler currently follows roughly this priority order:

```text
1. Hard scheduling rules
2. Required shift coverage
3. Morning / Noon / Night fairness
4. Workload fairness
5. Double-shift distribution
6. Employee comfort preferences
```

A lower-priority optimization should never intentionally violate a higher-priority hard constraint.

---

# Tech Stack

The project is primarily built with:

- **Next.js / React**
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui**
- **Database-backed server actions**
- **XLSX / Excel export**
- Custom modular scheduling and optimization logic

The scheduling engine is implemented as separate modules for concerns such as:

```text
rules/
generation/
scoring/
validation/
optimization/
```

This keeps legality checking separate from fairness scoring and post-generation optimization.

---

# Planned Improvements

Potential future improvements include:

- Further reduction of Open positions during highly constrained schedules
- More generalized scheduling rules
- Improved explanation of why a slot cannot be filled
- Additional fairness metrics
- More configurable optimization priorities
- Improved schedule analytics
- Better visualization of rule violations
- Expanded testing and validation
- Improved mobile usability
- Additional export/reporting options


---

# Project Background

Shift Calculator began as a practical attempt to reduce the amount of repetitive work involved in manually preparing employee schedules.

The original workflow could require several hours of manual arrangement and checking. The project explores how rule-based generation, constraint validation, limited backtracking, and heuristic optimization can automate much of that process while still allowing a human scheduler to review and adjust the final result.

The goal is not to remove human control from scheduling.

The goal is to make the computer handle the repetitive search and validation work so that the person responsible for the roster can focus on the decisions that actually require human judgment.

---


> 📷 **IMAGE PLACEHOLDER — Validation Warning**

> 📷 **IMAGE PLACEHOLDER — Generated Schedule / Analytics**

---
