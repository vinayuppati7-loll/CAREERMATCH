# CAREERMATCH
You are a senior frontend developer participating in a 30-minute AI-assisted website-building competition.
🚀 Live Website
https://careermatch-henna.vercel.app/

Build the frontend for a project called Resume–Job Match Checker.

I am responsible for Laptop A: frontend and UI.

I will provide the complete PRD below. Treat it as the source of truth.

# PRD A — Resume–Job Match Checker
## Frontend Development and UI

### 1. Project Overview
Build the frontend of a professional Resume–Job Match Checker website. The application allows users to paste their resume and a job description, submit both, and view a detailed compatibility report.

The matching algorithm will be implemented separately by another developer in `matcher.js`.

### 2. Technology
- HTML5
- CSS3
- Vanilla JavaScript
- No frameworks
- No backend
- No API calls

### 3. Files You Own
You are responsible for creating:
1. index.html
2. style.css
3. app.js

Do not create, modify or implement matcher.js. Another developer owns that file.

### 4. UI Requirements

Create a polished, modern, professional dashboard.

Design direction:
- Clean white/light background.
- Navy or dark-blue primary text.
- Blue or purple accent color.
- Green for matched skills.
- Red or orange for missing skills.
- Rounded cards.
- Subtle shadows.
- Professional typography.
- Clear visual hierarchy.
- Responsive layout for desktop and mobile.

The page should look like a real SaaS resume-analysis product.

### 5. Website Structure

A. Header
- Product name: CareerMatch.
- Small logo or suitable icon.
- Short navigation or informational label.

B. Hero section
- Heading: "Know How Well Your Resume Matches the Job."
- Supporting text explaining the tool.
- A clear call to action.

C. Input section
Two separate input cards:

Resume:
- Label: Your Resume
- Large textarea.
- Placeholder explaining that users should paste their resume.
- Character count.

Job Description:
- Label: Job Description
- Large textarea.
- Placeholder explaining that users should paste the target job description.
- Character count.

D. Action buttons
- Analyze Match button.
- Reset button.

E. Results section
Initially hidden.

After analysis, display:

1. Match percentage.
2. Visual progress bar.
3. Matched skills.
4. Missing skills.
5. Importance labels for missing skills.
6. Suggestions for improvement.
7. Total skills, matched count and missing count.
8. Analysis timestamp.

F. Footer
- Brief project description.
- Disclaimer that results are based on supported skill matching, not a guarantee of employment.

### 6. Exact HTML IDs

Use these IDs exactly:

resumeInput
jobDescriptionInput
analyzeBtn
resetBtn
errorMessage
resultsSection
matchPercentage
matchProgress
matchedSkills
missingSkills
suggestions
matchedCount
missingCount
totalSkillsCount
analysisTimestamp

Do not rename these IDs.

### 7. JavaScript Behaviour

In app.js:

1. Read both textarea values.
2. Validate that neither is empty.
3. Reject inputs that contain only whitespace.
4. Display useful error messages.
5. Call:

window.ResumeMatcher.analyze(resumeText, jobDescriptionText)

6. Read the returned result object.
7. Display match percentage.
8. Update progress bar.
9. Display matched skills.
10. Display missing skills with priority labels.
11. Display suggestions.
12. Update all numerical counts.
13. Reveal results section.
14. Scroll smoothly to results.

If ResumeMatcher is unavailable, display a clear error rather than crashing.

### 8. Result Rendering Contract

Expected result properties:

- success
- matchPercentage
- matchedSkills
- missingSkills
- totalSkills
- matchedCount
- missingCount
- suggestions

Each matched skill contains:
- name
- weight

Each missing skill contains:
- name
- weight
- priority

Use the data returned by matcher.js. Do not calculate the match percentage again in app.js.

Use safe DOM rendering. Do not insert user-provided text through unsafe innerHTML.

### 9. Validation

- Empty resume: show error.
- Empty job description: show error.
- Whitespace-only inputs: show error.
- No recognized skills in job description: show a helpful message.
- No matched skills: display 0% correctly.
- All matched skills: display 100% correctly.
- Large text input: website must remain usable.

### 10. Reset Functionality

When Reset is clicked:
- Clear both textareas.
- Clear errors.
- Hide results.
- Reset progress bar.
- Reset numerical counts.
- Return the page to its initial state.

### 11. Acceptance Criteria

The frontend is complete when:

- Website opens without errors.
- Both textareas accept input.
- Analyze button works.
- Empty inputs are rejected.
- Results are displayed from ResumeMatcher.
- Match percentage is shown correctly.
- Matched and missing skills are visible.
- Priority labels are visible.
- Suggestions are displayed.
- Reset works.
- Layout works on desktop and mobile.
- No JavaScript console errors.

### 12. Important Restrictions

- Do not implement matching logic.
- Do not create another skill dictionary.
- Do not modify the expected result structure.
- Do not modify matcher.js.
- Do not use React or unnecessary dependencies.
- Keep all your work inside index.html, style.css and app.js.

Deliver these three files ready for integration with the other developer's matcher.js.

IMPORTANT INSTRUCTIONS:

1. Create a complete working website, not just a mockup.
2. Create exactly these files:
   - index.html
   - style.css
   - app.js
3. Do not create matcher.js.
4. Do not implement the matching algorithm.
5. Use HTML, CSS and vanilla JavaScript only.
6. Follow all exact HTML IDs and the JavaScript interface in the PRD.
7. Assume matcher.js will be supplied by another teammate.
8. Call window.ResumeMatcher.analyze(resumeText, jobDescriptionText).
9. Do not invent a different result object structure.
10. Make the website professional, responsive and visually polished.
11. Implement actual button functionality.
12. Include useful empty states and validation messages.
13. Use safe DOM rendering.
14. Add the correct script loading order, with matcher.js before app.js.
15. Do not add unnecessary packages or setup requirements.

Create the files directly in the current project folder.

After implementation:
- Inspect all three files.
- Check HTML IDs.
- Check JavaScript syntax.
- Check the integration interface.
- Report exactly which files you created.
- Report any unfinished features.

Prioritize a functional MVP over unnecessary animations or decorative features.

Do not stop after giving me code snippets. Implement the files in the project workspace.


Prompt 2:
We have an existing, fully functional Resume–Job Match Checker website.

We now want to upgrade this existing application into a full-stack application.

IMPORTANT:
This is an extension of the existing project, NOT a new project.

Before making any changes:

1. Inspect the entire existing project.
2. Understand the existing HTML, CSS and JavaScript files.
3. Identify the current skill matching algorithm.
4. Identify all existing working features.
5. Understand the current project structure.

Do not delete or replace existing functionality.

We want to add:

- User registration and login.
- User authentication.
- Supabase PostgreSQL database.
- Individual user profiles.
- Resume upload and text extraction.
- Automatic extraction and saving of skills.
- A personal dashboard.
- A My Skills page.
- A Resume History page.
- User-specific data access and security.

The existing matching algorithm must remain functional.

We will use Supabase for authentication, database and optional resume file storage.

Do not start implementing immediately.

First, analyse the existing project and generate:

1. A detailed Master Upgrade PRD.
2. A Backend and Database PRD.
3. A Frontend Integration PRD.
4. An updated project file structure.
5. A database schema and relationships.
6. An implementation plan with phases.
7. A migration plan that preserves existing functionality.

Wait for approval before modifying existing files.

Use the current project as the foundation for all future development.

prompt 3:
how to run my schema.sql in supabase project sql editor

PROMPTS TO GET PRDS AND PROMPTS FOR ANTI-GRAVITY:
We are a team of two participating in a 30-minute AI-assisted website-building competition.

We will use ChatGPT for planning and Google Antigravity on two separate laptops for implementation.

Here is the problem statement:

Resume-Job Match Checker
 Given a resume and a job description as text, calculate how well they match, list the missing skills and suggest which ones to add first. Output: a match percentage, the matched skills and the missing skills ranked by importance. Must handle: JS and JavaScript counting as the same skill, skills written with versions and different letter cases

Your task is to prepare a complete two-person development strategy.

STEP 1 — ANALYSE
- Understand the problem.
- Identify target users.
- Extract all requirements.
- Identify essential MVP features and optional features.

STEP 2 — DIVIDE WORK
- Divide the project into two independent work packages.
- Ensure both teammates can work simultaneously.
- Minimize dependencies and avoid overlapping file ownership.
- Ensure the two parts can be integrated easily.

STEP 3 — COMMON TECHNICAL CONTRACT
Define:
- Technology stack.
- Complete project file structure.
- File ownership.
- Exact HTML IDs.
- JavaScript function interfaces.
- Data structure.
- localStorage keys or API contracts.
- How both parts connect.

STEP 4 — TWO DETAILED PRDs
Create:
- PRD A for Laptop A ready-to-paste.
- PRD B for Laptop B ready-to-paste.

Each PRD must contain detailed implementation instructions, features, expected behaviour, validation rules and acceptance criteria.

STEP 5 — ANTIGRAVITY PROMPTS
Generate one ready-to-paste prompt for each laptop's Antigravity agent.

STEP 6 — INTEGRATION
Give exact instructions for combining both outputs, including file transfers, script connections and compatibility checks.

STEP 7 — TESTING
Prepare a checklist to verify the complete website.

CONSTRAINTS:
- Total time: 30 minutes.
- Prioritize a fully functional MVP and professional UI.
- Avoid unnecessary technologies and setup.
- Do not assume a real backend exists.
- Keep the two work packages compatible.
- Reserve sufficient time for integration and testing.

Present everything in a clear, step-by-step format. Do not start generating code.

PROMPT PRD A
# PRD A — Resume–Job Match Checker
## Frontend Development and UI

### 1. Project Overview
Build the frontend of a professional Resume–Job Match Checker website. The application allows users to paste their resume and a job description, submit both, and view a detailed compatibility report.

The matching algorithm will be implemented separately by another developer in `matcher.js`.

### 2. Technology
- HTML5
- CSS3
- Vanilla JavaScript
- No frameworks
- No backend
- No API calls

### 3. Files You Own
You are responsible for creating:
1. index.html
2. style.css
3. app.js

Do not create, modify or implement matcher.js. Another developer owns that file.

### 4. UI Requirements

Create a polished, modern, professional dashboard.

Design direction:
- Clean white/light background.
- Navy or dark-blue primary text.
- Blue or purple accent color.
- Green for matched skills.
- Red or orange for missing skills.
- Rounded cards.
- Subtle shadows.
- Professional typography.
- Clear visual hierarchy.
- Responsive layout for desktop and mobile.

The page should look like a real SaaS resume-analysis product.

### 5. Website Structure

A. Header
- Product name: CareerMatch.
- Small logo or suitable icon.
- Short navigation or informational label.

B. Hero section
- Heading: "Know How Well Your Resume Matches the Job."
- Supporting text explaining the tool.
- A clear call to action.

C. Input section
Two separate input cards:

Resume:
- Label: Your Resume
- Large textarea.
- Placeholder explaining that users should paste their resume.
- Character count.

Job Description:
- Label: Job Description
- Large textarea.
- Placeholder explaining that users should paste the target job description.
- Character count.

D. Action buttons
- Analyze Match button.
- Reset button.

E. Results section
Initially hidden.

After analysis, display:

1. Match percentage.
2. Visual progress bar.
3. Matched skills.
4. Missing skills.
5. Importance labels for missing skills.
6. Suggestions for improvement.
7. Total skills, matched count and missing count.
8. Analysis timestamp.

F. Footer
- Brief project description.
- Disclaimer that results are based on supported skill matching, not a guarantee of employment.

### 6. Exact HTML IDs

Use these IDs exactly:

resumeInput
jobDescriptionInput
analyzeBtn
resetBtn
errorMessage
resultsSection
matchPercentage
matchProgress
matchedSkills
missingSkills
suggestions
matchedCount
missingCount
totalSkillsCount
analysisTimestamp

Do not rename these IDs.

### 7. JavaScript Behaviour

In app.js:

1. Read both textarea values.
2. Validate that neither is empty.
3. Reject inputs that contain only whitespace.
4. Display useful error messages.
5. Call:

window.ResumeMatcher.analyze(resumeText, jobDescriptionText)

6. Read the returned result object.
7. Display match percentage.
8. Update progress bar.
9. Display matched skills.
10. Display missing skills with priority labels.
11. Display suggestions.
12. Update all numerical counts.
13. Reveal results section.
14. Scroll smoothly to results.

If ResumeMatcher is unavailable, display a clear error rather than crashing.

### 8. Result Rendering Contract

Expected result properties:

- success
- matchPercentage
- matchedSkills
- missingSkills
- totalSkills
- matchedCount
- missingCount
- suggestions

Each matched skill contains:
- name
- weight

Each missing skill contains:
- name
- weight
- priority

Use the data returned by matcher.js. Do not calculate the match percentage again in app.js.

Use safe DOM rendering. Do not insert user-provided text through unsafe innerHTML.

### 9. Validation

- Empty resume: show error.
- Empty job description: show error.
- Whitespace-only inputs: show error.
- No recognized skills in job description: show a helpful message.
- No matched skills: display 0% correctly.
- All matched skills: display 100% correctly.
- Large text input: website must remain usable.

### 10. Reset Functionality

When Reset is clicked:
- Clear both textareas.
- Clear errors.
- Hide results.
- Reset progress bar.
- Reset numerical counts.
- Return the page to its initial state.

### 11. Acceptance Criteria

The frontend is complete when:

- Website opens without errors.
- Both textareas accept input.
- Analyze button works.
- Empty inputs are rejected.
- Results are displayed from ResumeMatcher.
- Match percentage is shown correctly.
- Matched and missing skills are visible.
- Priority labels are visible.
- Suggestions are displayed.
- Reset works.
- Layout works on desktop and mobile.
- No JavaScript console errors.

### 12. Important Restrictions

- Do not implement matching logic.
- Do not create another skill dictionary.
- Do not modify the expected result structure.
- Do not modify matcher.js.
- Do not use React or unnecessary dependencies.
- Keep all your work inside index.html, style.css and app.js.

Deliver these three files ready for integration with the other developer's matcher.js.


PRD B:
# PRD B — Resume–Job Match Checker
## Skill Matching Engine

### 1. Project Overview

Develop the JavaScript matching engine for a Resume–Job Match Checker website.

The engine receives:
- Resume text.
- Job description text.

It identifies skills, normalizes aliases and versions, calculates a weighted match percentage, identifies missing skills and ranks them by importance.

The frontend will be developed independently by another developer.

### 2. Technology

- Vanilla JavaScript.
- Browser-compatible JavaScript.
- No frameworks.
- No backend.
- No external API.
- No dependencies.

### 3. File Ownership

You own only:

matcher.js

Do not create or modify:
- index.html
- style.css
- app.js

### 4. Required Global Interface

Expose:

window.ResumeMatcher

It must contain:

1. analyze(resumeText, jobDescriptionText)
2. normalizeSkill(skill)
3. extractSkills(text)

The frontend will call:

window.ResumeMatcher.analyze(resumeText, jobDescriptionText)

### 5. Skill Dictionary

Build a useful predefined technical skill dictionary covering:

Programming:
- C
- C++
- C#
- Java
- JavaScript
- TypeScript
- Python
- PHP
- Go
- Rust
- Ruby

Frontend:
- HTML
- CSS
- React
- Angular
- Vue
- Next.js
- Bootstrap
- Tailwind CSS

Backend:
- Node.js
- Express.js
- Django
- Flask
- Spring Boot
- REST API
- GraphQL

Database:
- MySQL
- PostgreSQL
- MongoDB
- SQLite
- Redis
- SQL

Tools:
- Git
- GitHub
- Docker
- Kubernetes
- Linux
- AWS
- Azure
- GCP

Other:
- Machine Learning
- Deep Learning
- Data Structures
- Algorithms
- TensorFlow
- PyTorch
- Figma
- Excel

### 6. Normalization Rules

Implement case-insensitive matching.

Recognize aliases:

- JS → JavaScript
- Javascript → JavaScript
- NodeJS → Node.js
- React.js → React
- HTML5 → HTML
- CSS3 → CSS
- Postgre SQL → PostgreSQL
- Mongo DB → MongoDB
- ML → Machine Learning
- DL → Deep Learning

Handle versions:

- React 18 → React
- Python 3.12 → Python
- Node.js 20 → Node.js
- Java 21 → Java
- MySQL 8 → MySQL
- ES6 JavaScript → JavaScript

Ensure that Java does not accidentally match JavaScript.

Do not match arbitrary substrings. Use appropriate boundaries and alias matching.

### 7. Skill Extraction

The extractSkills(text) function must:

1. Accept plain text.
2. Normalize text.
3. Identify supported skills.
4. Convert aliases to canonical names.
5. Ignore version differences.
6. Remove duplicates.
7. Return canonical skill names.

A skill appearing multiple times must count only once.

### 8. Importance Detection

Inspect the job description for importance indicators.

Suggested weights:

- Required / must-have / essential: 3
- Preferred / desirable: 2
- Other detected skills: 1

Use a reasonable proximity-based approach to associate importance keywords with skills.

If importance cannot be determined, assign weight 1.

### 9. Matching Algorithm

Steps:

1. Extract resume skills.
2. Extract job description skills.
3. Normalize both sets.
4. Find common skills.
5. Find job skills absent from resume.
6. Calculate weighted match percentage.
7. Rank missing skills.
8. Generate suggestions.

Formula:

Match percentage =
(sum of matched skill weights / sum of all job skill weights) × 100.

Round to one decimal place.

If the job description contains no recognized skills, return a safe error result rather than dividing by zero.

### 10. Priority Labels

Weight 3 = High

Weight 2 = Medium

Weight 1 = Low

Sort missing skills in descending weight order.

Preserve original job description order for ties.

### 11. Expected Result Object

Return this structure:

{
  success: true,
  matchPercentage: 75,
  matchedSkills: [
    { name: "Python", weight: 3 }
  ],
  missingSkills: [
    { name: "React", weight: 3, priority: "High" }
  ],
  totalSkills: 4,
  matchedCount: 3,
  missingCount: 1,
  suggestions: [
    "Prioritize learning React."
  ]
}

If analysis cannot be performed:

{
  success: false,
  error: "A helpful error message"
}

Do not manipulate HTML or access document elements.

### 12. Suggestions

Generate suggestions from missing skills.

Examples:

- High-priority missing skill: Recommend learning it first.
- Medium-priority missing skill: Recommend adding it to the learning roadmap.
- Low-priority missing skill: Recommend learning it after higher-priority skills.

Do not suggest adding a skill to a resume unless the candidate actually possesses it.

Use concise, practical suggestions.

### 13. Edge Cases

Test:
- JS vs JavaScript.
- Different letter cases.
- Version numbers.
- Repeated skills.
- Empty text.
- No recognized job skills.
- No matching skills.
- All skills matched.
- Job descriptions containing required and preferred terms.
- Java vs JavaScript.
- HTML vs HTML5.
- C vs C++.
- Skills in different text formats.

### 14. Acceptance Criteria

The engine is complete when:

- All three public functions exist.
- Alias normalization works.
- Version handling works.
- Case-insensitive matching works.
- Duplicate skills are removed.
- Matching percentage is correct.
- Missing skills are ranked correctly.
- Importance weights are applied.
- The returned object follows the agreed contract.
- No DOM manipulation is used.
- The file works independently in a browser.
- No external libraries are required.

### 15. Delivery

Deliver only matcher.js.

Ensure it can be loaded before app.js using a normal script tag.

Do not change the interface contract without informing the frontend developer.

PROMPT FOR B:
You are a senior JavaScript developer participating in a 30-minute AI-assisted website-building competition.

Build the skill matching engine for a project called Resume–Job Match Checker.

I am responsible for Laptop B: matching algorithm and data processing.

I will provide the complete PRD below. Treat it as the source of truth.

[PASTE PRD B HERE]

IMPORTANT INSTRUCTIONS:

1. Create exactly one file: matcher.js.
2. Do not create index.html, style.css or app.js.
3. Use vanilla JavaScript only.
4. Expose window.ResumeMatcher.
5. Implement:
   - analyze(resumeText, jobDescriptionText)
   - normalizeSkill(skill)
   - extractSkills(text)
6. Follow the exact output object structure in the PRD.
7. Implement case-insensitive matching.
8. Implement aliases such as JS and JavaScript.
9. Handle skill versions.
10. Avoid substring false positives such as Java inside JavaScript.
11. Remove duplicate skills.
12. Implement weighted match percentage.
13. Rank missing skills by importance.
14. Generate practical suggestions.
15. Handle empty inputs and no recognized skills safely.
16. Do not manipulate HTML or access DOM elements.
17. Do not use external APIs or libraries.

Create matcher.js directly in the current project folder.

After implementation:
- Test every important normalization rule.
- Test the match percentage.
- Test missing skill ranking.
- Test edge cases.
- Check JavaScript syntax.
- Verify the exported global object.
- Verify compatibility with the agreed frontend contract.

Prioritize correctness and compatibility over unnecessary complexity.

Do not stop after giving me code snippets. Implement matcher.js in the project workspace.

At completion, report the exact file created and the test results.

TEST CASES PROMPT:
give a testcase in pdf format and make it an advanced edge case.


give the required exampe cv pdf and 
job description in text form as required
